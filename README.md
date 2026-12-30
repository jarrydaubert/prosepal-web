# prosepal-web

Static marketing site for [Prosepal](https://prosepal.app), the iOS greeting-card message writer.

## Site Shape

- `public/index.html` - app marketing homepage
- `public/messages/index.html` - SEO-friendly card message examples hub
- `public/blog/` - seven high-intent card writing guides
- `public/privacy.html`, `public/terms.html`, `public/support.html` - app/legal support pages
- `public/.well-known/` - mobile app association files
- `scripts/validate-site.js` - lightweight static route and asset validator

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

## Cinematic homepage

The homepage is a scroll-driven cinematic scene (`public/css/cinema.css` +
`public/js/cinema.js`). It progressively enhances a complete normal-flow
document, so no-JS, reduced-motion, and crawlers get the same content in
ordinary flow. Retime the scene via the `SEGMENTS` object in `cinema.js`;
all visual mappings live in `cinema.css` behind `html.cine-active`.
QA hook: append `?cine=0.58` (any 0–1 value) to jump deterministically to a
timeline position. Design notes, timeline map, and the asset manifest are
in `docs/cinematic-homepage.md`.
