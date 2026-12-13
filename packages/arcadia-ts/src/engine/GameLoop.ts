export const FIXED_STEP_MS = 1000 / 60;
const MAX_STEPS_PER_FRAME = 5;

export class GameLoop {
	private onFrame: (dt_ms: number) => void;
	private lastTime: number | null = null;
	private accumulator = 0;
	private rafId: number | null = null;

	constructor(onFrame: (dt_ms: number) => void) {
		this.onFrame = onFrame;
	}

	/** Advance the simulation by fixed steps, discarding excess time on long stalls. */
	advance(elapsedMs: number) {
		this.accumulator = Math.min(
			this.accumulator + Math.max(0, elapsedMs),
			FIXED_STEP_MS * MAX_STEPS_PER_FRAME,
		);

		while (this.accumulator >= FIXED_STEP_MS - 1e-9) {
			try {
				this.onFrame(FIXED_STEP_MS);
			} catch (e) {
				console.error("GameLoop onFrame error", e);
			}
			this.accumulator -= FIXED_STEP_MS;
		}
	}

	start() {
		if (this.rafId !== null) return;
		this.lastTime = null;
		this.accumulator = 0;

		const loop = (time: number) => {
			if (this.lastTime !== null) {
				this.advance(time - this.lastTime);
			}
			this.lastTime = time;
			this.rafId = requestAnimationFrame(loop);
		};
		this.rafId = requestAnimationFrame(loop);
	}

	stop() {
		if (this.rafId !== null) {
			cancelAnimationFrame(this.rafId);
			this.rafId = null;
		}
	}
}
