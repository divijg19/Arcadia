# Collision layers and bitmasks

For solid collision response, [`movement_system`](../../packages/arcadia-rs/src/systems.rs)
checks whether the moving collider's `mask` includes the solid collider's `layer`.
An overlap can cause pushout only when this test succeeds:

```rust
if (moving_entity.mask & solid_entity.layer) != 0 {
    // Check overlap and resolve movement.
}
```

## Example layout

| Layer bit | Example use                          |
| --------- | ------------------------------------ |
| `1`       | Players                              |
| `2`       | Walls and floors                     |
| `4`       | Projectiles                          |
| `8`       | Sensors such as pickups              |
| `16`      | Custom geometry such as a magic door |

- A player with `mask = 2` collides with standard walls on layer `2`.
- A player with `mask = 0` passes through solid geometry.
- A player with `mask = 2 | 16` collides with standard walls and magic doors.
- A coin with `is_sensor = true` is excluded from solid geometry and does not
  cause pushout.
