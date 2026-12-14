import { createFileRoute } from "@tanstack/solid-router";
import ReleasesEditorial from "~/components/pages/ReleasesEditorial";
import { routeHead } from "~/lib/site";

export const Route = createFileRoute("/releases")({
	component: ReleasesRoute,
	head: () =>
		routeHead({
			title: "Releases // Arcadia",
			description:
				"Installable releases from the Arcadia studio: Swapchess, Grimoire, and Ashveil.",
			path: "/releases",
		}),
});

function ReleasesRoute() {
	return <ReleasesEditorial />;
}
