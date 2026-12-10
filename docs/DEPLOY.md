# Deploying Nook

## 1. Supabase (production)
1. Run every file in `supabase/migrations/` in order in the SQL Editor.
2. **Authentication → URL Configuration**
   - Site URL: your production URL (e.g. `https://nook.app`)
   - Redirect URLs: add `https://YOUR-DOMAIN/**` and keep `http://localhost:3000/**` for dev.
3. **Authentication → Providers → Email**: keep **Confirm email ON**.
4. **Authentication → SMTP**: set up a real email sender (Resend, Postmark, etc.). The built-in sender is heavily rate-limited and not for production.
5. **Storage → nook-media bucket**: set a file size limit (e.g. 50 MB) and allowed types: `image/*, video/*, audio/*`.
6. **Database → Replication**: confirm `contributions`, `joint_posts`, `reactions`, `nook_members` are in the realtime publication (migration 0003 does this).
7. Use the **publishable** key in the browser. Never expose the **secret** key.

## 2. Vercel
1. Push the repo to GitHub, then **Add New → Project** on Vercel and import it.
2. Environment variables (Production and Preview):

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | your project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | the `sb_publishable_...` key |
| `SUPABASE_SERVICE_ROLE_KEY` | the `sb_secret_...` key (server only) |
| `NEXT_PUBLIC_APP_URL` | your production URL |
| `NEXT_PUBLIC_ENABLE_GOOGLE_AUTH` | `false` until Google is configured |

3. Deploy. Then open the live site on a phone and use **Add to Home Screen** to test the PWA.

## 3. Google sign-in (optional, later)
Create OAuth credentials in Google Cloud, add the Supabase callback URL, enable Google in Supabase Auth, then set `NEXT_PUBLIC_ENABLE_GOOGLE_AUTH=true`.

## 4. Pre-launch checks
- [ ] Two real accounts: create, invite, join, drop, publish, light a lantern.
- [ ] A private Nook cannot be opened by a non-member, including by direct URL.
- [ ] No keys committed (`git log -p | grep -i "sb_secret"` returns nothing).
- [ ] Legacy Supabase API keys disabled.
- [ ] Custom domain and HTTPS working.
- [ ] Terms and Privacy pages published; a way to report content exists.

## 5. Known next steps
- Rate-limit invite lookups and invite acceptance (Supabase Edge Function or Vercel firewall).
- Moderation: report button, block, and an admin review queue.
- Push notifications for new posts and invites.
- Video transcoding for large clips (currently capped at 60 s / 40 MB).
