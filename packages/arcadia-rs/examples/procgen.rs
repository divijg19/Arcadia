//! Reference for procedural arena generation with the public API.

use arcadia_rs::{ArcadiaCore, rng::Rng};

fn main() {
    let mut core = ArcadiaCore::new();
    let mut rng = Rng::new(0xA12C_AD1A);
    let width = 2000.0;
    let height = 2000.0;

    // Border walls on layer 2.
    for (x, y, w, h) in [
        (0.0, 0.0, width, 32.0),
        (0.0, height - 32.0, width, 32.0),
        (0.0, 0.0, 32.0, height),
        (width - 32.0, 0.0, 32.0, height),
    ] {
        core.spawn(x, y, 0.0, 0.0, w, h, false, 2, 0, 0.0, 3, 0.0);
    }

    let mut obstacles = 0;
    for _ in 0..50 {
        let x = 64.0 + rng.next_f32() * (width - 128.0);
        let y = 64.0 + rng.next_f32() * (height - 128.0);
        core.spawn(x, y, 0.0, 0.0, 32.0, 32.0, false, 2, 0, 0.0, 1, 0.0);
        obstacles += 1;
    }

    println!("Generated {obstacles} obstacles in a {width}x{height} arena.");
}
