# Arcadia portfolio

A Solid and TanStack Start site for the Arcadia portfolio, game catalog, and
engine showcase. The site has `/`, `/games`, `/releases`, and `/engines` routes
and is deployed under `https://divijganjoo.me/arcadia`. The games in
`playground/` run independently of the portfolio.

## Run and build

Use Node.js 24 LTS with the Cloudflare tooling. From the repository root:

```sh
bun install --frozen-lockfile
bun run --cwd web dev
bun run --cwd web build
```

The development server defaults to port `3000`. The production build emits
Cloudflare Worker and static asset output under `web/.cloudflare/output/`.
Run `bun run --cwd web preview` to preview the local build.

## Environment

The app does not require environment variables. CDN assets for remote game
modules are not wired up yet; add a variable here when the runtime needs one.

## Deployment

The website deploys to Cloudflare Workers as `arcadia-web`, configured in
`cloudflare.config.ts`. It is served under the `/arcadia` subpath
(`https://divijganjoo.me/arcadia`), so Vite’s `base` and the router `basepath`
are both set to that prefix. The domain is managed at Vercel, where the root
entrypoint (Lys) is hosted; `/arcadia` can be bound with a Vercel rewrite to the
Worker. The root `robots.txt` and sitemap index therefore belong to the
entrypoint site. Use Node.js 24 (`.nvmrc`); the `cf` CLI crashes on Node 26 for
deploy commands.

```sh
cd web
cf auth login      # once, or provide CLOUDFLARE_API_TOKEN
bun run deploy     # build + cf deploy --prebuilt
```

CI uses `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` instead of an
interactive login. The API token is currently a repository secret; the account
ID lives in the `production` environment. PR preview deployments are not
enabled: the CI build already verifies each pull request, and previews would add
per-PR Worker versions and cleanup for little benefit.

To roll back a deploy, list previous deployments with
`cf workers deployments list --worker arcadia-web` and recreate the desired one
with `cf workers deployments create`.

See the [development guide](../docs/DEVELOPMENT.md) for the standalone games.

## Rendering notes

The home stage is driven by native scrolling: a rAF-throttled listener maps the
stage's scroll span to one progress value, and a pure timeline module places each
moment in z. There is no scroll hijacking, so keyboard, touch and the scrollbar
keep working. CSS scroll-driven animations are Baseline, but the per-moment
windows and depth transforms stay clearer (and unit-tested) in JS.
