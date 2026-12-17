import { createFileRoute } from "@tanstack/solid-router";
import IntrigueEditorial from "~/components/pages/IntrigueEditorial";
import { routeHead } from "~/lib/site";

export const Route = createFileRoute("/intrigue")({
	component: IntrigueRoute,
	head: () =>
		routeHead({
			title: "Intrigue // Arcadia",
			description:
				"The systems, experiments, and ventures behind Arcadia: browser engines, open-source work, and portfolio projects.",
			path: "/intrigue",
		}),
});

function IntrigueRoute() {
	return <IntrigueEditorial />;
}
