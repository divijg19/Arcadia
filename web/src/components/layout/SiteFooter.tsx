import { useLocation } from "@tanstack/solid-router";
import { Show } from "solid-js";
import ApertureGlyph from "~/components/ui/ApertureGlyph";

function FooterLinks() {
	return (
		<div class="footer-links">
			<a class="navbar-link" href="https://github.com/divijg19/Arcadia">
				Source on GitHub
			</a>
			<span class="footer-divider">/</span>
			<span class="type-math">SolidJS · PixiJS · WASM · Rust</span>
		</div>
	);
}

/** Home-only footer: text pill on larger screens, info popover on small ones. */
export function FooterInfo() {
	const location = useLocation();
	const isHome = () => location().pathname === "/";

	return (
		<Show when={isHome()}>
			<footer class="floating-footer">
				<FooterLinks />
			</footer>
			<button type="button" class="footer-info" popovertarget="footer-popover">
				<ApertureGlyph size={12} />
				<span>Info</span>
			</button>
			<div id="footer-popover" class="footer-popover" popover="auto">
				<p class="footer-popover-kicker type-math">Arcadia</p>
				<a
					class="footer-popover-link"
					href="https://github.com/divijg19/Arcadia"
				>
					Source on GitHub
				</a>
				<p class="footer-popover-note">SolidJS, PixiJS, WASM and Rust</p>
			</div>
		</Show>
	);
}
