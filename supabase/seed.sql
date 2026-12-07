-- ============================================================================
-- Nook MVP — seed.sql (Idempotent sample data for hosted/local Supabase)
-- Run in Supabase SQL Editor AFTER migrations 0001_schema.sql, 0002_rls.sql, 0003_realtime.sql
-- ============================================================================

set search_path = public, extensions;

-- 1. Seed sample auth users (password for demo accounts: NookDemo123!)
insert into auth.users (
  id,
  instance_id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  confirmation_token,
  recovery_token,
  email_change_token_new,
  email_change,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at
)
values
  (
    '11111111-1111-4111-8111-111111111101',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'ada@nook.demo',
    crypt('NookDemo123!', gen_salt('bf')),
    now(),
    '',
    '',
    '',
    '',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"display_name":"Ada Okafor","username":"ada_okafor"}'::jsonb,
    now(),
    now()
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'tunde@nook.demo',
    crypt('NookDemo123!', gen_salt('bf')),
    now(),
    '',
    '',
    '',
    '',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"display_name":"Tunde Balogun","username":"tunde_b"}'::jsonb,
    now(),
    now()
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'mei@nook.demo',
    crypt('NookDemo123!', gen_salt('bf')),
    now(),
    '',
    '',
    '',
    '',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"display_name":"Mei Tanaka","username":"mei_tanaka"}'::jsonb,
    now(),
    now()
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'lucas@nook.demo',
    crypt('NookDemo123!', gen_salt('bf')),
    now(),
    '',
    '',
    '',
    '',
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"display_name":"Lucas Silva","username":"lucas_s"}'::jsonb,
    now(),
    now()
  )
on conflict (id) do nothing;

insert into auth.identities (
  id,
  user_id,
  provider_id,
  identity_data,
  provider,
  last_sign_in_at,
  created_at,
  updated_at
)
values
  ('11111111-1111-4111-8111-111111111101', '11111111-1111-4111-8111-111111111101', '11111111-1111-4111-8111-111111111101', '{"sub":"11111111-1111-4111-8111-111111111101","email":"ada@nook.demo"}'::jsonb, 'email', now(), now(), now()),
  ('11111111-1111-4111-8111-111111111102', '11111111-1111-4111-8111-111111111102', '11111111-1111-4111-8111-111111111102', '{"sub":"11111111-1111-4111-8111-111111111102","email":"tunde@nook.demo"}'::jsonb, 'email', now(), now(), now()),
  ('11111111-1111-4111-8111-111111111103', '11111111-1111-4111-8111-111111111103', '11111111-1111-4111-8111-111111111103', '{"sub":"11111111-1111-4111-8111-111111111103","email":"mei@nook.demo"}'::jsonb, 'email', now(), now(), now()),
  ('11111111-1111-4111-8111-111111111104', '11111111-1111-4111-8111-111111111104', '11111111-1111-4111-8111-111111111104', '{"sub":"11111111-1111-4111-8111-111111111104","email":"lucas@nook.demo"}'::jsonb, 'email', now(), now(), now())
on conflict do nothing;

-- Ensure clean predictable usernames for seeded profiles
update public.profiles set username = 'ada_okafor', display_name = 'Ada Okafor', bio = '35mm walks & warm tea.'
where id = '11111111-1111-4111-8111-111111111101';

update public.profiles set username = 'tunde_b', display_name = 'Tunde Balogun', bio = 'Field recordings and late-night synths.'
where id = '11111111-1111-4111-8111-111111111102';

update public.profiles set username = 'mei_tanaka', display_name = 'Mei Tanaka', bio = 'Stoneware mugs & morning trails.'
where id = '11111111-1111-4111-8111-111111111103';

update public.profiles set username = 'lucas_s', display_name = 'Lucas Silva', bio = 'Sourdough experiments on Sundays.'
where id = '11111111-1111-4111-8111-111111111104';

-- 2. Seed Nooks (3 public, 1 private)
insert into public.nooks (
  id, slug, name, description, emoji, vibe, interest_tags, city, country, is_public, created_by
)
values
  (
    '22222222-2222-4222-8222-222222222201',
    'lagos-film-club',
    'Lagos Film Club',
    'Sunday photo walks, 35mm contact sheets, and voice notes from the streets of Lagos.',
    '🎞️',
    'Golden Hour',
    array['Film', 'Photography', 'Walks'],
    'Lagos',
    'Nigeria',
    true,
    '11111111-1111-4111-8111-111111111101'
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    'sunday-ceramicists',
    'Sunday Ceramicists',
    'Wheel-throwing fails, kiln openings, and glaze recipes from our shared studio table.',
    '🏺',
    'Earthy & Calm',
    array['Ceramics', 'Craft', 'Studio'],
    'Kyoto',
    'Japan',
    true,
    '11111111-1111-4111-8111-111111111103'
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    'neighborhood-oven',
    'Neighborhood Oven',
    'Small-batch loaves, handwritten recipes, and kitchen timer sounds from four home bakers.',
    '🥖',
    'Warm Kitchen',
    array['Cooking', 'Baking', 'Community'],
    'Lisbon',
    'Portugal',
    true,
    '11111111-1111-4111-8111-111111111104'
  ),
  (
    '22222222-2222-4222-8222-222222222204',
    'midnight-synth-room',
    'Midnight Synth Room',
    'Private tape loops, unfinished chord sketches, and late-night studio thoughts.',
    '🎹',
    'Cozy Late Night',
    array['Sound', 'Music'],
    'London',
    'United Kingdom',
    false,
    '11111111-1111-4111-8111-111111111102'
  )
