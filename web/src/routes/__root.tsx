import {
	createRootRouteWithContext,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/solid-router";
import { lazy, Show, Suspense } from "solid-js";
import { HydrationScript } from "solid-js/web";
import CinematicCursor from "~/components/effects/CinematicCursor";
import { FloatingFooter } from "~/components/layout/SiteFooter";
import Navbar from "~/components/nav/FloatingPillNav";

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
			{
				name: "description",
				content:
					"Arcadia is a game development portfolio and technical showcase: a browser playground for small games built on a shared Rust and TypeScript engine.",
			},
			{ name: "theme-color", content: "#0c0c0c" },
			{ property: "og:type", content: "website" },
			{ property: "og:title", content: "Arcadia // Digital Atelier" },
			{
				property: "og:description",
				content:
					"A game development portfolio and playground for small browser games built on the Arcadia engine.",
			},
		],
		links: [
			{ rel: "stylesheet", href: indexCss },
			{ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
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
			<a class="navbar-link" href="/">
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
			<a class="navbar-link" href="/">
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
					<FloatingFooter />
					<Show when={import.meta.env.DEV}>
						<TanStackRouterDevtools />
					</Show>
				</Suspense>
				<Scripts />
			</body>
		</html>
	);
}
