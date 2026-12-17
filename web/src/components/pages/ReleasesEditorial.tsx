import { Link } from "@tanstack/solid-router";
import { createSignal, For, onMount, Show } from "solid-js";
import {
	availableOs,
	detectPlatform,
	OS_LABELS,
	type Platform,
	pickAsset,
	type ReleaseOs,
} from "~/lib/platform";
import type { GameRelease } from "~/lib/releases";
import { RELEASES } from "~/lib/releases";
import { ROUTES } from "~/lib/routes";
import { cn } from "~/lib/utils";

function ReleaseRow(props: { release: GameRelease; index: number }) {
	const [platform, setPlatform] = createSignal<Platform>({
		os: "unknown",
		arch: "unknown",
	});
	const [selectedOs, setSelectedOs] = createSignal<ReleaseOs>();

	onMount(() => setPlatform(detectPlatform(navigator)));

	const oses = () => availableOs(props.release.assets);
	const activeOs = (): ReleaseOs | undefined => {
		const detected = platform().os;
		return (
			selectedOs() ??
			(detected !== "unknown" && oses().includes(detected as ReleaseOs)
				? (detected as ReleaseOs)
				: oses()[0])
		);
	};
	const asset = () =>
		props.release.assets.length > 0
			? pickAsset(props.release.assets, platform(), activeOs())
			: undefined;
	const downloadHref = () =>
		asset()?.url ?? props.release.downloadUrl ?? props.release.sourceUrl;

	return (
		<li class="release-row">
			<span class="release-index">
				{String(props.index + 1).padStart(2, "0")}
			</span>
			<div class="release-body">
				<div class="release-title-row">
					<h2 class="release-title">{props.release.title}</h2>
					<span class="release-version">{props.release.version}</span>
				</div>
				<p class="release-blurb">{props.release.blurb}</p>
			</div>
			<div class="release-actions">
				<div class="release-download">
					<a
						class="release-link"
						href={downloadHref()}
						aria-label={`Download ${props.release.title}${
							asset() ? ` for ${asset()?.label}` : ""
						}`}
					>
						Download
					</a>
					<Show when={oses().length > 1}>
						<div class="release-platforms">
							<For each={oses()}>
								{(os) => (
									<button
										type="button"
										class={cn("release-os", os === activeOs() && "is-active")}
										aria-pressed={os === activeOs()}
										onClick={() => setSelectedOs(os)}
									>
										{OS_LABELS[os]}
									</button>
								)}
							</For>
						</div>
					</Show>
				</div>
				<a
					class="release-link release-link-ghost"
					href={props.release.sourceUrl}
				>
					Source
				</a>
			</div>
		</li>
	);
}

export default function ReleasesEditorial() {
	return (
		<main class="atelier-page releases-page">
			<section class="releases-shell">
				<header class="releases-head">
					<p class="type-math">installable archive</p>
					<div class="head-title-row">
						<h1 class="type-soul">
							<span style="display: block; white-space: nowrap; font-family: inherit;">
								Game Releases
							</span>
						</h1>
						<p class="releases-intro">
							Finished builds you can install. Browser experiments stay on the
							games screen.
						</p>
					</div>
				</header>

				<ul class="releases-list">
					<For each={RELEASES}>
						{(release, index) => (
							<ReleaseRow release={release} index={index()} />
						)}
					</For>
				</ul>

				<p class="releases-outro type-math">
					More releases soon. /{" "}
					<Link class="navbar-link" to={ROUTES.games}>
						Playable experiments
					</Link>
				</p>
			</section>
		</main>
	);
}
