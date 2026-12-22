import React, { createContext, useCallback, useEffect, useLayoutEffect, useMemo, useState, useSyncExternalStore } from 'react';
import pb from '@/lib/pocketbaseClient.js';
import { useAuth } from '@/core/hooks/useAuth.js';
import { getSupabaseRuntime } from '@/lib/supabase/client.js';
import {
  deleteSavedName, deleteSavedNameByName, listSavedNames, normalizeSavedNameKey, upsertSavedName,
} from '@/saved-names/data/savedNamesRepository.js';
import { favoriteScope, pendingNames, storePendingNames, unsyncedNames } from '@/saved-names/data/favoriteScope.js';
import { readUnifiedFavoriteNames, writeUnifiedFavoriteNames } from '@/utils/favoritesSoT.js';
import { subscribeFavorites } from '@/utils/localFavoritesBridge.js';

export const FavoritesContext = createContext();

const legacyIdentity = () => pb?.authStore?.isValid ? pb.authStore.model?.id || '' : '';
const watchLegacy = callback => pb?.authStore?.onChange?.(callback) || (() => {});
const initialState = { favorites: [], isLoading: true, storageMode: 'local', syncError: '' };
const pendingWarning = 'Some names are only available in this tab. Export them to keep a copy.';
const guestWarning = 'Could not save changes on this device. Export your picks before leaving this page.';
const removeWarning = 'Could not confirm removal from your account. Refresh and try again.';
const useCommitEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// Keep overlapping changes to one name in order, even across route changes.
// Different names can still save independently.
function queueWrite(store, key, action) {
  const previous = store.writes.get(key);
  const next = Promise.resolve(previous).then(action, () => action()).finally(() => {
    if (store.writes.get(key) === next) store.writes.delete(key);
  });
  store.writes.set(key, next);
  return next;
}

function setPending(store, names) {
  store.pending = uniqNames(names);
  storePendingNames(store.scope, store.pending);
}

