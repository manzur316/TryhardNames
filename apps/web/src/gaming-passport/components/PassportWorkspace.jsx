import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Download, Eye, Gamepad2, LockKeyhole, Palette, Pencil, RotateCcw, Save, UserRound } from 'lucide-react';
import { useAuth } from '@/core/hooks/useAuth.js';
import { recordEvent } from '@/community/metrics.js';
import ProfileViews from '@/community/ProfileViews.jsx';
import { getSupabaseRuntime } from '@/lib/supabase/client.js';
import { exportNodeToPng, downloadDataUrl } from '@/utils/imageExport.js';
import { getOrCreatePrivateDraft, mapPassportToPresentationForm, updatePassportPresentation, validatePresentationInput } from '../data/passportRepository.js';
import { getBrowserDraftStorage, readWorkspaceDraft, removeLegacyPresentationParams, saveWorkspaceDraft } from '../data/workspaceDraft.js';
import PassportIdentityScene, { equippedLook } from './PassportIdentityScene.jsx';
import AvatarFramePicker from './AvatarFramePicker.jsx';
import { resolveProfileBackground } from '../data/profileBackgrounds.js';
import BackgroundPicker from './BackgroundPicker.jsx';
import PersistentRobloxConnections from './PersistentRobloxConnections.jsx';
import PersistentSteamConnections from './PersistentSteamConnections.jsx';
import PersistentBungieConnections from './PersistentBungieConnections.jsx';
import { isSteamLinkingEnabled } from '../data/steamLinking.js';
import SavedOsuConnections from './SavedOsuConnections.jsx';
import PassportVisibilityControls from './PassportVisibilityControls.jsx';
import PublishedPassportPreview from './PublishedPassportPreview.jsx';
import { isPrivateOsuProbeEnabled } from '../data/privateOsuProbe.js';
import { isPrivateOsuPersistenceEnabled } from '../data/privateOsuPersistence.js';
import { isPrivateRobloxProbeEnabled } from '../data/privateRobloxProbe.js';
import '../passport.css';
import './passportStudio.css';
import './aliasSuggestion.css';

const looks = [
  { backgroundId: 'astral-nexus', avatarFrameId: 'astral', accent: 'violet' },
  { backgroundId: 'sky-islands', avatarFrameId: 'glacier', accent: 'cyan' },
  { backgroundId: 'luminous-grove', avatarFrameId: 'verdant', accent: 'emerald' },
];

const PrivateOsuProbe = import.meta.env.DEV ? lazy(() => import('./PrivateOsuProbe.jsx')) : null;
const PersistentOsuConnections = import.meta.env.DEV ? lazy(() => import('./PersistentOsuConnections.jsx')) : null;
const PrivateRobloxProbe = import.meta.env.DEV ? lazy(() => import('./PrivateRobloxProbe.jsx')) : null;

export default function PassportWorkspace({ community }) {
  const auth = useAuth();
  // Changing owner remounts the workspace; a refreshed session does not.
  return <OwnerWorkspace key={auth.user?.id || 'local'} auth={auth} community={community} />;
}

