import { expect, test } from "bun:test";
import { FIXED_STEP_MS, GameLoop } from "./GameLoop";

function stepCount(elapsedMs: number) {
	const steps: number[] = [];
	const loop = new GameLoop((dt) => steps.push(dt));
	loop.advance(elapsedMs);
	return steps;
}

test("advances in fixed steps regardless of elapsed time", () => {
	expect(stepCount(FIXED_STEP_MS)).toEqual([FIXED_STEP_MS]);
	expect(stepCount(FIXED_STEP_MS * 3)).toEqual([
		FIXED_STEP_MS,
		FIXED_STEP_MS,
		FIXED_STEP_MS,
	]);
});

test("keeps a remainder for the next frame", () => {
	const steps: number[] = [];
	const loop = new GameLoop((dt) => steps.push(dt));
	loop.advance(FIXED_STEP_MS * 1.5);
	expect(steps).toHaveLength(1);
	loop.advance(FIXED_STEP_MS * 0.5);
	expect(steps).toHaveLength(2);
});

test("caps catch-up steps after a long stall", () => {
	expect(stepCount(10_000)).toHaveLength(5);
});