export const FavoritesProvider = ({ children }) => {
  const auth = useAuth();
  const ownerId = auth.session?.user?.id;
  const legacyId = useSyncExternalStore(watchLegacy, legacyIdentity, () => '');
  const scope = favoriteScope(auth.isLoading, ownerId, legacyId);
  // A new identity gets a fresh state even on A → B → A. Never remount the
  // page tree or expose the previous snapshot while the next load is pending.
  const store = useMemo(() => ({
    scope, active: false, revision: 0, state: initialState, writes: new Map(), pending: pendingNames(scope),
  }), [scope]);
  const [snapshot, setSnapshot] = useState(null);
  const { favorites, isLoading, storageMode, syncError } = snapshot?.store === store ? snapshot.state : initialState;
  const current = useCallback(() => store.active && !!scope &&
    (Boolean(ownerId) || favoriteScope(false, null, legacyIdentity()) === scope), [store, scope, ownerId]);
  const update = useCallback(patch => {
    if (!current()) return;
    store.state = { ...store.state, ...patch };
    setSnapshot({ store, state: store.state });
  }, [store, current]);

  useCommitEffect(() => {
    store.active = true;
    return () => { store.active = false; store.revision++; };
  }, [store]);

  const loadFavorites = useCallback(async () => {
    if (!current()) return;
    // A storage event or refresh must not discard guest changes held in memory.
    if (scope === 'guest' && store.state.syncError === guestWarning) return;
    const revision = ++store.revision;
    const valid = () => current() && revision === store.revision;
    update({ isLoading: true });
    try {
      if (scope === 'guest') {
        const names = readUnifiedFavoriteNames();
        update({ favorites: uniqNames(names).map(name => makeFavoriteRecord({ name })), storageMode: 'local', syncError: '' });
        return;
      }
      if (store.writes.size) await Promise.allSettled(store.writes.values());
      if (!valid()) return;
      let records;
      if (ownerId) {
        const { client } = await getSupabaseRuntime();
        if (!client || !valid()) throw new Error('Account unavailable');
        const rows = await listSavedNames(client, auth.session);
        records = rows.map(makeFavoriteRecord);
      } else {
        const rows = await pb.collection('user_favorites').getFullList({
          filter: pb.filter('userId = {:id}', { id: legacyId }), sort: '-created', $autoCancel: false,
        });
        records = rows.filter(item => item.userId === legacyId);
      }
      if (!valid()) return;
      const pending = unsyncedNames(scope, records, store.pending);
      setPending(store, pending);
      update({
        favorites: [...pending.map(name => makeFavoriteRecord({ name })), ...records],
        storageMode: pending.length ? 'local-fallback' : ownerId ? 'account' : 'legacy-pocketbase',
        syncError: pending.length ? pendingWarning : '',
      });
    } catch {
      if (valid()) update({
        favorites: store.state.favorites.length ? store.state.favorites : store.pending.map(name => makeFavoriteRecord({ name })),
        storageMode: 'local-fallback',
        syncError: 'Could not load saved names. Refresh to retry. Changes may be limited to this tab.',
      });
    } finally {
      if (valid()) update({ isLoading: false });
    }
  }, [auth.session, current, legacyId, ownerId, scope, store, update]);

  useEffect(() => {
    loadFavorites();
    if (scope !== 'guest') return;
    return subscribeFavorites(() => {
      if (current() && namesSignature(readUnifiedFavoriteNames()) !== namesSignature(store.state.favorites.map(fav => fav.name))) {
        loadFavorites();
      }
    });
  }, [current, scope, store, loadFavorites]);

  const replace = useCallback(records => {
    if (!current()) return;
    update({ favorites: records, ...(scope === 'guest' ? {storageMode: 'local', syncError: ''} : {}) });
    if (scope === 'guest') writeUnifiedFavoriteNames(records.map(fav => fav.name), {
      onError: () => update({ storageMode: 'local-fallback', syncError: guestWarning }),
    });
  }, [current, scope, update]);

  const addFavorite = useCallback(async (
    name, category = 'General', gameType = 'General', gender = 'Neutral', meta = {}
  ) => {
    if (!current() || store.state.isLoading) return false;
    const cleanName = cleanString(name);
    const key = normalizeSavedNameKey(cleanName);
    if (!cleanName || isFavoriteName(store.state.favorites, key)) return false;
    const input = { name: cleanName, category, gameType, gender, sourcePath: meta.sourcePath,
      sourceLabel: meta.sourceLabel || gameType, keyword: meta.keyword };
    const optimistic = makeFavoriteRecord(input);
    replace([optimistic, ...store.state.favorites]);
    if (scope === 'guest') return true;
    const result = await queueWrite(store, key, async () => {
      if (!current()) return false;
      try {
        let saved;
        if (ownerId) {
          const { client } = await getSupabaseRuntime();
          if (!current()) return false;
          saved = makeFavoriteRecord(await upsertSavedName(client, auth.session, input));
        } else {
          saved = await pb.collection('user_favorites').create({
            userId: legacyId, nameId: optimistic.nameId, name: cleanName, category, gameType, gender,
            addedDate: optimistic.addedDate, copyCount: 0, rating: 5,
          }, { $autoCancel: false });
        }
        if (!current()) return false;
        replace(store.state.favorites.map(item => item === optimistic ? saved : item));
        return saved;
      } catch {
        if (!current() || !store.state.favorites.includes(optimistic)) return false;
        setPending(store, [cleanName, ...store.pending]);
        update({ storageMode: 'local-fallback', syncError: pendingWarning });
        return optimistic;
      }
    });
    return Boolean(result) && current();
  }, [auth.session, current, legacyId, ownerId, replace, scope, store, update]);

  const remove = useCallback(async records => {
    if (!current() || store.state.isLoading || !records.length) return false;
    const keys = new Set(records.map(favoriteRecordKey));
    replace(store.state.favorites.filter(item => !keys.has(favoriteRecordKey(item))));
    if (scope === 'guest') return true;
    const pending = new Set(store.pending.map(normalizeSavedNameKey));
    setPending(store, store.pending.filter(name => !keys.has(normalizeSavedNameKey(name))));
    const results = await Promise.all(records.map(record => {
      const key = favoriteRecordKey(record);
      return queueWrite(store, key, async saved => {
        if (!current()) return false;
        const fav = saved || record;
        try {
          if (ownerId) {
            const { client } = await getSupabaseRuntime();
            if (!current()) return false;
            if (fav.savedNameId) await deleteSavedName(client, auth.session, fav.savedNameId);
            else await deleteSavedNameByName(client, auth.session, fav.name);
          } else if (fav.userId === legacyId && fav.id) {
            await pb.collection('user_favorites').delete(fav.id, { $autoCancel: false });
          }
          return true;
        } catch {
          if (current() && !isFavoriteName(store.state.favorites, key)) {
            replace([fav, ...store.state.favorites]);
            if (pending.has(key)) setPending(store, [fav.name, ...store.pending]);
          }
          return false;
        }
      });
    }));
    if (!current()) return false;
    if (!results.every(Boolean)) {
      update({ storageMode: 'local-fallback', syncError: removeWarning });
      return false;
    }
    if ([removeWarning, pendingWarning].includes(store.state.syncError)) {
      if (store.pending.length) update({ syncError: pendingWarning });
      else update({ storageMode: ownerId ? 'account' : 'legacy-pocketbase', syncError: '' });
    }
    return true;
  }, [auth.session, current, legacyId, ownerId, replace, scope, store, update]);

  const removeFavorite = useCallback(nameId => {
    const key = normalizeSavedNameKey(nameId);
    const records = store.state.favorites;
    const item = records.find(fav => fav.id === nameId || fav.savedNameId === nameId || favoriteRecordKey(fav) === key)
      || records.find(fav => fav.nameId === nameId);
    return item ? remove([item]) : false;
  }, [remove, store]);
  const clearFavorites = useCallback(() => remove(store.state.favorites), [remove, store]);
  const isFavorite = useCallback(nameId => isFavoriteName(favorites, normalizeSavedNameKey(nameId)), [favorites]);
  const getFavorites = useCallback(() => favorites, [favorites]);

  const exportFavorites = useCallback(() => {
    if (!current()) return;
    const dataStr = JSON.stringify(favorites, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = 'tryhard_favorites.json';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  }, [current, favorites]);

  const importFavorites = useCallback(async (jsonString) => {
    try {
      const imported = JSON.parse(jsonString);
      if (!Array.isArray(imported)) throw new Error('Invalid format');

      let addedCount = 0;
      for (const item of imported) {
        if (!current()) return { success: false };
        if (await addFavorite(item?.name, item?.category, item?.gameType, item?.gender)) addedCount++;
      }
      return { success: true, count: addedCount };
    } catch (error) {
      console.error('Error importing favorites:', error);
      return { success: false, error: error.message };
    }
  }, [addFavorite, current]);

  return (
    <FavoritesContext.Provider value={{
      favorites,
      isLoading,
      storageMode,
      syncError,
      addFavorite,
      removeFavorite,
      isFavorite,
      getFavorites,
      clearFavorites,
      exportFavorites,
      importFavorites,
      refreshFavorites: loadFavorites,
    }}>
      {children}
    </FavoritesContext.Provider>
  );
};

function makeFavoriteRecord(input = {}) {
  const name = cleanString(input.name);
  const nameKey = input.nameKey || normalizeSavedNameKey(name);
  return {
    id: input.id || input.savedNameId || nameKey,
    savedNameId: input.id || input.savedNameId || null,
    nameId: nameKey.replace(/\s+/g, '_'),
    name,
    category: input.category || 'General',
    gameType: input.sourceLabel || input.gameType || input.category || 'General',
    gender: input.gender || 'Neutral',
    addedDate: input.createdAt || input.addedDate || new Date().toISOString(),
    updatedAt: input.updatedAt,
    sourcePath: input.sourcePath || '',
    keyword: input.keyword || '',
    copyCount: Number(input.copyCount || 0),
    rating: input.rating || 5,
  };
}

function isFavoriteName(favorites, normalizedId) {
  if (!normalizedId) return false;
  return favorites.some((fav) => favoriteRecordKey(fav) === normalizedId);
}

function favoriteRecordKey(fav) {
  return normalizeSavedNameKey(fav?.name || fav?.nameId || fav?.id);
}

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function uniqNames(names) {
  const byKey = new Map();
  for (const name of names || []) {
    const clean = cleanString(name);
    const key = normalizeSavedNameKey(clean);
    if (clean && key && !byKey.has(key)) byKey.set(key, clean);
  }
  return [...byKey.values()];
}

function namesSignature(names) {
  return uniqNames(names).map((name) => normalizeSavedNameKey(name)).sort().join('\n');
}
