//! Reference for the host-side contact loop: spawn entities, step the world,
//! and react to contacts returned by the simulation.

use arcadia_rs::ArcadiaCore;

fn main() {
    let mut core = ArcadiaCore::new();

    let player = core.spawn(400.0, 300.0, 0.0, 0.0, 32.0, 32.0, false, 1, 2, 0.0, 0, 0.0);
    // An obstacle on layer 2, which the player's mask (2) includes.
    core.spawn(412.0, 300.0, 0.0, 0.0, 16.0, 16.0, false, 2, 0, 1.0, 1, 0.0);

    core.set_velocity(player as f32, 5.0, 0.0);
    core.update(1000.0 / 60.0);

    // Contacts are (entity_a, tag_a, entity_b, tag_b) quadruples of floats.
    let pointer = core.get_contact_buffer_ptr();
    let length = core.get_contact_buffer_len();
    if length > 0 {
        let contacts = unsafe { std::slice::from_raw_parts(pointer, length) };
        println!("{length} contact floats: {contacts:?}");
        // The host decides what a contact means: award score, despawn a
        // bullet, play a sound, or queue the ids for `apply_despawns`.
    }
}
