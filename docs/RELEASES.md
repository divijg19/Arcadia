# Versioning and releases

Arcadia uses one release version for the portfolio and both engine packages:
`arcadia-rs` and `arcadia-ts`. Versioning restarted at `0.1.0`; the current
release is `0.1.1`. The web app, games, and templates share the release without
maintaining separate versions.

Use `update` for integration and `main` for releases. Individual changes on
`update` do not need a version bump.

| Change                                                   | Bump before 1.0 |
| -------------------------------------------------------- | --------------- |
| New game, substantial feature, or breaking engine change | Minor           |
| Fix, polish, or maintenance-only release                 | Patch           |

Reserve `1.0.0` for a stable public interface.

For a release, update both engine manifests and their entries in
`packages/arcadia-rs/Cargo.lock` and `bun.lock` together. Run the
[verification checks](DEVELOPMENT.md#verify-changes), integrate the verified
changes into `main`, and tag the approved release commit as `vX.Y.Z`.

## Release pipeline

Pushing a `v*` tag on `main` runs `.github/workflows/release.yml`:

1. `scripts/check-versions.ts` verifies the tag matches both engine manifests.
2. CI runs in full through the reusable `ci.yml`.
3. The WASM package is built, optimized with the pinned Binaryen release, and
   `arcadia-ts` is packed.
4. Both archives are uploaded as assets on the GitHub Release.
5. The tagged web build is deployed to Cloudflare.
6. The GitHub Release is created with generated notes.

Packages are GitHub Release assets only. They are not published to npm or
crates.io yet.
