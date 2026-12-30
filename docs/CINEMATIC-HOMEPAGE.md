# Cinematic Homepage

The homepage is a single scroll-controlled writing world. It is intentionally implemented in semantic HTML, CSS, and a small vanilla JavaScript timeline so the site stays static and dependency-free.

## Scene Map

| Beat | Progress | Composition and motion |
| --- | ---: | --- |
| Opening composition | `0.00–0.04` | Complete editorial hero: dusk writing desk, unfinished letter, pencil, and remembered fragments. |
| Fragments open | `0.04–0.25` | Hero copy recedes; the camera pushes in; fragments and foreground paper separate. |
| Imperfect beginning | `0.245–0.45` | The paper moves right to create a readable field for “You do not need a perfect first sentence.” |
| Clean page | `0.44–0.49` | Narrative A leaves; foreground sheets clear; the central page holds. |
| Voice and authorship | `0.49–0.75` | A dusk-plum focus field supports “Help with the words. Not ownership of them.” The paper softens, then returns to focus. |
| Writing restored | `0.69–0.75` | The tint and blur clear; the letter resolves into an edited, human draft. |
| Product journey | `0.75–0.92` | A four-card interactive rail enters over the same writing world. |
| Final invitation | `0.92–1.00` | Rail, controls, and the real App Store CTA settle and remain interactive. |

Depth is organised as background atmosphere, desk plane, paper shadows, letter, pencil/fragments, foreground paper, tint/grain, narrative copy, and controls. The principal letter uses a bottom-biased transform origin so the camera push feels attached to the writing surface rather than floating.

### Reduced motion equivalent

With `prefers-reduced-motion: reduce`, the 4,700px virtual timeline collapses to normal document flow. The hero becomes static, both narrative panels follow as ordinary content, and the same swipeable/keyboard-operable product rail remains available. Pointer parallax, blur transitions, fragment travel, and inertial playhead smoothing are disabled.

### Mobile and tablet adjustments

- At `820px` and below the paper moves below narrative copy instead of beside it.
- The hero uses a narrower headline, lower writing surface, fewer fragments, shorter 3,400px timeline, and thumb-reachable rail controls.
- The rail becomes a near-full-width snap carousel with natural touch scrolling.
- At laptop/tablet-landscape widths the paper is shifted right to protect the headline and supporting copy.

## Asset Manifest

All cinematic layers share a dusk-from-upper-right light direction, warm paper colour grade, bottom-weighted anchors, and a 16:10 stage master. CSS layers have unlimited bleed and reserve their geometry in CSS; product screenshots reserve their intrinsic `368 × 800` ratio in HTML.

| Filename or layer | Type / dimensions / alpha | Role and anchor | Depth and grade | Status |
| --- | --- | --- | --- | --- |
| CSS `world-atmosphere` | CSS, viewport bleed, composited transparency | `00-background`; full-canvas plate, centre anchor | Farthest; dusk blue/charcoal | Production-ready |
| CSS `window-light` | CSS mask/gradient, viewport bleed, transparent | `10-distant`; upper-right light, top-right anchor | Distant; warm amber | Production-ready |
| CSS `desk-plane` | CSS gradients, viewport bleed, opaque | `20-midground`; lower writing environment, top anchor | Midground; warm charcoal/brown | Production-ready |
| CSS `letter-sheet` | Semantic HTML/CSS, responsive, opaque | `30-hero`; primary letter, centre/bottom anchor | Hero; ivory paper/ink/sage | Production-ready |
| CSS `foreground-left` / `foreground-right` | CSS polygons, viewport bleed, opaque | `40/41-foreground`; paper occluders, bottom outer anchors | Nearest; muted paper | Production-ready |
| CSS fragments | Semantic decorative HTML, transparent | `60-fragments`; remembered phrases, individual centre anchors | Near; warm paper/ink | Production-ready |
| `public/images/product/moment-entry.webp` | WebP, `368 × 800`, opaque; full visible bounds | `70-interface`; person-first entry, top-centre anchor | Rail UI; source app colour | Optimised, 9.8KB |
| `public/images/product/draft-result.webp` | WebP, `368 × 800`, opaque; full visible bounds | `70-interface`; editable result, top-centre anchor | Rail UI; source app colour | Optimised, 18.2KB |
| `public/images/product/share-sheet.webp` | WebP, `368 × 800`, opaque; full visible bounds | `70-interface`; native sharing, top-centre anchor | Rail UI; source app colour | Optimised, 19.6KB |
| `public/images/product/saved-drafts.webp` | WebP, `368 × 800`, opaque; full visible bounds | `70-interface`; saved library, top-centre anchor | Rail UI; source app colour | Optimised, 8.8KB |
| CSS `focus-tint`, `scene-grain`, `scene-vignette` | CSS/SVG data texture, viewport bleed, transparent | `80-texture`; full-canvas overlays, centre anchor | Atmospheric/top texture; plum/ink | Production-ready |
| `public/app-store-badge.svg` | SVG, reserved at `178 × 53`, transparent outside badge | Real CTA, centre anchor | Control layer; original artwork | Production-ready; preloaded |
| `public/logo.png` | PNG, `256 × 256`, RGBA; inset rounded icon | Existing brand/app source; not used in scene | Existing dark/coral grade | Retained, unused by homepage scene |
| `public/favicon.png` | PNG, `32 × 32`, RGBA; full icon bounds | Browser icon | Existing brand grade | Retained |
| `public/apple-touch-icon.png` | PNG, `180 × 180`, RGBA; full icon bounds | Apple touch icon | Existing brand grade | Retained |
| `public/og-image-v5.jpg` | JPEG, `1200 × 630`, opaque; full bounds | Existing social background plate | Existing navy/coral grade | Retained for metadata |
| `public/blog/*.jpg` (7 files) | JPEG, `1200 × 630`, opaque; full bounds | Blog-specific background plates / unused homepage sources | Mixed article grades | Retained for their existing pages; excluded from scene |