function OwnerWorkspace({ auth, community }) {
  const [params, setParams] = useSearchParams();
  const [localDraft] = useState(() => readWorkspaceDraft(getBrowserDraftStorage(), params.toString()));
  const [form, setForm] = useState(() => auth.user ? mapPassportToPresentationForm(null) : localDraft.form);
  const { pathname, hash, search, state } = useLocation();
  const navigate = useNavigate();
  const [suggested, setSuggested] = useState('');
  const consumedEntry = useRef(null);
  const homeSuggestion = useRef(false);
  const [savedForm, setSavedForm] = useState(form);
  const [passport, setPassport] = useState(null);
  const [progress, setProgress] = useState(null);
  // The editor remounts on owner change. Keep only a level for this Passport
  // while a save or a link change invalidates its progress and share preview.
  const lastLevel = useRef(null);
  useEffect(() => { lastLevel.current = null; }, [passport?.id]);
  const [connectionRevision, setConnectionRevision] = useState(0);
  function refreshConnections() {
    // A successful provider change can invalidate public rank and sharing.
    // Discard old previews even if the subsequent status request fails.
    setProgress(null);
    setConnectionRevision(version => version + 1);
  }
  const [gameHighlights, setGameHighlights] = useState([]);
  const [robloxHighlight, setRobloxHighlight] = useState(null);
  const [linkedRobloxHighlights, setLinkedRobloxHighlights] = useState([]);
  const [robloxAvailable, setRobloxAvailable] = useState(false);
  const [steamAvailable, setSteamAvailable] = useState(false);
  const [linkedSteamHighlights, setLinkedSteamHighlights] = useState([]);
  const [bungieAvailable, setBungieAvailable] = useState(false);
  const [linkedBungieHighlights, setLinkedBungieHighlights] = useState([]);
  const [loading, setLoading] = useState(Boolean(auth.user));
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState(localDraft.imported && !auth.user ? 'Your Identity Kit alias and bio have been recovered locally.' : '');
  const [error, setError] = useState('');
  const [mode, setMode] = useState('edit');
  const [tab, setTab] = useState('identity');
  const [retry, setRetry] = useState(0);
  const sceneRef = useRef(null);
  const aliasRef = useRef(null);
  const editRef = useRef(null);
  const avatarRef = useRef(null);
  const sessionRef = useRef(auth.session);
  const mounted = useRef(true);
  sessionRef.current = auth.session;
  const ownerId = auth.user?.id;
  const validation = validatePresentationInput(form);
  const busy = loading || saving || auth.isLoading;
  const showOsuProbe = isPrivateOsuProbeEnabled(import.meta.env.DEV, window.location);
  const showOsuPersistence = isPrivateOsuPersistenceEnabled(import.meta.env.DEV, window.location);
  const showRobloxProbe = isPrivateRobloxProbeEnabled(import.meta.env.DEV, window.location);
  const showSteamLinking = isSteamLinkingEnabled(import.meta.env.DEV, window.location);
  const publicPreview = mode === 'preview' && passport?.status === 'published' && Boolean(passport.slug);
  const ownerProgress = ownerId && passport ? progress : null;
  const look = equippedLook(ownerProgress);
  const previewBase = mode === 'edit' && tab === 'style' && Boolean(look.frame || look.background);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    const nextParams = removeLegacyPresentationParams(params);
    if (nextParams.toString() !== params.toString()) setParams(nextParams, { replace: true });
  }, [params, setParams]);

  // Consume the suggestion once in the current owner's workspace. A reload,
  // sign-out or account change must not offer the previous player's choice.
  useEffect(() => {
    if (auth.isLoading || search || (hash && hash !== '#gp-alias') || !state || consumedEntry.current === state) return;
    const { suggestedAlias, passportEntry, ...rest } = state;
    if (suggestedAlias === undefined && !passportEntry) return;
    consumedEntry.current = state;
    homeSuggestion.current = !hash && passportEntry === 'home';
    if (homeSuggestion.current) recordEvent('home_passport_open');
    if (!hash && passportEntry === 'nav') recordEvent('nav_passport_open');
    const alias = typeof suggestedAlias === 'string' ? suggestedAlias.trim() : '';
    setSuggested(alias.length <= 64 && !/[\p{Cc}\p{Cs}\p{Bidi_Control}\p{Zl}\p{Zp}]/u.test(alias) ? alias : '');
    navigate({ pathname, hash }, { replace: true, state: rest });
  }, [auth.isLoading, hash, navigate, pathname, search, state]);

  useEffect(() => {
    if (!ownerId || !auth.isConfigured) return;
    let cancelled = false;
    setLoading(true);
    setError('');
    (async () => {
      try {
        const { client } = await getSupabaseRuntime();
        const draft = await getOrCreatePrivateDraft(client, sessionRef.current);
        if (cancelled) return;
        const presentation = mapPassportToPresentationForm(draft);
        setPassport(draft);
        setForm(presentation);
        setSavedForm(presentation);
        setDirty(false);
      } catch {
        if (!cancelled) setError('Could not load your Passport. Your local draft has not been changed.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [ownerId, auth.isConfigured, retry]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  function edit(patch) {
    setForm((current) => ({ ...current, ...patch }));
    setDirty(true);
    setMessage('');
  }
  const focusedIdentity = useRef(false);
  useEffect(() => {
    if (loading || auth.isLoading || focusedIdentity.current || window.location.hash !== '#gp-alias') return;
    focusedIdentity.current = true;
    editIdentity(aliasRef);
  }, [loading, auth.isLoading]);
  function editScene(patch) { edit({ sceneConfig: { ...form.sceneConfig, ...patch } }); }
  function editIdentity(field) {
    setMode('edit');
    setTab('identity');
    requestAnimationFrame(() => {
      field.current?.focus({ preventScroll: true });
      field.current?.scrollIntoView({ block: 'center' });
    });
  }

  async function save(event) {
    event?.preventDefault();
    if (busy || !validation.ok || (ownerId && !passport)) return;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      let presentation;
      if (ownerId) {
        const { client } = await getSupabaseRuntime();
        const updated = await updatePassportPresentation(client, sessionRef.current, passport.id, form);
        if (!mounted.current) return;
        setPassport(updated);
        presentation = mapPassportToPresentationForm(updated);
      } else {
        presentation = saveWorkspaceDraft(getBrowserDraftStorage(), form);
      }
      if (!mounted.current) return;
      setForm(presentation);
      setSavedForm(presentation);
      setDirty(false);
      setMessage(ownerId ? 'Passport presentation saved.' : 'Draft saved on this device.');
    } catch {
      if (mounted.current) setError('Could not save. Your edits are still here; try again.');
    } finally {
      if (mounted.current) setSaving(false);
    }
  }

  async function exportPreview() {
    if (!sceneRef.current) return;
    setExporting(true);
    setError('');
    try {
      const png = await exportNodeToPng(sceneRef.current, { backgroundColor: '#111315', pixelRatio: 2,
        filter: (node) => !node.hasAttribute?.('data-private-probe') && !node.hasAttribute?.('data-editor-only') });
      downloadDataUrl(png, 'gaming-passport-private-preview.png');
      if (mounted.current) setMessage('Private preview downloaded.');
    } catch {
      if (mounted.current) setError('Could not export the preview. Try the built-in avatar or initials.');
    } finally {
      if (mounted.current) setExporting(false);
    }
  }

  const offer = mode === 'edit' && !busy && (!ownerId || passport) && suggested && suggested !== form.alias && (
    <div className="gp-alias-offer" role="group" aria-label="Suggested alias">
      <p>Suggested alias<bdi>{suggested}</bdi></p>
      <button type="button" className="gp-button gp-primary" onClick={() => {
        edit({ alias: suggested });
        if (homeSuggestion.current) recordEvent('home_alias_used');
        homeSuggestion.current = false;
        setSuggested('');
        editIdentity(aliasRef);
      }}>Use this alias</button>
      <button type="button" className="gp-button" onClick={() => {
        setSuggested('');
        (hash ? aliasRef : editRef).current?.focus({ preventScroll: true });
      }}>Dismiss</button>
    </div>
  );

  return (
    <div className="gp-workspace" data-workspace-mode={mode}>
      <header className="gp-workspace-header">
        <div className="gp-product-title"><Gamepad2 size={28} aria-hidden="true" /><div><h1>Gaming Passport</h1><p>Your games. Your identity.</p></div></div>
        <div className="gp-toolbar">
          {ownerId && passport && <PassportVisibilityControls passport={passport} session={auth.session} dirty={dirty} disabled={busy} onPassportChange={setPassport} />}
          <div className="gp-mode-switch" role="group" aria-label="Workspace view">
            <button ref={editRef} aria-pressed={mode === 'edit'} onClick={() => editIdentity(aliasRef)}><Pencil size={15} />Edit</button>
            <button aria-pressed={mode === 'preview'} onClick={() => setMode('preview')}><Eye size={15} />Preview</button>
          </div>
          <button className="gp-icon-button" title="Download private preview" aria-label="Download private preview" onClick={exportPreview} disabled={exporting || busy || publicPreview}><Download size={17} /></button>
          <button className="gp-button gp-primary" disabled={busy || !validation.ok || (Boolean(ownerId) && !passport)} onClick={save}><Save size={16} />{saving ? 'Saving...' : ownerId ? 'Save Passport' : 'Save draft'}</button>
        </div>
      </header>

      <div className="gp-save-status" aria-live="polite" data-dirty={dirty}><span className="gp-status-dot" /><span>{loading ? 'Loading your Passport...' : dirty ? 'Unsaved changes' : ownerId ? 'Account workspace' : 'Local workspace'}</span>{passport?.status === 'published' && <><span className="gp-status-divider" />Saved changes update your public profile.</>}</div>
      {ownerId && passport?.status === 'published' && passport.slug && <ProfileViews key={passport.slug} slug={passport.slug} owner/>}
      {message && <p role="status" className="gp-feedback"><Check size={16} />{message}</p>}
      {error && <div role="alert" className="gp-feedback gp-error">{error}{ownerId && !passport && <button className="gp-button" onClick={() => setRetry((value) => value + 1)}>Retry</button>}</div>}

      {!hash && !search && offer}
      {publicPreview && <PublishedPassportPreview key={passport.slug} slug={passport.slug} updatedAt={passport.updatedAt} dirty={dirty} />}
      <div hidden={publicPreview}>
      <div className="gp-identity-banner" ref={sceneRef}><PassportIdentityScene alias={form.alias} avatarUrl={form.avatarUrl} bio={form.bioShort} scene={form.sceneConfig} privatePreview localOnly={!ownerId} isPublished={passport?.status === 'published'}
        progress={ownerProgress} previewBase={previewBase}
        onEditAvatar={mode === 'edit' && !busy && (!ownerId || passport) ? () => editIdentity(avatarRef) : undefined}
        gameHighlights={ownerId && passport ? [...gameHighlights, ...linkedRobloxHighlights, ...linkedSteamHighlights, ...linkedBungieHighlights] : []} probeHighlights={showRobloxProbe && robloxHighlight ? [robloxHighlight] : []} /></div>

      {mode === 'edit' && (look.frame || look.background || look.title) && <p className="gp-reward-visibility">
        {ownerProgress.shared === true && passport.status === 'published'
          ? 'Your equipped rewards appear on your public Passport.'
          : 'Only you can see your equipped rewards here. Publish your Passport and share progress to show them publicly.'}
      </p>}
      <div className={`gp-editor-layout ${mode === 'preview' ? 'gp-preview-mode' : ''}`}>
        {mode === 'edit' && <aside className="gp-inspector" aria-label="Passport editor">
          <div className="gp-inspector-tabs" role="group" aria-label="Editor sections">
            <button aria-pressed={tab === 'identity'} onClick={() => setTab('identity')}><UserRound size={16} />Identity</button>
            <button aria-pressed={tab === 'style'} onClick={() => setTab('style')}><Palette size={16} />Appearance</button>
          </div>
          <form onSubmit={save}>
            <fieldset disabled={busy || (Boolean(ownerId) && !passport)}>
              {tab === 'identity' ? <>
                <h2>Your player identity</h2>
                <label htmlFor="gp-alias">Alias <span>{form.alias.length}/64</span></label>
                <input id="gp-alias" ref={aliasRef} value={form.alias} maxLength={64} placeholder="Your gaming name" onChange={(event) => edit({ alias: event.target.value })} />
                {hash === '#gp-alias' && !search && offer}
                <label htmlFor="gp-bio">Bio <span>{form.bioShort.length}/200</span></label>
                <textarea id="gp-bio" value={form.bioShort} rows={3} maxLength={200} placeholder="A few words about your gaming journey" onChange={(event) => edit({ bioShort: event.target.value })} />
                <label htmlFor="gp-avatar">Avatar URL</label>
                <input id="gp-avatar" ref={avatarRef} type="url" value={form.avatarUrl} maxLength={500} placeholder="https://..." onChange={(event) => edit({ avatarUrl: event.target.value })} aria-invalid={Boolean(validation.errors.avatarUrl)} aria-describedby={validation.errors.avatarUrl ? 'gp-avatar-error' : undefined} />
                {validation.errors.avatarUrl && <p id="gp-avatar-error" className="gp-field-error">{validation.errors.avatarUrl}</p>}
                <div className="gp-avatar-options">
                  <button type="button" className="gp-avatar-option" aria-label="Use Moonlit avatar" title="Use Moonlit avatar" onClick={() => edit({ avatarUrl: '', sceneConfig: { ...form.sceneConfig, themeId: 'theme.obsidian-pulse' } })}><img src="/art/moonlit-portrait.webp" alt="" width="48" height="48" /><span>Moonlit</span></button>
                  <button type="button" className="gp-avatar-option" onClick={() => edit({ avatarUrl: '', sceneConfig: { ...form.sceneConfig, themeId: 'theme.clean-dark' } })}><UserRound size={26} /><span>Initials</span></button>
                </div>
                {ownerId && (localDraft.form.alias || localDraft.form.bioShort) && <button type="button" className="gp-text-button" onClick={() => edit(localDraft.form)}>Use my local draft <ArrowRight size={14} /></button>}
              </> : <>
                <h2>Make it yours</h2>
                {previewBase && <p className="gp-reward-base">Editing your base look. Equipped rewards return in Identity. Remove them in Rewards to keep this look visible.</p>}
                <label htmlFor="gp-theme">Portrait style</label>
                <select id="gp-theme" value={form.sceneConfig.themeId} onChange={(event) => editScene({ themeId: event.target.value })}><option value="theme.clean-dark">Minimal / Initials</option><option value="theme.obsidian-pulse">Obsidian / Moonlit</option></select>
                <p className="gp-field-label" id="gp-accent-label">Accent</p>
                <div className="gp-swatches" role="group" aria-labelledby="gp-accent-label">{['cyan', 'violet', 'emerald', 'amber'].map((color) => <button key={color} type="button" className={`gp-swatch gp-accent-${color}`} title={color} aria-label={`${color} accent`} aria-pressed={form.sceneConfig.accent === color} onClick={() => editScene({ accent: color })}>{form.sceneConfig.accent === color && <Check size={16} />}</button>)}</div>
                <BackgroundPicker value={form.sceneConfig.backgroundId} onChange={(backgroundId) => editScene({ backgroundId })} />
                <AvatarFramePicker value={form.sceneConfig.avatarFrameId} onChange={(avatarFrameId) => editScene({ avatarFrameId })} />
              </>}
            </fieldset>
            {dirty && <button className="gp-button gp-primary gp-save-inline" type="submit" disabled={busy || !validation.ok || (Boolean(ownerId) && !passport)}><Save size={16}/>{saving ? 'Saving...' : ownerId ? 'Save Passport' : 'Save draft'}</button>}
          </form>
          <div className="gp-inspector-footer">
            <button className="gp-text-button" disabled={!dirty || busy} onClick={() => { setForm(savedForm); setDirty(false); setMessage('Changes discarded.'); }}><RotateCcw size={14} />Discard changes</button>
            {auth.isConfigured && <Link className="gp-text-button" to={ownerId ? '/account' : '/sign-in?returnTo=%2Fgaming-passport'}>{ownerId ? 'Account & session' : 'Sign in to save to your account'}<ArrowRight size={14} /></Link>}
          </div>
        </aside>}

        <div className="gp-canvas" id={publicPreview ? undefined : 'gp-linked-games'} tabIndex={-1}>
          {!ownerId && mode === 'edit' && <section className="gp-looks">
            <div className="gp-section-heading"><h2>Featured looks</h2><Palette size={18} aria-hidden="true" /></div>
            <p>Try a background, frame and accent together. Keep your avatar.</p>
            <div className="gp-look-options">{looks.map(look => {
              const background = resolveProfileBackground(look.backgroundId);
              return <button type="button" key={look.backgroundId} disabled={busy}
                aria-pressed={Object.entries(look).every(([key, value]) => form.sceneConfig[key] === value)}
                onClick={() => { editScene(look); sceneRef.current?.scrollIntoView({ block: 'center' }); }}>
                <img src={background.thumbnail} alt="" width="320" height="180" loading="lazy" />
                <span>{background.name}</span><Check size={14} aria-hidden="true" />
              </button>;
            })}</div>
          </section>}
          {ownerId && passport && !showOsuPersistence && !showOsuProbe && <SavedOsuConnections onConnectionChange={refreshConnections} key={passport.id} ownerId={ownerId} passportId={passport.id} onHighlightsChange={setGameHighlights} />}
          {ownerId && passport && !showRobloxProbe && <PersistentRobloxConnections onConnectionChange={refreshConnections} ownerId={ownerId} onHighlightsChange={setLinkedRobloxHighlights} onAvailabilityChange={setRobloxAvailable} />}
          {ownerId && passport && showSteamLinking && <PersistentSteamConnections onConnectionChange={refreshConnections} ownerId={ownerId} onHighlightsChange={setLinkedSteamHighlights} onAvailabilityChange={setSteamAvailable} onBeforeConnect={() => !dirty || window.confirm('Leave with unsaved Passport changes?')} />}
          {ownerId && passport && <PersistentBungieConnections onConnectionChange={refreshConnections} ownerId={ownerId} onHighlightsChange={setLinkedBungieHighlights} onAvailabilityChange={setBungieAvailable} onBeforeConnect={() => !dirty || window.confirm('Leave with unsaved Passport changes?')} />}
          {showRobloxProbe && PrivateRobloxProbe && <Suspense fallback={<p role="status">Loading private Roblox test...</p>}><PrivateRobloxProbe onHighlightChange={setRobloxHighlight} /></Suspense>}
          {showOsuPersistence && PersistentOsuConnections ? <Suspense fallback={<p role="status">Loading private osu! accounts...</p>}><PersistentOsuConnections auth={auth} passportReady={Boolean(passport)} onHighlightsChange={setGameHighlights} /></Suspense>
            : showOsuProbe && PrivateOsuProbe ? <Suspense fallback={<p role="status">Loading private osu! test...</p>}><PrivateOsuProbe /></Suspense> : showRobloxProbe || robloxAvailable || steamAvailable || bungieAvailable || gameHighlights.length ? null : <section className="gp-owner-connections">
            <div className="gp-section-heading"><h2>My games</h2><LockKeyhole size={16} aria-hidden="true" /></div>
            <div className="gp-connections-content"><Gamepad2 size={30} aria-hidden="true" /><div><h3>Your story starts with you.</h3><p>{ownerId ? 'No game accounts are displayed in this preview.' : 'This local draft contains your presentation only. No accounts or achievements are verified.'}</p></div>
              {auth.isConfigured && !ownerId && <Link className="gp-button" to="/sign-in?returnTo=%2Fgaming-passport">Sign in<ArrowRight size={15} /></Link>}
            </div>
          </section>}
          <footer className="gp-canvas-footer"><LockKeyhole size={14} /><span>{ownerId ? 'Saving does not change publication consent or verification.' : 'Saved only on this device. No public link.'}</span></footer>
        </div>
      </div>
      </div>
      {mode === 'edit' && ownerId && passport && <React.Fragment key={connectionRevision}>
        {typeof community === 'function' ? community(passport, setProgress, lastLevel) : community}
      </React.Fragment>}
    </div>
  );
}
