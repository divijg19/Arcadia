import { createFileRoute } from "@tanstack/solid-router";
import ImmersiveHero from "~/components/home/ImmersiveHero";

export const Route = createFileRoute("/")({
	component: HomeRoute,
	head: () => ({
		title: "Arcadia // Digital Atelier",
		meta: [
			{
				name: "description",
				content:
					"Arcadia is a game development portfolio and technical showcase built on a small Rust and TypeScript browser engine.",
			},
		],
	}),
});

function HomeRoute() {
	return <ImmersiveHero />;
}