The four WebP files are derived from the current iOS guide screenshots in the sibling `prosepal` repository. Their visible UI, proportions, controls, and copy were not reconstructed or altered.

## Production Asset Notes

No placeholder production assets remain. The writing environment is deliberately made from CSS, masks, grain, and semantic text rather than stock photography. The only raster product imagery is verified current iOS interface evidence.

## Checkpoints

Use `?scene=<progress>` to freeze the visual playhead. The implementation also exposes `window.__prosepalScene.setProgress(number)` for an already-open inspection session.

Required checkpoints:

- `0.00` complete hero
- `0.17` opening copy clear
- `0.27` narrative A readable
- `0.44` foreground clear
- `0.58` narrative B readable
- `0.74` writing world restored
- `0.90` product rail entered
- `1.00` stable final state

Captured evidence is retained in `output/playwright/before/` and `output/playwright/after/` for `1440 × 900`, `1280 × 720`, `1024 × 768`, `768 × 1024`, and `390 × 844`.

## Retiming and Content Editing

- Edit scene copy and product cards in `public/index.html`.
- Edit timing boundaries in the single `timeline` object near the top of `public/js/cinematic.js`.
- Keep interpolation in `calculateScene()` and CSS presentation in `public/css/cinematic.css`.
- Do not write scroll transforms directly in event handlers; events only update targets and request a frame.
- Keep `?scene=` working so visual changes remain inspectable at the same deterministic states.

## Dependencies and Preserved Behaviour

No dependencies were added. The shared header/footer markup, App Store destination, messages and guide links, support/legal routes, canonical apex host, JSON-LD, social metadata, self-hosted fonts, Vercel Analytics script, and first-generation-free claim were preserved. Blog URLs and legal rewrites are unchanged.

## Verification Results

Verified locally on 2026-07-19 with the repository server and a real Chromium browser:

| Check | Result |
| --- | --- |
| Desktop `1440 × 900` | All eight required checkpoints captured and visually inspected. |
| Laptop `1280 × 720` | Opening and final states captured; headline, rail, controls, and CTA remain visible. |
| Tablet landscape `1024 × 768` | Opening and final states captured; landscape paper offset protects copy. |
| Tablet portrait `768 × 1024` | Opening and final states captured; portrait camera and swipe rail reflow correctly. |
| Mobile `390 × 844` | Opening, both narrative beats, rail entry, and final state captured; no document overflow. |
| Down/up scroll | Stepped scroll reached `99.97%`, then reversed to `0.03%`; hero returned to opacity `1`, rail became inert again, and no CSS values were invalid. |
| Navigation marker | The real `Features` header link resolved to `#features`, scene progress `95.15%`, with the journey available. |
| Keyboard | Previous/next buttons work. Focused rail supports Left/Right, Home, and End; End moved to step 4 and ArrowLeft returned to step 3. |
| Mouse drag | Drag advanced the rail, released pointer capture, restored snap, and left no dragging state behind. |
| Touch swipe | Emulated iPhone 15 touch events advanced step 1 to step 2 (`scrollLeft 357`) with zero document overflow. |
| Reduced motion | Sticky travel collapsed from `3400px` to `2270px` of real content; all headings had opacity `1`, the rail was interactive, and document overflow remained zero. |
| 200% reflow equivalent | At `720 × 450` CSS pixels the stage changed to relative normal flow, the rail remained interactive, and document overflow remained zero. |
| No JavaScript | Scene became `2355px` of normal flow, both narrative panels remained visible, dead rail buttons were hidden, and the native horizontal rail remained scrollable. |
| Mobile menu | Menu reports `aria-expanded`, exposes only real links, and closes with Escape. |
| Images and links | No broken images; three homepage App Store links share the verified Prosepal destination. Static validation checks every local asset/route. |
| Console | Zero errors and warnings when the Vercel Analytics runtime script is fulfilled as it is in production. The plain local static server otherwise produces the expected Analytics-only 404 because that script is platform-injected. |
| Production/static build | `bun run check` passed: Biome clean; validator reports 18 HTML files and 17 sitemap URLs OK. `git diff --check` passed. |

The new active homepage payload is approximately 107KB before transfer compression: 33.4KB CSS, 15.8KB JavaScript, and 57.8KB across four late-loading WebP screenshots. Fonts and the App Store badge were already part of the site. No runtime dependency or animation library was added.

## Incomplete Items

None within the requested implementation scope. Production Vercel Analytics itself cannot execute under the local static server because Vercel injects it at runtime; its required script tag remains present and is enforced by the repository validator.
