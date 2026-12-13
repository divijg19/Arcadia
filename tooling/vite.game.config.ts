import * as path from "node:path";
import { defineConfig } from "vite";
import solid from "vite-plugin-solid";

/** Shared Vite config for the standalone games and starter templates. */
export function gameConfig() {
	const root = process.cwd();
	return defineConfig({
		plugins: [solid()],
		server: {
			fs: {
				allow: [path.resolve(root, "../..")],
			},
		},
		resolve: {
			alias: {
				"arcadia-rs/pkg/arcadia_rs.js": path.resolve(
					root,
					"../../packages/arcadia-rs/pkg/arcadia_rs.js",
				),
				"arcadia-ts": path.resolve(root, "../../packages/arcadia-ts/src"),
			},
		},
		optimizeDeps: {
			include: ["arcadia-rs/pkg/arcadia_rs.js"],
		},
	});
}
