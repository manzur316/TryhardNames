-- Only the public artwork switch is needed to resolve the portrait and auto frame.
-- An explicit HTTPS avatar and consented rewards still take priority in the UI.
create or replace function private.directory_card(pid uuid) returns jsonb
language sql stable set search_path='' as $$
  select jsonb_build_object(
    'avatarUrl', case when avatar_url like 'https://%' then avatar_url end,
    'moonlit',coalesce(scene_config->>'themeId'='theme.obsidian-pulse',false),
    'backgroundId',left(scene_config->>'backgroundId',64),
    'avatarFrameId',left(scene_config->>'avatarFrameId',64),
    'gameTitles',private.directory_games(pid))
  from public.gaming_passports where id=pid and status='published'
    and publication_consent and suspended_at is null;
$$;
