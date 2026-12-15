import * as entrypoint from "@tanstack/solid-start/server-entry" with {
	type: "cf-worker",
};
import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "arcadia-web",
		compatibilityDate: "2025-09-02",
		compatibilityFlags: ["nodejs_compat"],
		entrypoint,
		assets: {
			basePath: "/arcadia",
		},
	},
});
