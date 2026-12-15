import { Link, useLocation } from "@tanstack/solid-router";
import { createEffect, createMemo, For } from "solid-js";
import { BRANDS, resolveBrandHref } from "~/lib/brands";
import { NAV_LINKS } from "~/lib/routes";
import { cn } from "~/lib/utils";

export default function MobileMenu(props: {
	isMenuOpen: boolean;
	onClose: () => void;
}) {
	const location = useLocation();
	let overlayRef: HTMLElement | undefined;

	createEffect(() => {
		if (!props.isMenuOpen || !overlayRef) return;
		requestAnimationFrame(() => {
			overlayRef?.querySelector("a")?.focus();
		});
	});

	return (
		<nav
			ref={overlayRef}
			id="mobile-navigation"
			class={cn("mobile-menu-overlay", props.isMenuOpen && "is-open")}
			aria-label="Mobile navigation"
			aria-hidden={!props.isMenuOpen}
			inert={!props.isMenuOpen}
		>
			<div class="mobile-menu-inner">
				<p class="mobile-menu-label type-math">Pages</p>
				<ul class="mobile-menu-list">
					<For each={NAV_LINKS}>
						{(link, index) => {
							const isActive = createMemo(
								() => location().pathname === link.href,
							);

							return (
								<li
									class="mobile-menu-item"
									style={{ "animation-delay": `${index() * 65}ms` }}
								>
									<Link
										to={link.href}
										onClick={props.onClose}
										class={cn("mobile-menu-link", isActive() && "is-active")}
									>
										{link.label}
									</Link>
								</li>
							);
						}}
					</For>
				</ul>

				<p class="mobile-menu-label mobile-menu-label-secondary type-math">
					Other portfolios
				</p>
				<ul class="mobile-brand-list">
					<For each={BRANDS}>
						{(brand) => (
							<li class="mobile-brand-row">
								<a
									class="mobile-brand-link"
									href={resolveBrandHref(brand)}
									onClick={props.onClose}
								>
									{brand.name}
								</a>
								<span class="mobile-brand-note">{brand.note}</span>
							</li>
						)}
					</For>
				</ul>
			</div>
		</nav>
	);
}
