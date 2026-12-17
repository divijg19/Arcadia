import {
	createEffect,
	createMemo,
	createSignal,
	For,
	onCleanup,
	onMount,
	Show,
} from "solid-js";
import { type AnimationLoop, createCanvasAnimation } from "~/lib/animation";
import {
	ALL_ENGINE_ENTRIES,
	ENGINE_LIST,
	ENGINES,
	type EngineEntry,
} from "~/lib/engines";
import { cn } from "~/lib/utils";
import EngineStack from "./EngineStack";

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
	let listRef: HTMLUListElement | undefined;
	let animation: AnimationLoop | undefined;
	let currentAccent: [number, number, number] = [...ENGINES[0].accent];

	const activeEntry = createMemo(
		() =>
			ALL_ENGINE_ENTRIES.find((entry) => entry.id === activeId()) ?? ENGINES[0],
	);
	const activeEngine = createMemo(
		() =>
			ENGINE_LIST.find(
				(engine) =>
					engine.id === activeId() ||
					engine.children?.some((child) => child.id === activeId()),
			) ?? ENGINES[0],
	);

	const activeTint = createMemo(() => {
		const [r, g, b] = activeEngine().accent;
		return `rgba(${r}, ${g}, ${b}, 0.14)`;
	});

	createEffect(() => {
		activeId();
		animation?.start();
	});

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
			animation?.start();
		};

		animation = createCanvasAnimation(
			canvasRef,
			({ context, width, height, elapsedMs }) => {
				const blend = 1 - (1 - 0.18) ** (elapsedMs / 16.667);
				cursorX += (targetX - cursorX) * blend;
				cursorY += (targetY - cursorY) * blend;
				const active = activeEngine();
				const target = active.accent;
				const colorBlend = 1 - (1 - 0.12) ** (elapsedMs / 16.667);
				currentAccent = [
					currentAccent[0] + (target[0] - currentAccent[0]) * colorBlend,
					currentAccent[1] + (target[1] - currentAccent[1]) * colorBlend,
					currentAccent[2] + (target[2] - currentAccent[2]) * colorBlend,
				];
				const [r, g, b] = currentAccent;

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
				const colorSettled =
					Math.abs(target[0] - currentAccent[0]) < 1 &&
					Math.abs(target[1] - currentAccent[1]) < 1 &&
					Math.abs(target[2] - currentAccent[2]) < 1;
				if (
					Math.abs(targetX - cursorX) < 0.1 &&
					Math.abs(targetY - cursorY) < 0.1 &&
					colorSettled
				) {
					cursorX = targetX;
					cursorY = targetY;
					currentAccent = [...target];
					return false;
				}
			},
		);

		window.addEventListener("mousemove", handleMove, { passive: true });

		const syncActiveFromScroll = () => {
			if (!listRef || window.innerWidth <= 820) return;
			const center = window.innerHeight / 2;
			let nearest: HTMLElement | undefined;
			let best = Number.POSITIVE_INFINITY;
			for (const row of listRef.querySelectorAll<HTMLElement>(
				"[data-engine-id]",
			)) {
				const rect = row.getBoundingClientRect();
				const distance = Math.abs(rect.top + rect.height / 2 - center);
				if (distance < best) {
					best = distance;
					nearest = row;
				}
			}
			const id = nearest?.dataset.engineId;
			if (id) setActiveId(id);
		};

		let scrollFrame = 0;
		const handleScroll = () => {
			if (scrollFrame) return;
			scrollFrame = window.requestAnimationFrame(() => {
				scrollFrame = 0;
				syncActiveFromScroll();
			});
		};
		window.addEventListener("scroll", handleScroll, { passive: true });

		onCleanup(() => {
			window.removeEventListener("mousemove", handleMove);
			window.removeEventListener("scroll", handleScroll);
			window.cancelAnimationFrame(scrollFrame);
			animation?.dispose();
		});
	});

	return (
		<main
			class="atelier-page engines-ground-page"
			data-active-engine={activeId()}
			style={{ "background-color": activeTint() }}
		>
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

				<div class="engines-mobile">
					<div class="engines-tabs">
						<For each={ENGINE_LIST}>
							{(engine) => {
								const isEngineActive = () =>
									activeId() === engine.id ||
									Boolean(
										engine.children?.some((child) => child.id === activeId()),
									);
								return (
									<button
										type="button"
										class={cn("engines-tab", isEngineActive() && "is-active")}
										aria-pressed={isEngineActive()}
										onClick={() => setActiveId(engine.id)}
									>
										{engine.name}
									</button>
								);
							}}
						</For>
					</div>

					<section class="engines-mobile-panel" aria-label="Engine details">
						<p class="type-math">{activeEngine().tag}</p>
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
						<EngineStack layers={activeEntry().layers} />
						<Show when={activeEngine().children}>
							{(children) => (
								<>
									<p class="type-math">Subsets</p>
									<div class="engines-subsets-mobile">
										<For each={children()}>
											{(child) => (
												<button
													type="button"
													class={cn(
														"engines-tab engines-tab-subset",
														activeId() === child.id && "is-active",
													)}
													aria-pressed={activeId() === child.id}
													onClick={() => setActiveId(child.id)}
												>
													{child.name}
												</button>
											)}
										</For>
									</div>
								</>
							)}
						</Show>
					</section>
				</div>

				<div class="engines-ground-grid">
					<ul ref={listRef} class="engines-list">
						<For each={ENGINE_LIST}>
							{(engine) => {
								const isActive = createMemo(
									() =>
										activeId() === engine.id ||
										engine.children?.some((child) => child.id === activeId()),
								);
								const isExpanded = createMemo(() => expandedId() === engine.id);

								return (
									<li
										data-engine-id={engine.id}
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
						<EngineStack layers={activeEntry().layers} />
					</aside>
				</div>
			</section>
		</main>
	);
}
