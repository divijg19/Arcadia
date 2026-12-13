import { createMemo, createSignal, For, onCleanup, onMount } from "solid-js";
import { createCanvasAnimation } from "~/lib/animation";
import { cn } from "~/lib/utils";

const engines = [
	{
		id: "arcadia",
		name: "Arcadia",
		stack: "TypeScript + Rust",
		tag: "Browser game engine",
		copy: "A small 2D engine for arcade-scale browser games, pairing deterministic Rust simulation with a TypeScript and PixiJS runtime.",
		action: "SOURCE",
		href: "https://github.com/divijg19/Arcadia",
		accent: [217, 92, 20] as const,
		seed: 0.8,
		notes: [
			"scope // arcade",
			"bridge surface // narrow",
			"simulation // deterministic",
		],
	},
	{
		id: "arcadia-rs",
		name: "Arcadia Rust",
		stack: "Rust + WebAssembly",
		tag: "Simulation core",
		copy: "The ECS simulation compiled to WebAssembly: fixed-step physics, collision layers, seeded randomness, and binary world snapshots.",
		action: "SOURCE",
		href: "https://github.com/divijg19/Arcadia/tree/main/packages/arcadia-rs",
		accent: [74, 107, 140] as const,
		seed: 1.1,
		notes: [
			"ecs // hecs",
			"snapshots // postcard",
			"memory // zero-copy views",
		],
	},
	{
		id: "arcadia-ts",
		name: "Arcadia TS",
		stack: "TypeScript + PixiJS",
		tag: "Browser runtime",
		copy: "The browser side of the engine: the game loop, input, audio, and a PixiJS renderer that draws the simulation buffer.",
		action: "SOURCE",
		href: "https://github.com/divijg19/Arcadia/tree/main/packages/arcadia-ts",
		accent: [224, 229, 236] as const,
		seed: 1.45,
		notes: [
			"loop // fixed step",
			"renderer // pixi",
			"input // keyboard / pointer",
		],
	},
] as const;

function buildEngineLabel(
	seed: number,
	cursorX: number,
	cursorY: number,
	time: number,
) {
	const wave =
		Math.sin(time * 0.0012 * seed) * 0.5 + Math.cos(time * 0.0009 * seed) * 0.5;
	const x = cursorX * 0.06 * wave;
	const y = cursorY * 0.06 * wave;
	return { x, y };
}

