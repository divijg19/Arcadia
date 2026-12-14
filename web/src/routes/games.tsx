import { createFileRoute } from "@tanstack/solid-router";
import GamesEditorial from "~/components/pages/GamesEditorial";
import { routeHead } from "~/lib/site";

export const Route = createFileRoute("/games")({
	component: GamesRoute,
	head: () =>
		routeHead({
			title: "Playground // Arcadia",
			description:
				"Browser games from the Arcadia playground: Astra-Naught, Verdant Descent, and Babylon Estate.",
			path: "/games",
		}),
});

function GamesRoute() {
	return <GamesEditorial />;
}
