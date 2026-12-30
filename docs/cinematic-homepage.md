# Cinematic homepage — scene map, timeline, and asset manifest

Branch: `claude/cinematic-prosepal-homepage`. One scroll-driven scene on `/`,
built with the existing stack (static HTML, `site.css` + `cinema.css`,
vanilla JS `cinema.js`). No new dependencies. CSP-safe: no inline styles or
scripts; the engine writes CSS custom properties via CSSOM.

## Progressive enhancement model

The document is authored as a normal-flow, fully readable page (hero,
narrative sections, product rail, FAQ, CTA). `cinema.js` upgrades it by
adding `cine-active` to `<html>` only when:

- JS runs, and
- `prefers-reduced-motion` is not `reduce`, and
- the viewport is tall enough to pin (`>= 480px`).

So no-JS, reduced motion, and search engines all get the same complete
content in ordinary document flow. The cinematic layout exists only under
`.cine-active`.

## Scene map

| Beat | p range | What happens |
|---|---|---|
| 1 Unwritten moment | 0.00–0.04 | Complete hero hold: dusk room, paper sheet with scattered ink fragments, headline "Keep the moment. Find the words.", App Store badge. |
| 2 Fragments move | 0.04–0.27 | Hero copy recedes upward and fades; fragment phrases drift apart around the viewer; camera pushes toward the paper (world scale 1→1.14); vignette opens. |
| 3 Start with what you have | 0.25–0.45 | Narrative A enters/holds/exits in opened negative space. On the paper, guided detail chips (occasion / who / detail) settle in — the app accepts imperfect beginnings. |
| 4 Page opens | 0.36–0.49 | Foreground fragments clear; paper widens slightly; clean writing world hold at 0.44–0.49. |
| 5 Sounds like you | 0.49–0.75 | Narrative B enters over softened, tinted world; drafted lines appear on the paper with one visible strikethrough edit (humanity retained). Exits 0.69–0.75 as focus returns. |
| 6 Writing in focus | 0.69–0.78 | World returns to full focus, paper settled, drafted message readable. |
| 7 Journey rail | 0.75–0.95 | Horizontal rail rises over lower stage: Pick the moment → Say who it's for → Set the tone → Read three drafts → Make it yours. All truthful app capabilities. |
| 8 Final invitation | 0.91–1.00 | Rail controls + final CTA (App Store badge, "first generation free") settle. Scene static; rail interactive. |

## Timeline configuration

Central config lives in `cinema.js` (`SEGMENTS`). Channels written as CSS
custom properties on `.cine-stage`:

`--p, --hero-x, --push, --frag, --na, --nb, --soften, --rail-y, --settle,
--par-x, --par-y` (parallax; 0 on coarse pointers).

Travel: `--cine-travel` = 4200px desktop, 2600px < 768px wide. Section
height = travel + 100svh. Local progress = scroll into section / travel,
clamped 0–1, smoothed playhead (disabled under reduced motion — but the
whole pinned mode is disabled there anyway).

QA hook: `/?cine=0.58` scrolls deterministically to p=0.58 on load
(instant, no smoothing). Used for checkpoint screenshots.

## Z-index bands (documented contract)

- 0–9 `.cine-world` layers (background, glow, desk, paper, fragments)
- 10–19 texture/tint/vignette overlays
- 20–29 narrative copy + intro copy
- 30–39 rail + controls (screen-space, never scaled with world)
- 200 existing `.site-header` (unchanged markup, restyled transparency)

## Asset manifest

No layered cinematic raster art exists in the repo, and og/blog JPEGs have
baked text — classified `unused source` for the scene. The world is
CSS/SVG-built; all copy is semantic HTML.

| Asset | Role | Dims | Notes |
|---|---|---|---|
| CSS gradients (cinema.css) | 00-background / 10-distant | fluid | Dusk room + window-light glow; brand palette |
| CSS planes (cinema.css) | 20-midground | fluid | Desk plane, soft shadow |
| `.cine-paper` (HTML+CSS) | 30-hero | ~min(560px, 86vw) | Warm-paper sheet; ink text is real HTML |
| `.cine-frag` phrases (HTML) | 60-fragments | text | aria-hidden decorative duplicates of meaning |
| SVG feTurbulence data URI | 80-texture | tiling | Grain; allowed by `img-src 'self' data:` |
| `app-store-badge.svg` | 70-interface / CTA | 120×40 | Real store badge, real link |
| `logo.png` | unused in scene | 256² | Header uses wordmark text |
| `og-image-v5.jpg`, blog JPEGs | unused source | 1200×630 | Baked text; not scene-grade |

Missing production assets (optional future upgrades): a real iOS screenshot
set (would slot into rail cards as `70-interface`), and a photographic
desk/paper plate set graded to the dusk palette (`00`/`20`/`40` layers).
The CSS-built scene is production-ready without them.

## Verification commands

```bash
bun install
bun run dev        # serves public/ on :3000
bun run check      # biome lint + validate-site.js
```

## Verification results (2026-07-19, headless Chromium 1228)

- Checkpoints p = 0, 0.17, 0.27, 0.44, 0.58, 0.74, 0.90, 1.00 captured at
  1440×900; p = 0, 0.27, 0.58, 0.90 at 1280×720, 1024×768, 768×1024, and
  390×844 (touch, dpr 2). No transparent holes, text collisions, asset
  stretching, or horizontal overflow at any checkpoint/viewport.
- Reversibility: stepped scroll down then up returns every channel to its
  p=0 state; intro visibility gate restores.
- Rail: prev/next buttons, ArrowLeft/ArrowRight on the focused track, and
  touch/drag scrolling all move exactly one card; `role="status"` announces
  "Step n of 5: <title>" only on index change; buttons disable at the ends.
- Nav: header/footer "Features" links jump the timeline to the rail
  (p≈0.97) with hash + history preserved; static mode uses native anchors.
- Keyboard: tab order is skip-link → header → hero CTA → cue → rail;
  tabbing into the rail before it is revealed fast-forwards the scene so
  focus is never invisible; hidden intro leaves the tab order.
- Reduced motion: `cine-active` never applied; full readable document
  (~3700px), paper + rail + CTA all present. Same path serves no-JS.
- 200% zoom equivalent (720×450 viewport): stays in static flow (pinning
  requires ≥480px height), fully usable.
- Console: clean apart from the expected local 404 for
  `/_vercel/insights/script.js` (platform-injected in production).
- `biome check` and `node scripts/validate-site.js` (the production build
  step) pass; header/footer chrome remains byte-identical across pages.

## Deliberately preserved

Meta/OG/JSON-LD head block, canonical, App Store CTA (only real CTA),
coverage metrics, FAQ (matches FAQPage JSON-LD), header/footer markup
(validator-enforced chrome), all other pages, sitemap/robots/llms.txt.

## Not completed / future work

- Real iOS screenshots in rail cards (needs assets from the app repo).
- Photographic paper/desk plates graded to the palette (optional upgrade;
  current scene is CSS/SVG-built and production-ready).
- No automated visual-regression workflow exists in the repo; checkpoint
  screenshots were captured externally and retained with the handoff.
