export interface PanelWindow {
	inStart: number;
	inEnd: number;
	outStart: number;
	outEnd: number;
}

export interface PanelState {
	opacity: number;
	z: number;
	scale: number;
}

/** Timing for the home stage: intro, three whitepaper sections, runtime stack. */
export const HOME_PANEL_WINDOWS: readonly PanelWindow[] = [
	{ inStart: 0.14, inEnd: 0.22, outStart: 0.27, outEnd: 0.34 },
	{ inStart: 0.34, inEnd: 0.42, outStart: 0.48, outEnd: 0.54 },
	{ inStart: 0.54, inEnd: 0.61, outStart: 0.65, outEnd: 0.71 },
	{ inStart: 0.71, inEnd: 0.78, outStart: 0.81, outEnd: 0.87 },
	{ inStart: 0.87, inEnd: 0.94, outStart: 0.96, outEnd: 1 },
];

export const HOME_APERTURE = {
	frameEnd: 0.1,
	zoomStart: 0.06,
	zoomEnd: 0.4,
	plaqueFadeEnd: 0.1,
} as const;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const easeOut = (value: number) => 1 - (1 - value) ** 3;

/**
 * Depth of a content moment: it enters from behind the screen, settles at the
 * surface, then passes the viewer as it fades out.
 */
export function panelState(progress: number, window: PanelWindow): PanelState {
	if (progress <= window.inStart || progress >= window.outEnd) {
		return { opacity: 0, z: -700, scale: 0.78 };
	}

	if (progress < window.inEnd) {
		const t = easeOut(
			clamp01((progress - window.inStart) / (window.inEnd - window.inStart)),
		);
		return { opacity: t, z: -700 + 700 * t, scale: 0.78 + 0.22 * t };
	}

	if (progress <= window.outStart) {
		return { opacity: 1, z: 0, scale: 1 };
	}

	const t = clamp01(
		(progress - window.outStart) / (window.outEnd - window.outStart),
	);
	return { opacity: 1 - t, z: 420 * t, scale: 1 + 0.22 * t };
}
