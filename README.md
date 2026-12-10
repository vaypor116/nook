# Nook

A social app where **small groups, not individuals, are the creators**. Create a Nook, invite your people, drop photos, clips, voice notes and thoughts together, then publish them as one joint post under the Nook's name.

- **The Lane**: a calm, finite feed of postcards from your Nooks. A lit window means something new inside. It ends with "Lights out."
- **Drop Zone**: a live shared pile of raw contributions (photo, clip, voice, note).
- **Joint Posts**: stitch drops into a collage, story strip or editorial post, credited to everyone who contributed.
- **Lanterns**: Nook-level reactions. Totals only, never who.
- **Invites and roles**: owner, editor, contributor, viewer. Share links on WhatsApp.
- **Discover**: find public Nooks by interest and country, and follow them.
- **Moments**: a shareable weekly highlight page with a link preview.
- **Check-ins**: every week, members share their focus (Monday) and what they finished (Friday), with a weekly streak.
- **Safety**: report anything, block people, 30-member Nook cap, 16+ age confirmation, Terms and Privacy pages.

## Stack
Next.js (App Router) · TypeScript · Tailwind CSS · Supabase (Auth, Postgres, Storage, Realtime, RLS) · Vercel

## Run locally
```bash
npm install
cp .env.example .env.local   # then fill in your Supabase values
npm run dev
```
Open http://localhost:3000.

## Database
SQL lives in `supabase/migrations/` and is run in order in the Supabase SQL Editor:
`0001_schema` → `0002_rls` → `0003_realtime` → `0004_invite_and_member_fixes` → `0005_drop_zone_posts_discover` → `0006_checkins_safety_limits`.
Every table uses Row Level Security. Private Nooks are visible to members only.

## Project map
```
src/app                 routes (pulse, discover, create, nooks/[id], invite/[code], moments/[id])
src/components          nooks, posts, feed, layout, ui
src/lib/posts           feed, post and drop-zone queries
src/lib/nooks           nook, invite and discover queries
src/lib/supabase        browser/server clients and auth helpers
supabase/migrations     schema, security policies, functions
docs/DESIGN.md          design system
docs/DEPLOY.md          launch checklist
```

## Scripts
`npm run dev` · `npm run build` · `npm run lint`
