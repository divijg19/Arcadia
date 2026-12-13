import { createMemo, createSignal, For } from "solid-js";
import { cn } from "~/lib/utils";

const games = [
	{
		id: "astra",
		number: "01",
		title: "Astra-Naught",
		stack: "[ RUST / WASM ]",
		action: "SOURCE",
		href: "https://github.com/divijg19/Arcadia/tree/main/playground/astra-naught",
		copy: "Arena survival tuned for precise inputs, replayable runs, and a rapid browser deployment loop.",
		washClass: "wash-astra",
	},
	{
		id: "verdant",
		number: "02",
		title: "Verdant Descent",
		stack: "[ RUST / WASM ]",
		action: "SOURCE",
		href: "https://github.com/divijg19/Arcadia/tree/main/playground/verdant-descent",
		copy: "Procedural depth and persistent progression rendered as a moody descent through shifting systems.",
		washClass: "wash-verdant",
	},
	{
		id: "babylon",
		number: "03",
		title: "Babylon Estate",
		stack: "[ RUST / WASM ]",
		action: "SOURCE",
		href: "https://github.com/divijg19/Arcadia/tree/main/playground/babylon-estate",
		copy: "An atmospheric puzzle estate where object logic, story pacing, and tactile discovery remain legible.",
		washClass: "wash-babylon",
	},
] as const;

export default function GamesEditorial() {
	const [activeId, setActiveId] = createSignal<string | null>(null);
	const activeGame = createMemo(
		() => games.find((entry) => entry.id === activeId()) ?? null,
	);

	return (
		<main class="atelier-page games-launcher-page">
			<div class="games-launcher-backdrop" aria-hidden="true">
				<For each={games}>
					{(entry) => (
						<div
							class={cn(
								"games-wash",
								entry.washClass,
								activeGame()?.id === entry.id && "is-active",
							)}
						/>
					)}
				</For>
			</div>

			<section class="games-launcher-content">
				<header class="games-launcher-head">
					<p class="type-math">interactive archive</p>
					<div class="head-title-row">
						<h1 class="type-soul">
							<span style="display: block; white-space: nowrap; font-family: inherit;">
								Play-Ready
							</span>
							<span style="display: block; white-space: nowrap; font-family: inherit;">
								Releases
							</span>
						</h1>
						<p class="games-launcher-intro">
							Hover or focus a title to crossfade the atmosphere and reveal its
							details.
						</p>
					</div>
				</header>

				<ul class="games-launcher-list">
					<For each={games}>
						{(entry) => {
							const isActive = createMemo(() => activeId() === entry.id);

							return (
								<li
									class={cn("games-launcher-row", isActive() && "is-active")}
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
									<div class="games-launcher-button">
										<button
											type="button"
											class="games-launcher-title-button"
											aria-expanded={isActive()}
											aria-controls={`game-panel-${entry.id}`}
											onMouseEnter={() => setActiveId(entry.id)}
											onFocus={() => setActiveId(entry.id)}
										>
											<span class="games-launcher-index">{entry.number}</span>
											<span class="games-launcher-title">{entry.title}</span>
										</button>

										<aside
											id={`game-panel-${entry.id}`}
											class="games-control-panel"
											aria-hidden={!isActive()}
											inert={!isActive()}
										>
											<p class="games-panel-stack">{entry.stack}</p>
											<p class="games-panel-copy">{entry.copy}</p>
											<a class="games-panel-action" href={entry.href}>
												{entry.action}
											</a>
										</aside>
									</div>
								</li>
							);
						}}
					</For>
				</ul>
			</section>
		</main>
	);
}
