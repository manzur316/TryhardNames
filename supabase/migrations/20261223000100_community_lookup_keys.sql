-- Reverse-direction lookup for consent withdrawal and per-player season history.
create index season_participation_passport on private.season_participation(passport_id,month_start);
-- Keep the unordered unique index to prevent duplicate challenges in either direction.
alter table private.social_challenges add constraint social_challenges_pkey primary key(sender,recipient);
