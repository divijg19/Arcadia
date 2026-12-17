import { Link } from "@tanstack/solid-router";
import { For, Show } from "solid-js";
import { ROUTES } from "~/lib/routes";

type IntrigueLink = { label: string; href: string };
type IntrigueSection = {
	kicker: string;
	title: string;
	body: string;
	href?: "/games" | "/engines";
	links: readonly IntrigueLink[];
};

const sections: readonly IntrigueSection[] = [
	{
		kicker: "the atelier",
		title: "What This Is",
		body: "Arcadia is my working atelier: part portfolio, part games playground, and part systems showcase. The site itself is one of the experiments - a SolidJS and TanStack application on Cloudflare, built around the Arcadia engine.",
		href: ROUTES.games,
		links: [],
	},
	{
		kicker: "systems",
		title: "Systems Engineering",
		body: "Most of the work is systems engineering: deterministic simulation in Rust, a WebAssembly boundary, and a TypeScript runtime that keeps the browser honest. I care about fixed-step loops, explicit state, and boundaries narrow enough to reason about.",
		href: ROUTES.engines,
		links: [],
	},
	{
		kicker: "open source",
		title: "Experiments & Ventures",
		body: "The OSS work is deliberately small and composable. Arcadia is the browser engine, Lunaria is a Love2D prototyping engine, and Gladiolus is a hybrid tactical engine in Rust, LuaJIT and C/C++. Games built on them collect in the Playground and Releases pages.",
		links: [
			{ label: "Releases", href: ROUTES.releases },
			{ label: "GitHub", href: "https://github.com/divijg19/Arcadia" },
		],
	},
	{
		kicker: "security / networks",
		title: "Security & Networks",
		body: "Security and networking work stays mostly in experiments: protocol sketches, systems hardening, and small tools. Active work stays private until it is ready, and whatever can be shared is published openly. Nothing sensitive belongs on a portfolio page.",
		links: [],
	},
	{
		kicker: "the family",
		title: "Portfolios",
		body: "Arcadia is one of several portfolio sites bound under divijganjoo.me. Lys is the entrypoint, Verse is the literary side, and more are being prepared. The switcher in the navbar is the front door.",
		links: [
			{ label: "Lys", href: "https://divijganjoo.me/" },
			{ label: "Verse", href: "https://divijganjoo.me/verse" },
		],
	},
];

export default function IntrigueEditorial() {
	return (
		<main class="atelier-page intrigue-page">
			<section class="intrigue-shell">
				<header class="intrigue-head">
					<p class="type-math">
						{"Not quite about // A plot, not a biography"}
					</p>
					<h1 class="type-soul">Intrigue</h1>
					<p class="intrigue-intro">
						A short map of the systems, experiments, and ventures behind
						Arcadia.
					</p>
				</header>

				<div class="intrigue-sections">
					<For each={sections}>
						{(section, index) => {
							const content = (
								<>
									<p class="type-math">
										{String(index() + 1).padStart(2, "0")} / {section.kicker}
									</p>
									<h2>{section.title}</h2>
									<p class="intrigue-copy">{section.body}</p>
									<Show when={section.links.length > 0}>
										<div class="intrigue-links">
											<For each={section.links}>
												{(link) => (
													<a class="navbar-link" href={link.href}>
														{link.label}
													</a>
												)}
											</For>
										</div>
									</Show>
									<Show when={section.href}>
										<span class="intrigue-section-open">
											Explore <span aria-hidden="true">→</span>
										</span>
									</Show>
								</>
							);

							return section.href ? (
								<Link class="intrigue-section is-linked" to={section.href}>
									{content}
								</Link>
							) : (
								<article class="intrigue-section">{content}</article>
							);
						}}
					</For>
				</div>
			</section>
		</main>
	);
}
