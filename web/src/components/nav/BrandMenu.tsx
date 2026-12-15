import { createSignal, For, onCleanup, onMount } from "solid-js";
import { BRANDS, resolveBrandHref } from "~/lib/brands";
import { cn } from "~/lib/utils";

export default function BrandMenu(props: {
	isMobile: boolean;
	isMenuOpen: boolean;
	onToggleMobile: () => void;
}) {
	const [isBrandOpen, setIsBrandOpen] = createSignal(false);
	let menuRef: HTMLDivElement | undefined;
	let buttonRef: HTMLButtonElement | undefined;

	const expanded = () => (props.isMobile ? props.isMenuOpen : isBrandOpen());

	onMount(() => {
		const handlePointerDown = (event: PointerEvent) => {
			if (menuRef && !menuRef.contains(event.target as Node)) {
				setIsBrandOpen(false);
			}
		};
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape" && isBrandOpen()) {
				setIsBrandOpen(false);
				buttonRef?.focus();
			}
		};
		document.addEventListener("pointerdown", handlePointerDown);
		window.addEventListener("keydown", handleKeyDown);
		onCleanup(() => {
			document.removeEventListener("pointerdown", handlePointerDown);
			window.removeEventListener("keydown", handleKeyDown);
		});
	});

	return (
		<div ref={menuRef} class="navbar-left brand-menu">
			<button
				ref={buttonRef}
				type="button"
				class="navbar-brand"
				aria-expanded={expanded()}
				aria-controls={props.isMobile ? "mobile-navigation" : "brand-dropdown"}
				onClick={() => {
					if (props.isMobile) {
						setIsBrandOpen(false);
						props.onToggleMobile();
					} else {
						setIsBrandOpen((open) => !open);
					}
				}}
			>
				Arcadia
				<span
					class="brand-icon"
					aria-hidden="true"
					style={{
						transform: expanded() ? "rotate(180deg)" : "rotate(0deg)",
					}}
				>
					<svg
						viewBox="0 0 12 12"
						width="10"
						height="10"
						fill="none"
						aria-hidden="true"
					>
						<path
							d="M2.5 4.5 6 8l3.5-3.5"
							stroke="currentColor"
							stroke-width="1.2"
							stroke-linecap="round"
							stroke-linejoin="round"
						/>
					</svg>
				</span>
			</button>
			<div
				id="brand-dropdown"
				class={cn("brand-dropdown", isBrandOpen() && "is-open")}
				aria-hidden={!isBrandOpen()}
				inert={!isBrandOpen()}
			>
				<BrandList onNavigate={() => setIsBrandOpen(false)} />
			</div>
		</div>
	);
}

function BrandList(props: { onNavigate?: () => void }) {
	return (
		<div class="brand-groups">
			<div class="brand-group">
				<p class="brand-group-label">Other portfolios</p>
				<ul class="brand-group-list">
					<For each={BRANDS}>
						{(brand) => (
							<li>
								<a
									class="brand-link"
									href={resolveBrandHref(brand)}
									onClick={props.onNavigate}
								>
									<span>{brand.name}</span>
									<span class="brand-note">{brand.note}</span>
								</a>
							</li>
						)}
					</For>
					<li class="brand-link brand-link-muted">
						<span>More portfolios</span>
						<span class="brand-note">soon</span>
					</li>
				</ul>
			</div>
		</div>
	);
}
