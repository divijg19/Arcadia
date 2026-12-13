import { createMemo, createSignal, For, onCleanup, onMount } from "solid-js";
import { FooterLinks } from "~/components/layout/SiteFooter";
import { createCanvasAnimation } from "~/lib/animation";
import { HOME_APERTURE, HOME_PANEL_WINDOWS, panelState } from "~/lib/timeline";

const whitepaperSections = [
	{
		title: "Deterministic Simulation",
		lead: "Rust owns the simulation: an ECS world advances on a fixed 60 Hz step with seeded randomness, so the same inputs replay identically at any display refresh rate.",
		body: [
			"Game code sends commands across a narrow WASM boundary; the runtime returns zero-copy views of the render and contact buffers.",
			"World snapshots serialize to a compact binary format, which keeps saves small and makes state restoration exact.",
		],
		meta: [
			"simulation tick // 60 hz",
			"state ownership // rust",
			"snapshots // binary",
		],
		schematic: [
			"[ input ] -> [ schedule ] -> [ ecs ]",
			"             |                |",
			"             v                v",
			"        [ audio ]       [ snapshot ]",
		],
	},
	{
		title: "Browser Runtime",
		lead: "TypeScript owns the browser: input, audio, the game loop, and a PixiJS renderer that draws the simulation buffer every frame.",
		body: [
			"The DOM and UI stay in SolidJS while gameplay runs on canvas, so menus remain accessible and the game loop stays independent of reactive rendering.",
			"Games and starter templates share this runtime, so a mechanic proven in one title can move to another without a new engine.",
		],
		meta: ["renderer // pixi.js", "ui // solidjs", "boundary // wasm"],
		schematic: [
			"[ browser ] --- [ bridge ] --- [ runtime ]",
			"     |               |               |",
			"   render          input io      state delta",
		],
	},
	{
		title: "Playground & Templates",
		lead: "Every game in the playground is a standalone Vite app, and every template is the starter copy of one of those games.",
		body: [
			"The portfolio introduces the work and the playground runs the games; the templates give new projects a working baseline.",
			"The engine packages stay small on purpose: deterministic simulation in Rust, browser integration in TypeScript, and no general-purpose engine surface.",
		],
		meta: ["games // standalone", "templates // starters", "scope // arcade"],
		schematic: [
			"[ template ] -> [ game ] -> [ playground ]",
			"       |             |              |",
			"    starter       mechanics      showcase",
		],
	},
] as const;

