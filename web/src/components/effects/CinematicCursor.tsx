import { onCleanup, onMount } from "solid-js";
import { createAnimationLoop } from "~/lib/animation";

export default function CinematicCursor() {
	let dotRef: HTMLDivElement | undefined;

	onMount(() => {
		if (!window.matchMedia("(pointer: fine)").matches) return;
		if (!dotRef) return;

		const cursor = dotRef;
		const halfSize = 3;
		const epsilon = 0.01;
		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		let currentX = window.innerWidth * 0.5;
		let currentY = window.innerHeight * 0.5;
		let targetX = currentX;
		let targetY = currentY;
		let pressScale = 1;
		let pressTarget = 1;

		const setPosition = (x: number, y: number) => {
			cursor.style.transform = `translate3d(${x - halfSize}px, ${y - halfSize}px, 0) scale(${pressScale.toFixed(3)})`;
		};

		const loop = createAnimationLoop(cursor, (elapsedMs) => {
			const deltaX = targetX - currentX;
			const deltaY = targetY - currentY;
			const distance = Math.hypot(deltaX, deltaY);
			const spring = distance > 120 ? 0.46 : 0.32;
			const blend = 1 - (1 - spring) ** (elapsedMs / 16.667);

			currentX += deltaX * blend;
			currentY += deltaY * blend;
			pressScale += (pressTarget - pressScale) * blend;
			setPosition(currentX, currentY);

			if (
				Math.abs(targetX - currentX) < epsilon &&
				Math.abs(targetY - currentY) < epsilon &&
				Math.abs(pressTarget - pressScale) < epsilon
			) {
				currentX = targetX;
				currentY = targetY;
				pressScale = pressTarget;
				setPosition(currentX, currentY);
				return false;
			}
		});

		const setNativeCursorHidden = (hidden: boolean) => {
			document.body.classList.toggle("has-custom-cursor", hidden);
		};

		const handlePointerMove = (event: PointerEvent) => {
			const samples = event.getCoalescedEvents?.() ?? [];
			const sample = samples[samples.length - 1] ?? event;
			targetX = sample.clientX;
			targetY = sample.clientY;
			if (reducedMotion.matches) return;
			setNativeCursorHidden(true);
			cursor.style.opacity = "1";
			loop.start();
		};

		const handlePointerDown = () => {
			if (reducedMotion.matches) return;
			pressTarget = 0.78;
			loop.start();
		};

		const handlePointerUp = () => {
			pressTarget = 1;
			loop.start();
		};

		const handlePointerLeave = () => {
			pressTarget = 1;
			cursor.style.opacity = "0";
			loop.stop();
		};

		const handleMotionChange = () => {
			if (reducedMotion.matches) {
				setNativeCursorHidden(false);
				cursor.style.opacity = "0";
				loop.stop();
			}
		};

		setPosition(currentX, currentY);
		cursor.style.opacity = "0";
		window.addEventListener("pointermove", handlePointerMove as EventListener, {
			passive: true,
		});
		window.addEventListener("pointerdown", handlePointerDown, {
			passive: true,
		});
		window.addEventListener("pointerup", handlePointerUp, { passive: true });
		window.addEventListener("pointercancel", handlePointerUp, {
			passive: true,
		});
		window.addEventListener("mouseleave", handlePointerLeave);
		window.addEventListener("blur", handlePointerLeave);
		reducedMotion.addEventListener("change", handleMotionChange);

		onCleanup(() => {
			setNativeCursorHidden(false);
			loop.dispose();
			window.removeEventListener(
				"pointermove",
				handlePointerMove as EventListener,
			);
			window.removeEventListener("pointerdown", handlePointerDown);
			window.removeEventListener("pointerup", handlePointerUp);
			window.removeEventListener("pointercancel", handlePointerUp);
			window.removeEventListener("mouseleave", handlePointerLeave);
			window.removeEventListener("blur", handlePointerLeave);
			reducedMotion.removeEventListener("change", handleMotionChange);
		});
	});

	return <div ref={dotRef} class="atelier-cursor" aria-hidden="true" />;
}
