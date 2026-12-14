# Design Tokens

> Source: the PNG export of the approved Figma file (`figmadesign/Page-1.png` → per-frame crops in
> `design/frames/`). The free Figma plan gives no variables/styles access (ADR-013), so values were **measured
> from the image** (colors sampled with sharp, sizes estimated from the 1440-px frames). Treat sizes as ±2px.
> Implemented in T-007 as CSS custom properties + Tailwind v4 `@theme` in `src/app/(frontend)/globals.css`.

## Colors
| Token | Value | Usage |
|---|---|---|
| `--color-bg` | `#ffffff` | Page / content background |
| `--color-canvas` | `#f5f5f5` | Area outside the page on very wide screens |
| `--color-ink` | `#25394c` | Headings, titles, name (dark slate navy) |
| `--color-fg` | `#33475b` | Body text, nav items |
| `--color-muted` | `#6b7885` | Meta lines, dates, "Contents" label, affiliation line |
| `--color-accent` | `#b7cedd` | Active nav item, active language pill, "About Me" button, "Contents" button, portrait frame |
| `--color-accent-strong` | `#7f9db3` | Active nav left rule (decorative only; ~3:1 on white, not used for focus) |
| `--color-focus` | `#25394c` (= ink) | Focus ring (2px outline, 2px offset): ~11:1 on white, ~7:1 on `--color-accent` |
| `--color-border` | `#d9dee3` | Section heading underline, footer rule |

Contrast: `--color-fg` and `--color-ink` on white and on `--color-accent` meet WCAG AA for body text;
`--color-muted` is for ≥ 14px text only (verify in T-021).

## Typography
Fonts via `next/font/google` (self-hosted at build time):
- **Serif display (EN headings):** `Tinos` (Times-compatible; the Figma headings render as Times) — 400.
- **Sans (EN UI/body):** `Noto Sans` — 400, 500, 600.
- **Thai (all Thai text):** `Noto Sans Thai` — 300, 400, 500, 600. Thai headings use the Thai sans at weight 300–400
  (the Figma Thai name/headings are a light loopless sans, not a serif).
- Font stacks list the Thai font second so mixed EN/TH strings render each script in its own font.

| Token | EN | TH (`:lang(th)`) |
|---|---|---|
| `font-display` | Tinos, Noto Sans Thai, serif | Noto Sans Thai 300, then Tinos |
| `font-sans` | Noto Sans, Noto Sans Thai, sans-serif | Noto Sans Thai, Noto Sans |
| `text-display` (hero name) | 62px / 1.08 / 400 (mobile 34px / 1.15) | 52px / 1.4 / 300 (mobile 32px / 1.35) |
| `text-lede` (home intro) | 19px / 1.7, measure 37rem (mobile = body) | 19px / 1.65, measure 32rem (mobile = body) |
| `--measure-hero-name` | 36rem (mobile none) | 31rem (mobile 18.5rem); caps the hero name width so it wraps like the frame |
| `text-h1` (page title) | 52px / 1.15 / 400 (mobile 34px) | 52px / 1.35 / 300 (mobile 34px); titles are usually English serif |
| `text-h2` (section heading) | 31px / 1.25 / 400 serif (mobile 24px) | 29px / 1.4 (mobile 24px) |
| `text-article-body` (activity detail, desktop) | 18px / 1.9, measure 43rem (`--measure-article`); mobile = body | 18px / 2.0; mobile = body |
| `text-article-date` (activity detail) | 14px, `--color-ink` (mobile = eyebrow size) | same |
| `text-item-title` | 17px / 1.45 / 500 sans | 17px / 1.6 / 500 |
| `text-body` | 16px / 1.6 / 400 | 16px / 1.75 / 400 |
| `text-meta` | 13px / 1.5 / 400, muted | 13px / 1.65 |
| `text-nav` | 15px / 1.35 / 400 | 15px / 1.5 |
| `text-eyebrow` (honorific, dates) | 13px / 1.4 / 400 | 13px / 1.6 |
Re-measured 2026-12-14 (T-012/013 fix): H1 widths in 6 desktop TH frames ("Gallery", "Awards & Honors", "Research & Projects", "Tohoku beyond the Screen" ...) are 1.15-1.19x the 44px render after the 0.986 frame scale (sans sidebar text is only ~1.09x due to font differences, heights ~1.0x), so h1 = 52px; section h2 ("Research Interests" 223px, "Selected Projects" 209px) is 1.19x the 26px render, so 31px. Thai h2 scaled in proportion (24 to 29px).
No negative letter-spacing on Thai. Check tone marks are never clipped (line-height ≥ 1.35 on Thai headings).

## Layout
| Token | Value |
|---|---|
| Sidebar width (≥ 1024px) | 260px, sticky, scrolls independently if taller than the viewport |
| Content column max width | 730px (home: two columns, 480px + 480px with 56px gap at 1440) |
| Page padding | desktop 48px top / 56px sides; mobile 24px |
| Item spacing | 24px between items; 8px date→title; 4px title→meta |
| Rich text spacing (`--space-prose-gap` / `--space-prose-heading` / `--indent-prose-list`) | 16px between blocks, 32px above headings, 24px list indent; `--border-width-thin` 1px, `--border-width-accent` 2px |
| Section heading | 48px above, 12px below, 1px `--color-border` underline |
| Footer | 40px top margin, 48px × 1px rule, name (600) + email (muted) |

### Portrait sizes
| Token (Tailwind `w-…`) | Mobile | ≥ 640px | ≥ 1024px |
|---|---|---|---|
| `--size-portrait-home` (`w-portrait-home`) | 136px | 200px | 232px |
| `--size-portrait-about` (`w-portrait-about`) | 130px | 168px | 168px |
| `--inset-portrait-home` (`mr-portrait-inset-home`) | 0 | 0 | 40px (frame: portrait sits 40px inside the content edge) |

## Radius, borders, shadows
| Token | Value |
|---|---|
| `--radius` | 2px (buttons, pills, nav highlight are nearly square) |
| Active nav | `--color-accent` background, 3px `--color-accent-strong` left rule |
| Portrait | 6px `--color-accent` frame, no radius |
| Shadows | none |

## Components seen in the Figma
- **Top bar:** affiliation line (muted, left) · TH/EN language pills (right; active pill has accent background).
- **Mobile top bar:** "☰ Contents" button (accent background) · TH/EN pills. Drawer from the left: "Contents" serif
  title, ✕ close button (accent), nav list, footer name + email.
- **Button:** accent background, ink text, "About Me →".
- **List item:** date line (eyebrow) · title (item title, link colour = ink) · meta (muted) · optional "→" at the right.
- **Back link:** "← Back to Home".
- **Empty state:** plain body text ("No photos have been published yet.").

## Breakpoints
375 (mobile) · 768 (tablet — uses the mobile drawer layout with wider content) · 1024 (sidebar appears) · 1440 (desktop design width)
