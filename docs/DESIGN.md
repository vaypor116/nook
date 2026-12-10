# Nook design system

One calm, warm, human look across every screen. Change tokens here, not in components.

## Brand
**Neutral canvas, one spark.** The interface is quiet so people's photos carry the colour, the way the big platforms do it.
- **Ink** is the primary action: near-black on light, near-white on dark (`bg-brand`).
- **Ember** is the single signature colour, reserved for lit windows, lit lanterns and shareable cards (`bg-ember`, `shadow-ember`). If everything glows, nothing does.
- Placeholders are neutral (`bg-cover-fallback`).

## Colour tokens (light / dark, see `src/app/globals.css`)
| Token | Light | Dark | Use |
|---|---|---|---|
| `bg` | #FAFAFA | #0B0B0C | Page |
| `surface` | #FFFFFF | #141415 | Cards |
| `surface-muted` | #F1F1F2 | #1C1C1E | Subtle fills |
| `border` | #E5E5E7 | #2A2A2D | Hairlines |
| `ink` / `ink-muted` | #0F0F10 / #6B6B72 | #F5F5F6 / #9A9AA2 | Text |
| `accent` | #0F0F10 | #F5F5F6 | Primary action, active states |
| `accent-soft` | #EEEEF0 | #232326 | Chips, quiet fills |
| `ember` | #E4572E | #EC7A50 | Signature moments only |
| `danger`, `success` | #C0392B, #2F855A | #F0786A, #5FC08A | Errors, confirmations |

## Typography
One family, like the big platforms: **Plus Jakarta Sans** for everything.
- Headings: `font-display font-bold tracking-tight`
- Body: default sans, `text-sm` / `text-xs`
- Micro labels: `text-[11px] font-medium text-ink-muted`
- Eyebrows: `text-xs font-medium uppercase tracking-wider text-ink-muted`

## Shape and motion
- Cards `rounded-3xl`, inputs `rounded-2xl`, buttons and chips `rounded-full`.
- Soft elevation via `shadow-[var(--shadow-soft)]`.
- Entrance animation `nook-fade-up`; always respect reduced motion.

## Voice
Warm, short, never pushy. "You're all caught up", not "No more content".
No personal like counts anywhere. Reactions are Nook-level.

## Signature: The Lane
The home feed is a street, not a stream.
- **Windows** across the top are your Nooks. A lit window (Ember gradient + glow) means a new post in the last 48 hours.
- **Postcards** are joint posts: Nook emoji as the stamp, contributor avatars along the bottom, "made by Ada, Tunde +2".
- **Lanterns** replace likes. One tap lights one; we only ever show the total.
- **Lights out** ends the feed with a moon. There is no infinite scroll, ever.
