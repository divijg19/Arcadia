# `Arcadia`

A game development portfolio and technical showcase with a built-in
playground for small browser games, from arena survival to platformers and puzzles.
The deployed website is the intended way to explore the work and play the games
in your browser, with no local setup.

## The Arcadia engine

The Arcadia engine is the open-source 2D runtime behind the playground. Rust
runs deterministic simulation in WebAssembly, TypeScript handles browser input,
and PixiJS renders each frame. You can build the engine from source and embed it
in your own browser games independently of the portfolio site.

## Repository

| Path                                           | Contents                                |
| ---------------------------------------------- | --------------------------------------- |
| [`web/`](web/)                                 | Portfolio site and game catalog         |
| [`playground/`](playground/)                   | Standalone browser games                |
| [`templates/`](templates/)                     | Starter games for building with Arcadia |
| [`packages/arcadia-rs/`](packages/arcadia-rs/) | Rust simulation and WASM interface      |
| [`packages/arcadia-ts/`](packages/arcadia-ts/) | Browser runtime                         |

## Documentation

- [Local development for contributors](docs/DEVELOPMENT.md)
- [Engine architecture and examples](docs/ARCHITECTURE.md)
- [Versioning and releases](docs/RELEASES.md)

Arcadia is licensed under the [MIT License](LICENSE).
