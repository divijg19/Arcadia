import { Link } from "@tanstack/solid-router";
import { For } from "solid-js";
import { RELEASES } from "~/lib/releases";
import { ROUTES } from "~/lib/routes";

export default function ReleasesEditorial() {
	return (
		<main class="atelier-page releases-page">
			<section class="releases-shell">
				<header class="releases-head">
					<p class="type-math">installable archive</p>
					<div class="head-title-row">
						<h1 class="type-soul">
							<span style="display: block; white-space: nowrap; font-family: inherit;">
								Released
							</span>
							<span style="display: block; white-space: nowrap; font-family: inherit;">
								Games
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
							<li class="release-row">
								<span class="release-index">
									{String(index() + 1).padStart(2, "0")}
								</span>
								<div class="release-body">
									<div class="release-title-row">
										<h2 class="release-title">{release.title}</h2>
										<span class="release-version">{release.version}</span>
									</div>
									<p class="release-blurb">{release.blurb}</p>
									<div class="release-platforms">
										<For each={release.platforms}>
											{(platform) => <span>{platform}</span>}
										</For>
									</div>
								</div>
								<a class="release-link" href={release.href}>
									INSTALL
								</a>
							</li>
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
