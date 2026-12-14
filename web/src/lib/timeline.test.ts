import { expect, test } from "bun:test";
import { HOME_PANEL_WINDOWS, panelState } from "./timeline";

const sample = { inStart: 0.2, inEnd: 0.3, outStart: 0.5, outEnd: 0.6 };

test("is hidden outside its window", () => {
	expect(panelState(0.1, sample).opacity).toBe(0);
	expect(panelState(0.7, sample).opacity).toBe(0);
});

test("enters from depth and settles at the surface", () => {
	const entering = panelState(0.25, sample);
	expect(entering.opacity).toBeGreaterThan(0);
	expect(entering.opacity).toBeLessThan(1);
	expect(entering.z).toBeLessThan(0);
	expect(entering.scale).toBeLessThan(1);
	expect(panelState(0.4, sample)).toEqual({ opacity: 1, z: 0, scale: 1 });
});

test("exits past the viewer", () => {
	const exiting = panelState(0.55, sample);
	expect(exiting.opacity).toBeGreaterThan(0);
	expect(exiting.opacity).toBeLessThan(1);
	expect(exiting.z).toBeGreaterThan(0);
	expect(exiting.scale).toBeGreaterThan(1);
});

test("home windows never overlap or skip", () => {
	for (let index = 0; index < HOME_PANEL_WINDOWS.length - 1; index += 1) {
		const current = HOME_PANEL_WINDOWS[index];
		const next = HOME_PANEL_WINDOWS[index + 1];
		if (!current || !next) throw new Error("missing home panel window");
		expect(current.outEnd).toBeLessThanOrEqual(next.inStart);
	}
});

test("at most one home moment is visible at any progress", () => {
	for (let step = 0; step <= 1000; step += 1) {
		const progress = step / 1000;
		const visible = HOME_PANEL_WINDOWS.filter(
			(window) => panelState(progress, window).opacity > 0,
		);
		expect(visible.length).toBeLessThanOrEqual(1);
	}
});

test("the final moment stays visible at the end of the stage", () => {
	const last = HOME_PANEL_WINDOWS[HOME_PANEL_WINDOWS.length - 1];
	if (!last) throw new Error("missing home panel window");
	expect(panelState(1, last).opacity).toBe(1);
});
