# prosepal-web

Static marketing site for [Prosepal](https://prosepal.app), the iOS greeting-card message writer.

## Site Shape

- `public/index.html` - app marketing homepage
- `public/messages/index.html` - SEO-friendly card message examples hub
- `public/blog/` - eleven high-intent card writing guides
- `public/privacy.html`, `public/terms.html`, `public/support.html` - app/legal support pages
- `public/.well-known/` - mobile app association files
- `scripts/validate-site.js` - lightweight static route and asset validator
- `BACKLOG.md` - working list of SEO/AEO and homepage design improvements
- `GUIDE-COVERAGE.md` - canonical guide coverage map

The site intentionally stays static. There is no framework, no generated page pipeline, and no browser test dependency.

## Local Development

```bash
bun install
bun run dev
```

Local server: `http://localhost:3000`

## Checks

```bash
bun run check
```

This runs Biome plus the static site validator. Vercel serves the committed `public/` directory.

## Cinematic Homepage Verification

The homepage uses a local, deterministic scroll timeline with no animation dependency. Run the site, then add `?scene=` to inspect a fixed timeline state without scrolling:

```text
http://localhost:3000/?scene=0
http://localhost:3000/?scene=0.27
http://localhost:3000/?scene=0.58
http://localhost:3000/?scene=0.90
http://localhost:3000/?scene=1
```

The full scene and asset map is in [`docs/CINEMATIC-HOMEPAGE.md`](docs/CINEMATIC-HOMEPAGE.md). Before handing off homepage changes, verify the fixed checkpoints at the documented viewports, keyboard-operate the final rail, and test with `prefers-reduced-motion: reduce` before running `bun run check`.