on conflict (id) do nothing;

-- 3. Seed Nook Members (creators are already added as 'owner' via trigger)
insert into public.nook_members (nook_id, user_id, role, status)
values
  ('22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111102', 'editor', 'active'),
  ('22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111103', 'contributor', 'active'),
  ('22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111104', 'contributor', 'active'),
  ('22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111101', 'contributor', 'active'),
  ('22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111104', 'viewer', 'active'),
  ('22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111101', 'editor', 'active'),
  ('22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111103', 'contributor', 'active'),
  ('22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111101', 'contributor', 'active')
on conflict (nook_id, user_id) do nothing;

-- 4. Seed Sample Invite
insert into public.invites (id, nook_id, code, role, created_by, max_uses)
values
  (
    '33333333-3333-4333-8333-333333333301',
    '22222222-2222-4222-8222-222222222201',
    'lagos-sunday-walk',
    'contributor',
    '11111111-1111-4111-8111-111111111101',
    25
  )
on conflict (id) do nothing;

-- 5. Seed Contributions (Drop Zone items)
insert into public.contributions (id, nook_id, author_id, type, text_content, metadata, created_at)
values
  (
    '44444444-4444-4444-8444-444444444401',
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111101',
    'text',
    'Met by the ferry terminal at 5:15pm just as the clouds broke into warm amber.',
    '{"mood":"warm"}'::jsonb,
    now() - interval '6 hours'
  ),
  (
    '44444444-4444-4444-8444-444444444402',
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111102',
    'text',
    'Shot the last 6 frames on Portra 400—crossing fingers nothing got light-leaked.',
    '{"film":"Portra 400"}'::jsonb,
    now() - interval '5 hours'
  ),
  (
    '44444444-4444-4444-8444-444444444403',
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111103',
    'text',
    'Best part was stopping for roasted plantain by the corner stall.',
    '{}'::jsonb,
    now() - interval '4 hours'
  ),
  (
    '44444444-4444-4444-8444-444444444404',
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111104',
    'text',
    'Next walk: let us bring two disposable cameras and swap halfway through.',
    '{}'::jsonb,
    now() - interval '1 hour'
  ),
  (
    '44444444-4444-4444-8444-444444444405',
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111103',
    'text',
    'First kiln opening of December: speckled iron clay came out warmer than expected.',
    '{"glaze":"Shino"}'::jsonb,
    now() - interval '1 day'
  ),
  (
    '44444444-4444-4444-8444-444444444406',
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111101',
    'text',
    'Claimed the slightly lopsided matcha bowl—perfect hand warmer.',
    '{}'::jsonb,
    now() - interval '20 hours'
  ),
  (
    '44444444-4444-4444-8444-444444444407',
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111104',
    'text',
    '78% hydration country loaf—honeycomb crumb finally behaved today.',
    '{}'::jsonb,
    now() - interval '2 days'
  ),
  (
    '44444444-4444-4444-8444-444444444408',
    '22222222-2222-4222-8222-222222222204',
    '11111111-1111-4111-8111-111111111102',
    'text',
    'Private demo note: Prophet-6 arpeggio recorded at 74 BPM through tape delay.',
    '{}'::jsonb,
    now() - interval '3 hours'
  )
on conflict (id) do nothing;

-- 6. Seed Joint Posts
insert into public.joint_posts (id, nook_id, published_by, title, caption, layout_type, published_at)
values
  (
    '55555555-5555-4555-8555-555555555501',
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111101',
    'Sunday Ferry Walk · Roll #14',
    'Three perspectives from a slow golden-hour loop by the water.',
    'auto_collage',
    now() - interval '3 hours'
  ),
  (
    '55555555-5555-4555-8555-555555555502',
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111103',
    'December Kiln Opening',
    'Warm speckled stoneware fresh off the shelves.',
    'editorial',
    now() - interval '18 hours'
  )
on conflict (id) do nothing;

-- 7. Seed Joint Post Items (linking Drop Zone contributions into Joint Posts)
insert into public.joint_post_items (id, post_id, contribution_id, position, span_hint)
values
  ('66666666-6666-4666-8666-666666666601', '55555555-5555-4555-8555-555555555501', '44444444-4444-4444-8444-444444444401', 0, 'wide'),
  ('66666666-6666-4666-8666-666666666602', '55555555-5555-4555-8555-555555555501', '44444444-4444-4444-8444-444444444402', 1, 'half'),
  ('66666666-6666-4666-8666-666666666603', '55555555-5555-4555-8555-555555555501', '44444444-4444-4444-8444-444444444403', 2, 'half'),
  ('66666666-6666-4666-8666-666666666604', '55555555-5555-4555-8555-555555555502', '44444444-4444-4444-8444-444444444405', 0, 'wide'),
  ('66666666-6666-4666-8666-666666666605', '55555555-5555-4555-8555-555555555502', '44444444-4444-4444-8444-444444444406', 1, 'wide')
on conflict (id) do nothing;

-- 8. Seed Reactions & Follows
insert into public.reactions (post_id, user_id, reaction_type)
values
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111102', 'love'),
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111103', 'warm'),
  ('55555555-5555-4555-8555-555555555501', '11111111-1111-4111-8111-111111111104', 'love'),
  ('55555555-5555-4555-8555-555555555502', '11111111-1111-4111-8111-111111111101', 'warm')
on conflict (post_id, user_id) do nothing;

insert into public.follows (nook_id, user_id)
values
  ('22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111102'),
  ('22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111104')
on conflict (nook_id, user_id) do nothing;
