import { createFileRoute } from "@tanstack/solid-router";
import ImmersiveHero from "~/components/home/ImmersiveHero";
import { routeHead } from "~/lib/site";

export const Route = createFileRoute("/")({
	component: HomeRoute,
	head: () =>
		routeHead({
			title: "Arcadia // Digital Atelier",
			description:
				"Arcadia is a game development portfolio and technical showcase built on a small Rust and TypeScript browser engine.",
			path: "/",
		}),
});

function HomeRoute() {
	return <ImmersiveHero />;
}
