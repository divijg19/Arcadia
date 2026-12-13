import { createFileRoute } from "@tanstack/solid-router";
import EnginesEditorial from "~/components/pages/EnginesEditorial";

export const Route = createFileRoute("/engines")({
	component: EnginesRoute,
	head: () => ({
		title: "Engines // Arcadia",
		meta: [
			{
				name: "description",
				content:
					"The Arcadia engine: deterministic Rust simulation in WebAssembly with a TypeScript and PixiJS browser runtime.",
			},
		],
	}),
});

function EnginesRoute() {
	return <EnginesEditorial />;
}
