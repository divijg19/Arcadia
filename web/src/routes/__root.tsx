import {
	createRootRouteWithContext,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/solid-router";
import { lazy, Show, Suspense } from "solid-js";
import { HydrationScript } from "solid-js/web";
import favicon from "~/assets/favicon.svg?url";
import CinematicCursor from "~/components/effects/CinematicCursor";
import { FooterInfo } from "~/components/layout/SiteFooter";
import Navbar from "~/components/nav/FloatingPillNav";
import { absoluteUrl, SITE_NAME } from "~/lib/site";
import indexCss from "../index.css?url";

// Lazy load DevTools only in development
const TanStackRouterDevtools = lazy(() =>
	import("@tanstack/solid-router-devtools").then((mod) => ({
		default: mod.TanStackRouterDevtools,
	})),
);

export const Route = createRootRouteWithContext()({
	head: () => ({
		title: "Arcadia // Digital Atelier",
		meta: [
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{ name: "theme-color", content: "#0c0c0c" },
			{ property: "og:type", content: "website" },
			{ property: "og:site_name", content: SITE_NAME },
			{ property: "og:image", content: absoluteUrl("/og.png") },
			{ property: "og:image:width", content: "1200" },
			{ property: "og:image:height", content: "630" },
			{ property: "og:image:alt", content: "Arcadia // Digital Atelier" },
			{ name: "twitter:card", content: "summary_large_image" },
			{ name: "twitter:image", content: absoluteUrl("/og.png") },
		],
		links: [
			{ rel: "stylesheet", href: indexCss },
			{
				rel: "icon",
				type: "image/svg+xml",
				href: favicon,
			},
		],
	}),
	shellComponent: RootComponent,
	errorComponent: RootError,
	notFoundComponent: RootNotFound,
});

function RootError(props: { error: Error }) {
	return (
		<main class="atelier-page">
			<h1 class="type-soul">SIGNAL LOST</h1>
			<p class="type-math">{props.error.message}</p>
			<a class="navbar-link" href={import.meta.env.BASE_URL}>
				Return home
			</a>
		</main>
	);
}

function RootNotFound() {
	return (
		<main class="atelier-page">
			<h1 class="type-soul">OUT OF BOUNDS</h1>
			<p class="type-math">This page is not part of the atelier.</p>
			<a class="navbar-link" href={import.meta.env.BASE_URL}>
				Return home
			</a>
		</main>
	);
}

function RootComponent() {
	return (
		<html lang="en">
			<head>
				<HydrationScript />
				<HeadContent />
			</head>
			<body class="arcadia-body">
				<Suspense>
					<Navbar />
					<CinematicCursor />
					<div class="site-frame">
						<Outlet />
					</div>
					<FooterInfo />
					<Show when={import.meta.env.DEV}>
						<TanStackRouterDevtools />
					</Show>
				</Suspense>
				<Scripts />
			</body>
		</html>
	);
}
