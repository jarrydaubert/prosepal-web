# AGENTS.md

## Product and evidence

Follow the [site purpose](README.md) and [ProsePal product contract](https://github.com/jarrydaubert/prosepal/blob/main/docs/PRODUCT.md).
Help readers find words that fit the relationship and sound like them. Keep the
website focused on marketing, discovery and support. Keep the site static and
simple. A framework or generated content pipeline needs a demonstrated product need.

Verify public claims against the shipped app, live services and current store
listing. Use source and tests in the sibling `prosepal` repo for implementation
details and production evidence for what customers actually receive. Substantiate
performance, search demand and comparison claims.

Use [JGF-189](https://linear.app/jgf-projects/issue/JGF-189) for shared public
policy, support and commercial commitments. Reconcile discrepancies there with
the release owner before changing promises. Protect existing customers' purchases
and access. Verify future native claims against the approved release and actual
service configuration before publication.

## Publishing

- Keep both domains on Vercel project `prosepal-web`. Production and iOS associated domains use `https://prosepal.app`. Keep the permanent 308 redirect from `www` to the apex and use apex URLs throughout.
- Every page must load Vercel Web Analytics at `/_vercel/insights/script.js`. Vercel supplies the script at runtime.
- Keep legal and support URLs extensionless through `vercel.json` rewrites. Preserve indexed `/blog/*.html` URLs and permanent redirects from both extensionless variants, with and without a trailing slash.
- Before adding or importing a guide, check `public/sitemap.xml`, `public/blog/index.html` and the live site for overlapping search intent. A short `/messages/` example can complement a full guide. Verify demand and the reader's need before expanding coverage.
- Keep one canonical guide per topic. Fold useful overlapping drafts into the existing guide. Publish new guides first-party as `/blog/*.html`. Require explicit renewed approval for third-party hosting, DNS routing, path proxies or publishing under `/guides/`. Tools such as PloyAI may inform ideas.
- When adding or removing a guide route, update the blog index, `public/sitemap.xml`, `public/llms.txt`, `vercel.json` redirects and `scripts/validate-site.js` together. For other page removals, update the sitemap, `llms.txt` and redirects. Verify published coverage in the repository and on the apex site.

## Delivery

Use [GitHub issues](https://github.com/jarrydaubert/prosepal-web/issues) for
actionable Web-only work and Linear for shared product and release decisions.
Link the owning issue from the PR when applicable. Keep delivery state in its
owning tracker.

Marketing, SEO, design and content ideas are optional. Explore them when a
reader need or a decision warrants it. [Marketing Skills](https://github.com/coreyhaines31/marketingskills)
is an optional specialist reference for tasks such as copy editing and SEO
audits. Evaluate suggestions against ProsePal's evidence and approved scope.

1. Establish the evidence, bounded outcome and observable acceptance criteria. Get an independent challenge in a separate review context, resolve material objections and obtain explicit maintainer scope approval before editing. Approval may be recorded in the authorising discussion.
2. Fetch and branch from current `origin/main`. Preserve other work and keep one coherent change per PR. Revisit scope approval for material changes.
3. Run `git diff --check` and `bun run check`. Verify the agreed outcome and include screenshots or notes for visible changes. Get independent review of the final diff and resolve material findings.
4. Report the PR URL, head, merge state, hosted checks, unresolved threads and verification limits. Stop for explicit maintainer merge approval. After an approved merge, verify the merged revision and reconcile the owning issue where applicable. Deployment and production configuration changes require separate approval.
