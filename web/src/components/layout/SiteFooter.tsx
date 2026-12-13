import { useLocation } from "@tanstack/solid-router";
import { Show } from "solid-js";

export function FooterLinks(props: { class?: string }) {
	return (
		<div class={props.class ? `footer-links ${props.class}` : "footer-links"}>
			<a class="navbar-link" href="https://github.com/divijg19/Arcadia">
				Source on GitHub
			</a>
			<span class="footer-divider">/</span>
			<span class="type-math">MIT License</span>
		</div>
	);
}

/** Compact footer pill for pages that are not the home stage. */
export function FloatingFooter() {
	const location = useLocation();
	return (
		<Show when={location().pathname !== "/"}>
			<footer class="floating-footer">
				<FooterLinks />
			</footer>
		</Show>
	);
}