export default function EnginesEditorial() {
	const [activeId, setActiveId] = createSignal<string | null>("arcadia");
	let canvasRef: HTMLCanvasElement | undefined;

	onMount(() => {
		if (!canvasRef) return;
		let cursorX = window.innerWidth * 0.5;
		let cursorY = window.innerHeight * 0.4;
		let targetX = cursorX;
		let targetY = cursorY;

		const handleMove = (event: MouseEvent) => {
			targetX = event.clientX;
			targetY = event.clientY;
		};

		const animation = createCanvasAnimation(
			canvasRef,
			({ context, width, height, elapsedMs }) => {
				const blend = 1 - (1 - 0.18) ** (elapsedMs / 16.667);
				cursorX += (targetX - cursorX) * blend;
				cursorY += (targetY - cursorY) * blend;
				const active =
					engines.find((entry) => entry.id === activeId()) ?? engines[0];
				const [r, g, b] = active.accent;

				context.clearRect(0, 0, width, height);
				const wash = context.createRadialGradient(
					cursorX,
					cursorY,
					30,
					cursorX,
					cursorY,
					Math.max(width, height) * 0.72,
				);
				wash.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.22)`);
				wash.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.1)`);
				wash.addColorStop(1, "rgba(0, 0, 0, 0.96)");
				context.fillStyle = wash;
				context.fillRect(0, 0, width, height);

				context.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.18)`;
				context.lineWidth = 1;
				for (let x = -100; x < width + 100; x += 62) {
					const offset = buildEngineLabel(
						active.seed,
						cursorX,
						cursorY,
						x + height,
					).x;
					context.beginPath();
					context.moveTo(x + offset, 0);
					context.lineTo(x - offset, height);
					context.stroke();
				}

				context.globalCompositeOperation = "screen";
				for (let row = 0; row < 16; row += 1) {
					for (let col = 0; col < 20; col += 1) {
						const px = (width / 20) * col + (row % 2) * 16;
						const py = (height / 16) * row;
						const dx = cursorX - px;
						const dy = cursorY - py;
						const distance = Math.sqrt(dx * dx + dy * dy) + 1;
						const push = Math.max(0, 1 - distance / 320);
						const size = 0.8 + push * 3.2;
						context.fillStyle = `rgba(242, 240, 233, ${0.04 + push * 0.22})`;
						context.beginPath();
						context.arc(
							px + dx * 0.015 * push,
							py + dy * 0.015 * push,
							size,
							0,
							Math.PI * 2,
						);
						context.fill();
					}
				}
				context.globalCompositeOperation = "source-over";
			},
		);

		window.addEventListener("mousemove", handleMove, { passive: true });
		onCleanup(() => {
			window.removeEventListener("mousemove", handleMove);
			animation.dispose();
		});
	});
	const activeEngine = createMemo(
		() => engines.find((entry) => entry.id === activeId()) ?? engines[0],
	);

	return (
		<main class="atelier-page engines-ground-page">
			<section class="engines-ground-shell">
				<header class="engines-ground-head">
					<p class="type-math">cursor-aware proving ground</p>
					<div class="head-title-row">
						<h1 class="type-soul">
							<span style="display: block; white-space: nowrap; font-family: inherit;">
								Engines As
							</span>
							<span style="display: block; white-space: nowrap; font-family: inherit;">
								Living Surfaces
							</span>
						</h1>
						<p class="engines-ground-intro">
							Hover an engine to shift the background canvas. The cursor repels
							the field, lighting the architecture in motion.
						</p>
					</div>
				</header>

				<div class="engines-ground-grid">
					<ul class="engines-list">
						<For each={engines}>
							{(engine) => {
								const isActive = createMemo(() => activeId() === engine.id);
								return (
									<li
										class={cn("engines-row", isActive() && "is-active")}
										onMouseLeave={(event) => {
											if (!event.currentTarget.contains(document.activeElement))
												setActiveId(null);
										}}
										onFocusOut={(event) => {
											const next = event.relatedTarget as Node | null;
											if (!next || !event.currentTarget.contains(next))
												setActiveId(null);
										}}
									>
										<div class="engines-row-button">
											<button
												type="button"
												class="engines-name-button"
												aria-expanded={isActive()}
												aria-controls={`engine-panel-${engine.id}`}
												onMouseEnter={() => setActiveId(engine.id)}
												onFocus={() => setActiveId(engine.id)}
											>
												<span class="engines-name">{engine.name}</span>
												<span class="engines-stack">{engine.stack}</span>
											</button>
											<div
												id={`engine-panel-${engine.id}`}
												class="engines-reveal"
												aria-hidden={!isActive()}
												inert={!isActive()}
											>
												<p class="engines-tag">{engine.tag}</p>
												<p class="engines-copy">{engine.copy}</p>
												<div class="engines-notes">
													<For each={engine.notes}>
														{(note) => <p>{note}</p>}
													</For>
												</div>
												<a class="engines-action" href={engine.href}>
													{engine.action}
												</a>
											</div>
										</div>
									</li>
								);
							}}
						</For>
					</ul>

					<aside class="engines-panel">
						<p class="type-math">live surface</p>
						<h2 class="type-soul">{activeEngine().name}</h2>
						<p class="engines-panel-copy">{activeEngine().copy}</p>
						<div class="engines-panel-notes">
							<For each={activeEngine().notes}>{(note) => <p>{note}</p>}</For>
						</div>
						<div class="engines-surface-box" aria-hidden="true">
							<canvas ref={canvasRef} class="engines-canvas" />
						</div>
					</aside>
				</div>
			</section>
		</main>
	);
}
