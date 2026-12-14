import { createFileRoute } from "@tanstack/solid-router";
import EnginesEditorial from "~/components/pages/EnginesEditorial";
import { routeHead } from "~/lib/site";

export const Route = createFileRoute("/engines")({
	component: EnginesRoute,
	head: () =>
		routeHead({
			title: "Engines // Arcadia",
			description:
				"The Arcadia engine family: Arcadia, Lunaria, Gladiolus, and the incoming fourth engine.",
			path: "/engines",
		}),
});

function EnginesRoute() {
	return <EnginesEditorial />;
}
