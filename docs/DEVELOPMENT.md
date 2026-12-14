# Development

Install [Bun](https://bun.sh/), [Rust](https://rustup.rs/), and
[wasm-pack](https://drager.github.io/wasm-pack/installer/). Run the following
commands from the repository root. Start with
`bun install --frozen-lockfile` to install all workspace dependencies.

## Play a game locally

| Game                                              | Command               | Starter template                               |
| ------------------------------------------------- | --------------------- | ---------------------------------------------- |
| [Astra-Naught](../playground/astra-naught/)       | `bun run spinfall`    | [Spinfall Arena](../templates/spinfall-arena/) |
| [Verdant Descent](../playground/verdant-descent/) | `bun run downleaf`    | [Downleaf](../templates/downleaf/)             |
| [Babylon Estate](../playground/babylon-estate/)   | `bun run cipher-room` | [Cipher Room](../templates/cipher-room/)       |

Each command builds the WASM runtime and starts the game's Vite server. Open the
URL printed by Vite. To run a template, build WASM once and start Vite in the
template workspace:

```sh
wasm-pack build packages/arcadia-rs --target web -- --locked
bun run --cwd templates/spinfall-arena dev
```

## Run the portfolio

```sh
bun run --cwd web dev
```

See the [web README](../web/README.md) for configuration and build details. To
play the games locally, use the standalone servers above.

## CI and deployment

GitHub Actions runs from `.github/workflows/`:

- `ci.yml` runs on pull requests and pushes to `main`/`update`, with path filters
  and per-branch concurrency so duplicate runs are cancelled.
- `deploy.yml` deploys the website to Cloudflare on pushes to `main` that touch
  the website, games, engine, or tooling.
- `release.yml` runs on `v*` tags and publishes the GitHub Release assets.

The website deploys as the Cloudflare Worker `arcadia-web`.
`CLOUDFLARE_API_TOKEN` is a repository secret and `CLOUDFLARE_ACCOUNT_ID` is set
in the `production` environment. See the
[web README](../web/README.md#deployment) for the manual deploy command.
Playground games are not deployed yet.

## Verify changes

```sh
wasm-pack build packages/arcadia-rs --target web -- --locked
bun run type-check
cargo test --locked --manifest-path packages/arcadia-rs/Cargo.toml
bun run --cwd web build
```

Build WASM before checking TypeScript so the generated bindings exist. The root
`type-check` script checks every workspace, and `bun run qa` runs type checks,
linting, formatting, and tests together. `bun run check:games` verifies that each
playground game still matches its starter template.
