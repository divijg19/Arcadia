import {
	createMemo,
	createSignal,
	For,
	onCleanup,
	onMount,
	Show,
} from "solid-js";
import { createCanvasAnimation } from "~/lib/animation";
import { cn } from "~/lib/utils";

type EngineChild = {
	id: string;
	name: string;
	stack: string;
	copy: string;
	href: string;
	notes: readonly string[];
	layers: readonly string[];
};

type EngineEntry = {
	id: string;
	name: string;
	stack: string;
	tag: string;
	copy: string;
	accent: readonly [number, number, number];
	seed: number;
	notes: readonly string[];
	layers: readonly string[];
	href?: string;
	children?: readonly EngineChild[];
	comingSoon?: boolean;
};

const engines = [
	{
		id: "arcadia",
		name: "Arcadia",
		stack: "Rust + TypeScript + WASM",
		tag: "Browser game engine",
		copy: "A small 2D engine for arcade-scale browser games, pairing deterministic Rust simulation with a TypeScript and PixiJS runtime.",
		href: "https://github.com/divijg19/Arcadia",
		accent: [217, 92, 20],
		seed: 0.8,
		notes: ["scope // arcade", "bridge // wasm", "simulation // deterministic"],
		layers: ["TypeScript runtime", "WASM bridge", "Rust ECS"],
		children: [
			{
				id: "arcadia-wasm",
				name: "Arcadia WASM",
				stack: "WebAssembly",
				copy: "The compiled simulation module loaded by the browser, with zero-copy views over its memory.",
				href: "https://github.com/divijg19/Arcadia/tree/main/packages/arcadia-rs",
				notes: [
					"target // wasm32",
					"bridge // wasm-bindgen",
					"buffers // zero-copy",
				],
				layers: ["wasm32 target", "wasm-bindgen", "zero-copy buffers"],
			},
			{
				id: "arcadia-rs",
				name: "Arcadia RS",
				stack: "Rust",
				copy: "The ECS simulation: fixed-step physics, collision layers, seeded randomness, and binary world snapshots.",
				href: "https://github.com/divijg19/Arcadia/tree/main/packages/arcadia-rs",
				notes: ["ecs // hecs", "tick // 60 hz", "snapshots // postcard"],
				layers: ["hecs ECS", "systems", "postcard snapshots"],
			},
			{
				id: "arcadia-ts",
				name: "Arcadia TS",
				stack: "TypeScript",
				copy: "The browser runtime: game loop, input, audio, and the PixiJS renderer.",
				href: "https://github.com/divijg19/Arcadia/tree/main/packages/arcadia-ts",
				notes: [
					"loop // fixed step",
					"renderer // pixi",
					"input // keyboard / pointer",
				],
				layers: ["game loop", "input / audio", "PixiJS renderer"],
			},
		],
	},
	{
		id: "lunaria",
		name: "Lunaria",
		stack: "Lua + Love2D",
		tag: "Prototyping engine",
		copy: "A Love2D prototyping engine and Lua playground for procedural worlds, fast mechanics, and atmospheric RPGs.",
		href: "https://github.com/divijg19/Lunaria",
		accent: [224, 229, 236],
		seed: 1.1,
		notes: ["runtime // love2d", "scripting // lua", "worlds // procedural"],
		layers: ["Lua", "Love2D"],
	},
	{
		id: "gladiolus",
		name: "Gladiolus",
		stack: "Rust + LuaJIT + C/C++",
		tag: "Tactical engine",
		copy: "A hybrid tactical-RPG engine pairing a Rust core with LuaJIT scripting and mature C/C++ libraries through FFI.",
		href: "https://github.com/divijg19/Gladiolus",
		accent: [74, 107, 140],
		seed: 1.45,
		notes: ["core // rust", "scripting // luajit", "ffi // c/c++"],
		layers: ["LuaJIT", "Rust core", "C/C++ FFI"],
	},
	{
		id: "next-engine",
		name: "Coming Soon",
		stack: "Untitled",
		tag: "Incoming",
		copy: "A fourth engine is in the works.",
		accent: [150, 150, 150],
		seed: 1.8,
		notes: ["status // incoming"],
		layers: ["incoming"],
		comingSoon: true,
	},
] as const satisfies readonly EngineEntry[];

