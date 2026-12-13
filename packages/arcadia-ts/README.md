# arcadia-ts

The TypeScript browser runtime for Arcadia. It connects the Rust WASM
simulation to browser input, audio, and PixiJS rendering.

The playground games import this package through the Bun workspace. Start with
[Astra-Naught](../../playground/astra-naught/) for a working example. See the
[development guide](../../docs/DEVELOPMENT.md) for building the WASM bindings
and running the games.

## Packaging

`bun run build` emits ESM and declarations into `dist/`, and `prepack` rebuilds
them before `bun pm pack` or a publish. The package stays `"private": true`
while the API is pre-1.0 and versioned with the monorepo; publishing to npm
requires removing that flag and following [the release process](../../docs/RELEASES.md).
