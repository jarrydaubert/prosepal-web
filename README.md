# prosepal-web

[ProsePal Web](https://prosepal.app/) is the standalone marketing, discovery and
customer support site for ProsePal, an iPhone app for thoughtful personal
communication. The site helps people find words for a meaningful moment,
understand how the app can help and get support when they need it.

Greeting cards are an important way to discover ProsePal. The wider writing
job includes expressing a thought someone already has in their own voice.
See the [product contract](https://github.com/jarrydaubert/prosepal/blob/main/docs/PRODUCT.md)
for the scope of the app.

## Site

Vercel serves the committed `public/` directory as static HTML, CSS and JavaScript.
The [homepage](https://prosepal.app/) introduces the app. [Message examples](https://prosepal.app/messages/)
and [guides](https://prosepal.app/blog/) help readers write. Customers can find
[support](https://prosepal.app/support), [privacy information](https://prosepal.app/privacy)
and [terms](https://prosepal.app/terms) here. `public/.well-known/` serves the
Apple app association file.

See [contributor guidance](AGENTS.md) for publishing and review,
[GitHub issues](https://github.com/jarrydaubert/prosepal-web/issues) for actionable
Web work and the [security policy](SECURITY.md) for private reporting.

## Homepage experiments

Two alternative cinematic prototypes are preserved with their own design and
verification notes. Both remain open for exploration.

- [Claude prototype](https://github.com/jarrydaubert/prosepal-web/tree/claude/cinematic-prosepal-homepage) · [Handoff](https://github.com/jarrydaubert/prosepal-web/blob/claude/cinematic-prosepal-homepage/docs/cinematic-homepage.md)
- [Codex prototype](https://github.com/jarrydaubert/prosepal-web/tree/codex/cinematic-prosepal-homepage) · [Handoff](https://github.com/jarrydaubert/prosepal-web/blob/codex/cinematic-prosepal-homepage/docs/CINEMATIC-HOMEPAGE.md)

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

This runs Biome and the static route and asset checks in `scripts/validate-site.js`.