const engineList: readonly EngineEntry[] = engines;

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
	const [activeId, setActiveId] = createSignal("arcadia");
	const [expandedId, setExpandedId] = createSignal<string | null>(null);
	const [pinnedId, setPinnedId] = createSignal<string | null>(null);
	let canvasRef: HTMLCanvasElement | undefined;

	const allEntries = engineList.flatMap((engine) => [
		engine,
		...(engine.children ?? []),
	]);
	const activeEntry = createMemo(
		() => allEntries.find((entry) => entry.id === activeId()) ?? engines[0],
	);
	const activeEngine = createMemo(
		() =>
			engineList.find(
				(engine) =>
					engine.id === activeId() ||
					engine.children?.some((child) => child.id === activeId()),
			) ?? engines[0],
	);

	const expand = (engine: EngineEntry) => {
		if (!engine.children) return;
		setExpandedId(engine.id);
	};

	const collapse = (engine: EngineEntry, container: HTMLElement) => {
		if (!engine.children) return;
		if (pinnedId() === engine.id) return;
		if (container.contains(document.activeElement)) return;
		setExpandedId((current) => (current === engine.id ? null : current));
	};

	const handlePrimaryClick = (engine: EngineEntry) => {
		if (engine.comingSoon) return;
		setActiveId(engine.id);
		if (!engine.children) return;
		if (pinnedId() === engine.id) {
			setPinnedId(null);
			setExpandedId(null);
		} else {
			setPinnedId(engine.id);
			setExpandedId(engine.id);
		}
	};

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
				const active = activeEngine();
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

	return (
		<main class="atelier-page engines-ground-page">
			<div class="engines-backdrop" aria-hidden="true">
				<canvas ref={canvasRef} class="engines-canvas" />
			</div>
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
							Hover an engine to shift the background canvas. Arcadia opens into
							its runtime pieces; the cursor repels the field.
						</p>
					</div>
				</header>

				<div class="engines-ground-grid">
					<ul class="engines-list">
						<For each={engineList}>
							{(engine) => {
								const isActive = createMemo(
									() =>
										activeId() === engine.id ||
										engine.children?.some((child) => child.id === activeId()),
								);
								const isExpanded = createMemo(() => expandedId() === engine.id);

								return (
									<li
										class={cn(
											"engines-row",
											isActive() && "is-active",
											engine.comingSoon && "is-coming",
										)}
										onMouseEnter={() => {
											if (engine.comingSoon) return;
											setActiveId(engine.id);
											expand(engine);
										}}
										onMouseLeave={(event) =>
											collapse(engine, event.currentTarget)
										}
										onFocusOut={(event) => {
											const next = event.relatedTarget as Node | null;
											if (!next || !event.currentTarget.contains(next))
												collapse(engine, event.currentTarget);
										}}
									>
										<div class="engines-row-button">
											<div class="engines-name-column">
												<button
													type="button"
													class="engines-name-button"
													disabled={engine.comingSoon}
													aria-expanded={
														engine.children ? isExpanded() : undefined
													}
													aria-controls={
														engine.children
															? `engine-children-${engine.id}`
															: undefined
													}
													onFocus={() => {
														if (engine.comingSoon) return;
														setActiveId(engine.id);
														expand(engine);
													}}
													onClick={() => handlePrimaryClick(engine)}
												>
													<span class="engines-name">{engine.name}</span>
													<span class="engines-stack">{engine.stack}</span>
												</button>

												<Show when={engine.children}>
													{(children) => (
														<div
															id={`engine-children-${engine.id}`}
															class={cn(
																"engines-subsets",
																isExpanded() && "is-open",
															)}
															aria-hidden={!isExpanded()}
															inert={!isExpanded()}
														>
															<For each={children()}>
																{(child) => (
																	<button
																		type="button"
																		class="engines-subset"
																		onMouseEnter={() => setActiveId(child.id)}
																		onFocus={() => setActiveId(child.id)}
																		onClick={() => setActiveId(child.id)}
																	>
																		<span>{child.name}</span>
																		<span>{child.stack}</span>
																	</button>
																)}
															</For>
														</div>
													)}
												</Show>
											</div>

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
												<Show
													when={engine.href}
													fallback={<p class="engines-copy">Incoming.</p>}
												>
													{(href) => (
														<a class="engines-action" href={href()}>
															SOURCE
														</a>
													)}
												</Show>
											</div>
										</div>
									</li>
								);
							}}
						</For>
					</ul>

					<aside class="engines-panel">
						<p class="type-math">live surface</p>
						<h2 class="type-soul">{activeEntry().name}</h2>
						<p class="type-math">{activeEntry().stack}</p>
						<p class="engines-panel-copy">{activeEntry().copy}</p>
						<div class="engines-panel-notes">
							<For each={activeEntry().notes}>{(note) => <p>{note}</p>}</For>
						</div>
						<Show when={activeEntry().href}>
							{(href) => (
								<a class="engines-action" href={href()}>
									SOURCE
								</a>
							)}
						</Show>
						<div class="engines-surface-box">
							<p class="type-math">stack</p>
							<ol class="engine-stack">
								<For each={activeEntry().layers}>
									{(layer) => <li>{layer}</li>}
								</For>
							</ol>
						</div>
					</aside>
				</div>
			</section>
		</main>
	);
}
