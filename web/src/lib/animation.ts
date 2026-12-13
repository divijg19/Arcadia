export interface AnimationLoop {
	start: () => void;
	stop: () => void;
	dispose: () => void;
}

/**
 * Shared requestAnimationFrame loop with delta timing, reduced-motion support,
 * and pausing when the target is offscreen or the tab is hidden.
 *
 * Return `false` from `onFrame` to stop the loop until `start()` is called again.
 */
export function createAnimationLoop(
	target: Element,
	onFrame: (elapsedMs: number) => unknown,
): AnimationLoop {
	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
	let rafId = 0;
	let lastTime = 0;
	let running = false;
	let onScreen = true;

	const canRun = () => onScreen && !document.hidden && !reducedMotion.matches;

	const frame = (now: number) => {
		if (!running) return;
		const elapsed = lastTime === 0 ? 16.667 : Math.min(50, now - lastTime);
		lastTime = now;
		if (onFrame(elapsed) === false) {
			running = false;
			rafId = 0;
			return;
		}
		rafId = requestAnimationFrame(frame);
	};

	const start = () => {
		if (running || !canRun()) return;
		running = true;
		lastTime = 0;
		rafId = requestAnimationFrame(frame);
	};

	const stop = () => {
		running = false;
		if (rafId) cancelAnimationFrame(rafId);
		rafId = 0;
	};

	const observer =
		typeof IntersectionObserver === "undefined"
			? null
			: new IntersectionObserver(([entry]) => {
					onScreen = entry?.isIntersecting ?? true;
					if (onScreen) start();
					else stop();
				});
	observer?.observe(target);

	const onVisibilityChange = () => {
		if (document.hidden) stop();
		else start();
	};
	const onMotionChange = () => {
		if (reducedMotion.matches) stop();
		else start();
	};

	document.addEventListener("visibilitychange", onVisibilityChange);
	reducedMotion.addEventListener("change", onMotionChange);
	start();

	return {
		start,
		stop,
		dispose() {
			stop();
			observer?.disconnect();
			document.removeEventListener("visibilitychange", onVisibilityChange);
			reducedMotion.removeEventListener("change", onMotionChange);
		},
	};
}

export interface CanvasFrame {
	context: CanvasRenderingContext2D;
	width: number;
	height: number;
	elapsedMs: number;
}

/** Animation loop for a 2D canvas, handling DPR scaling and resizing. */
export function createCanvasAnimation(
	canvas: HTMLCanvasElement,
	draw: (frame: CanvasFrame) => void,
): AnimationLoop {
	const context = canvas.getContext("2d");
	if (!context) {
		return { start() {}, stop() {}, dispose() {} };
	}

	let width = 1;
	let height = 1;

	const render = (elapsedMs: number) =>
		draw({ context, width, height, elapsedMs });

	const resize = () => {
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		width = Math.max(1, canvas.clientWidth);
		height = Math.max(1, canvas.clientHeight);
		canvas.width = Math.round(width * dpr);
		canvas.height = Math.round(height * dpr);
		context.setTransform(dpr, 0, 0, dpr, 0, 0);
		render(16.667);
	};

	resize();
	const loop = createAnimationLoop(canvas, (elapsedMs) => render(elapsedMs));
	const resizeObserver =
		typeof ResizeObserver === "undefined"
			? null
			: new ResizeObserver(() => resize());
	if (resizeObserver) resizeObserver.observe(canvas);
	else window.addEventListener("resize", resize);

	return {
		...loop,
		dispose() {
			resizeObserver?.disconnect();
			window.removeEventListener("resize", resize);
			loop.dispose();
		},
	};
}
