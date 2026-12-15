import { Link, useLocation } from "@tanstack/solid-router";
import {
	createEffect,
	createMemo,
	createSignal,
	For,
	on,
	onCleanup,
	onMount,
} from "solid-js";
import { NAV_LINKS, ROUTES } from "~/lib/routes";
import { cn } from "~/lib/utils";
import BrandMenu from "./BrandMenu";
import MobileMenu from "./MobileMenu";

export default function Navbar() {
	const location = useLocation();
	const [isMenuOpen, setIsMenuOpen] = createSignal(false);
	const [isHidden, setIsHidden] = createSignal(false);
	const [isMobile, setIsMobile] = createSignal(false);

	onMount(() => {
		let lastScrollY = window.scrollY;

		const syncViewport = () => {
			setIsMobile(window.innerWidth <= 820);
			if (window.innerWidth >= 821) setIsMenuOpen(false);
		};
		syncViewport();

		const handleScroll = () => {
			const currentY = window.scrollY;
			const delta = currentY - lastScrollY;

			if (currentY < 64 || delta < -6) {
				setIsHidden(false);
			} else if (delta > 6 && currentY > 96 && !isMenuOpen()) {
				setIsHidden(true);
			}

			lastScrollY = currentY;
		};

		const handleMouseMove = (event: MouseEvent) => {
			if (event.clientY <= 24) setIsHidden(false);
		};

		const handleFocusIn = (event: FocusEvent) => {
			if ((event.target as Element | null)?.closest(".floating-nav-wrap")) {
				setIsHidden(false);
			}
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape" && isMenuOpen()) {
				setIsMenuOpen(false);
				document.querySelector<HTMLElement>(".navbar-brand")?.focus();
			}
		};

		const handlePointerDown = (event: PointerEvent) => {
			if (!isMenuOpen()) return;
			const target = event.target as Node | null;
			const overlay = document.querySelector("#mobile-navigation");
			const insideBrand =
				target instanceof Element && Boolean(target.closest(".brand-menu"));
			if (overlay && target && !overlay.contains(target) && !insideBrand) {
				setIsMenuOpen(false);
			}
		};

		window.addEventListener("scroll", handleScroll, { passive: true });
		window.addEventListener("resize", syncViewport);
		window.addEventListener("mousemove", handleMouseMove, { passive: true });
		window.addEventListener("focusin", handleFocusIn);
		window.addEventListener("keydown", handleKeyDown);
		document.addEventListener("pointerdown", handlePointerDown);

		onCleanup(() => {
			window.removeEventListener("scroll", handleScroll);
			window.removeEventListener("resize", syncViewport);
			window.removeEventListener("mousemove", handleMouseMove);
			window.removeEventListener("focusin", handleFocusIn);
			window.removeEventListener("keydown", handleKeyDown);
			document.removeEventListener("pointerdown", handlePointerDown);
			document.body.style.overflow = "";
			document.querySelector(".site-frame")?.removeAttribute("inert");
		});
	});

	createEffect(
		on(
			() => location().pathname,
			() => setIsMenuOpen(false),
		),
	);

	createEffect(() => {
		document.body.style.overflow = isMenuOpen() ? "hidden" : "";
		document
			.querySelector(".site-frame")
			?.toggleAttribute("inert", isMenuOpen());
	});

	createEffect(() => {
		if (isMenuOpen()) setIsHidden(false);
	});

	return (
		<>
			<header class="floating-nav-wrap navbar-shell" data-hidden={isHidden()}>
				<nav class="floating-nav navbar-balance" aria-label="Main navigation">
					<BrandMenu
						isMobile={isMobile()}
						isMenuOpen={isMenuOpen()}
						onToggleMobile={() => setIsMenuOpen((open) => !open)}
					/>

					<div class="navbar-center">
						<div class="navbar-divider" />
						<DesktopNav />
						<div class="navbar-divider" />
					</div>

					<div class="navbar-right">
						<Link to={ROUTES.games} class="navbar-play-button">
							Play
						</Link>
					</div>
				</nav>
			</header>

			<MobileMenu
				isMenuOpen={isMenuOpen()}
				onClose={() => setIsMenuOpen(false)}
			/>
		</>
	);
}

function DesktopNav() {
	const location = useLocation();

	return (
		<nav aria-label="Desktop navigation">
			<ul class="desktop-nav-list">
				<For each={NAV_LINKS}>
					{(link) => {
						const isActive = createMemo(
							() => location().pathname === link.href,
						);

						return (
							<li>
								<Link
									to={link.href}
									class={cn("navbar-link", isActive() && "is-active")}
									aria-current={isActive() ? "page" : undefined}
								>
									{link.label}
									<span class="navbar-link-underline" />
								</Link>
							</li>
						);
					}}
				</For>
			</ul>
		</nav>
	);
}
