# Engine architecture

Arcadia is designed for small 2D browser games with short, replayable loops.
Game code turns browser input into commands, Rust advances the simulation, and
TypeScript uses the resulting state to render the next frame.

## Rust simulation

[`arcadia-rs`](../packages/arcadia-rs/) uses `hecs` for entity and component
storage. The engine implements movement, collisions, sensors, and other
simulation systems. Seeded randomness makes simulation runs reproducible when
the initial state and inputs match. `wasm-bindgen` exposes the runtime to the
browser; `wasm-pack` generates the JavaScript bindings and `.wasm` binary in
`packages/arcadia-rs/pkg/`.

## Browser runtime

[`arcadia-ts`](../packages/arcadia-ts/) owns the browser game loop, input,
audio, and PixiJS rendering. The engine bridges these systems to the Rust
runtime. The games and templates supply the rules, UI, and assets for each
title.

## Examples

- [Headless simulation](../packages/arcadia-rs/examples/headless_server.rs): a
  native 60 Hz server loop using the public Rust API. Run it with
  `cargo run --example headless_server -p arcadia-rs`.
- [Contact handling](../packages/arcadia-rs/examples/game_logic.rs): reading the
  contact buffer and reacting on the host side.
- [Procedural arena](../packages/arcadia-rs/examples/procgen.rs): seeded arena
  generation with `Rng` and `ArcadiaCore::spawn`.
- [Collision layers and bitmasks](examples/02_ADVANCED_BITMASKS.md)

All Rust examples are checked by CI with `cargo build --examples`.
