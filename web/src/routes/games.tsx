import { createFileRoute } from "@tanstack/solid-router";
import GamesEditorial from "~/components/pages/GamesEditorial";

export const Route = createFileRoute("/games")({
	component: GamesRoute,
	head: () => ({
		title: "Games // Arcadia",
		meta: [
			{
				name: "description",
				content:
					"Browser games from the Arcadia playground: Astra-Naught, Verdant Descent, and Babylon Estate.",
			},
		],
	}),
});

function GamesRoute() {
	return <GamesEditorial />;
}
