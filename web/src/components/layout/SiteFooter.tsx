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

export function FloatingFooter() {
	return (
		<footer class="floating-footer">
			<FooterLinks />
		</footer>
	);
}