const runtimeStack = [
	{ lang: "RUST", role: "simulation / wasm" },
	{ lang: "TYPESCRIPT", role: "runtime / ui" },
	{ lang: "WEBASSEMBLY", role: "engine boundary" },
	{ lang: "PIXIJS", role: "renderer" },
] as const;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export default function ImmersiveHero() {
	let pageRef: HTMLElement | undefined;
	let apertureCanvasRef: HTMLCanvasElement | undefined;
	const [progress, setProgress] = createSignal(0);
	const [prefersReducedMotion, setPrefersReducedMotion] = createSignal(false);

	const frameProgress = createMemo(() =>
		clamp01(progress() / HOME_APERTURE.frameEnd),
	);
	const zoomProgress = createMemo(() =>
		clamp01(
			(progress() - HOME_APERTURE.zoomStart) /
				(HOME_APERTURE.zoomEnd - HOME_APERTURE.zoomStart),
		),
	);
	const apertureScale = createMemo(() => 1 + zoomProgress() ** 1.4 * 1.8);
	const darkness = createMemo(() => clamp01((progress() - 0.08) / 0.3) * 0.9);
	const auraScale = createMemo(() => 1 + progress() * 0.6);
	const auraOpacity = createMemo(() => 0.75 - progress() * 0.35);
	const plaqueOpacity = createMemo(() =>
		clamp01(1 - progress() / HOME_APERTURE.plaqueFadeEnd),
	);
	const stageFade = createMemo(() => clamp01((progress() - 0.92) / 0.08));

	const panelStyle = (index: number) => {
		if (prefersReducedMotion()) return {};
		const state = panelState(
			progress(),
			HOME_PANEL_WINDOWS[index] ?? {
				inStart: 0,
				inEnd: 0,
				outStart: 0,
				outEnd: 0,
			},
		);
		return {
			opacity: state.opacity.toFixed(3),
			transform: `translate3d(0, 0, ${state.z.toFixed(1)}px) scale(${state.scale.toFixed(3)})`,
			"pointer-events": (state.opacity > 0.4 ? "auto" : "none") as
				| "auto"
				| "none",
		};
	};

	const frameStyle = () =>
		prefersReducedMotion()
			? {}
			: {
					inset: `${(29 * (1 - frameProgress())).toFixed(2)}% ${(27 * (1 - frameProgress())).toFixed(2)}%`,
					"border-radius": `${(28 * (1 - frameProgress())).toFixed(1)}px`,
				};

	const veilStyle = () =>
		prefersReducedMotion()
			? {}
			: { transform: `scale(${apertureScale().toFixed(3)})` };

	const plaqueStyle = () =>
		prefersReducedMotion() ? {} : { opacity: plaqueOpacity().toFixed(3) };

	const darknessStyle = () =>
		prefersReducedMotion() ? {} : { opacity: darkness().toFixed(3) };

	const fadeStyle = () =>
		prefersReducedMotion() ? {} : { opacity: stageFade().toFixed(3) };

	onMount(() => {
		const reducedMotionQuery = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		);
		const syncReducedMotion = () =>
			setPrefersReducedMotion(reducedMotionQuery.matches);
		syncReducedMotion();
		reducedMotionQuery.addEventListener("change", syncReducedMotion);

		let frame = 0;
		const animation = apertureCanvasRef
			? createCanvasAnimation(
					apertureCanvasRef,
					({ context, width, height, elapsedMs }) => {
						frame += elapsedMs / 16.667;
						context.clearRect(0, 0, width, height);

						const glow = context.createRadialGradient(
							width * 0.5,
							height * 0.5,
							Math.min(width, height) * 0.1,
							width * 0.5,
							height * 0.5,
							Math.max(width, height) * 0.78,
						);
						glow.addColorStop(0, "rgba(242, 240, 233, 0.18)");
						glow.addColorStop(0.32, "rgba(217, 92, 20, 0.15)");
						glow.addColorStop(1, "rgba(0, 0, 0, 0.98)");

						context.fillStyle = glow;
						context.fillRect(0, 0, width, height);

						const pulse = Math.sin(frame * 0.008) * 0.5 + 0.5;
						const ringRadius = Math.min(width, height) * (0.18 + pulse * 0.03);
						context.save();
						context.globalCompositeOperation = "screen";
						context.strokeStyle = `rgba(242, 240, 233, ${0.08 + pulse * 0.08})`;
						context.lineWidth = 1.2;
						for (let ring = 0; ring < 4; ring += 1) {
							context.beginPath();
							context.ellipse(
								width * 0.5 + Math.sin(frame * 0.01 + ring) * 4,
								height * 0.5 + Math.cos(frame * 0.012 + ring) * 3,
								ringRadius + ring * 14,
								ringRadius * 0.55 + ring * 8,
								frame * 0.002 * (ring + 1),
								0,
								Math.PI * 2,
							);
							context.stroke();
						}
						context.restore();

						context.globalCompositeOperation = "screen";
						for (let index = 0; index < 42; index += 1) {
							const t = frame * 0.004 + index * 0.29;
							const x =
								width * 0.5 +
								Math.cos(t) * width * 0.16 +
								Math.sin(t * 1.8) * 7;
							const y =
								height * 0.5 +
								Math.sin(t * 1.22) * height * 0.18 +
								Math.cos(t * 1.4) * 8;
							context.fillStyle = `rgba(242, 240, 233, ${0.06 + (index % 5) * 0.025})`;
							context.beginPath();
							context.arc(x, y, 0.7 + (index % 4) * 0.18, 0, Math.PI * 2);
							context.fill();
						}

						context.globalCompositeOperation = "source-over";
					},
				)
			: null;

		const updateScroll = () => {
			if (!pageRef) return;
			const top = pageRef.getBoundingClientRect().top + window.scrollY;
			const span = Math.max(1, pageRef.offsetHeight - window.innerHeight);
			setProgress(clamp01((window.scrollY - top) / span));
		};

		let scrollFrame = 0;
		const onScroll = () => {
			if (scrollFrame) return;
			scrollFrame = window.requestAnimationFrame(() => {
				scrollFrame = 0;
				updateScroll();
			});
		};

		updateScroll();
		window.addEventListener("resize", updateScroll);
		window.addEventListener("scroll", onScroll, { passive: true });

		onCleanup(() => {
			window.cancelAnimationFrame(scrollFrame);
			window.removeEventListener("resize", updateScroll);
			window.removeEventListener("scroll", onScroll);
			reducedMotionQuery.removeEventListener("change", syncReducedMotion);
			animation?.dispose();
		});
	});

	return (
		<main ref={pageRef} class="home-stage-scroll">
			<section class="home-stage">
				<div
					class="home-stage-aura"
					aria-hidden="true"
					style={{
						transform: `scale(${auraScale().toFixed(3)})`,
						opacity: auraOpacity().toFixed(3),
					}}
				/>
				<div class="home-stage-aperture" aria-hidden="true">
					<div class="home-aperture-frame" style={frameStyle()}>
						<div class="home-aperture-veil" style={veilStyle()}>
							<canvas ref={apertureCanvasRef} class="home-aperture-canvas" />
							<div class="home-aperture-darkness" style={darknessStyle()} />
						</div>
					</div>
				</div>

				<div class="home-aperture-plaque" style={plaqueStyle()}>
					<h1 class="name type-soul">Arcadia</h1>
					<p class="role">indie game developer</p>
					<p class="meta">story systems / deterministic runtime craft</p>
				</div>

				<div class="home-aperture-caption" style={plaqueStyle()}>
					<p class="line">the digital atelier | cinematic aperture</p>
					<p class="line">rust / typescript / webassembly</p>
				</div>

				<div class="home-stage-content">
					<section class="home-stage-panel" style={panelStyle(0)}>
						<div class="home-stage-card home-stage-intro-card">
							<p class="whitepaper-kicker">Systems Whitepaper</p>
							<h2 id="home-intro-title">The Digital Atelier</h2>
						</div>
					</section>

					<For each={whitepaperSections}>
						{(section, index) => (
							<section
								class="home-stage-panel"
								style={panelStyle(index() + 1)}
								aria-labelledby={`panel-${index()}-title`}
							>
								<div class="home-stage-card">
									<div class="home-stage-card-head">
										<p class="whitepaper-kicker">{section.meta[0]}</p>
										<h3 id={`panel-${index()}-title`}>{section.title}</h3>
										<p class="home-story-copy">{section.lead}</p>
									</div>
									<div class="home-story-body-grid">
										<div class="whitepaper-copy">
											<For each={section.body}>
												{(paragraph) => <p>{paragraph}</p>}
											</For>
										</div>
										<div class="whitepaper-right">
											<pre class="whitepaper-schematic">
												{section.schematic.join("\n")}
											</pre>
											<div class="whitepaper-meta">
												<For each={section.meta}>{(meta) => <p>{meta}</p>}</For>
											</div>
										</div>
									</div>
								</div>
							</section>
						)}
					</For>

					<section class="home-stage-panel" style={panelStyle(4)}>
						<div class="home-stage-card home-stage-stack-card">
							<p class="whitepaper-kicker">Runtime stack</p>
							<h3 id="home-stack-title">What Runs Where</h3>
							<div class="home-language-stats">
								<For each={runtimeStack}>
									{(stat) => (
										<div class="language-stat-row">
											<span class="language-name">{stat.lang}</span>
											<span class="language-separator">........</span>
											<span class="language-count">{stat.role}</span>
										</div>
									)}
								</For>
							</div>
							<FooterLinks class="home-stage-footer" />
						</div>
					</section>
				</div>

				<div class="home-stage-fade" aria-hidden="true" style={fadeStyle()} />
			</section>
		</main>
	);
}
