import { existsSync, mkdirSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";

/**
 * Cloudflare serves the static asset root at the origin root, while the app is
 * mounted under /Arcadia. Move the emitted client assets under that prefix so
 * the URLs in the HTML resolve on the deployed Worker.
 */
const repoRoot = join(import.meta.dir, "..");
const assetsRoot = join(
	repoRoot,
	"web/.cloudflare/output/v1/workers/default/assets",
);
const source = join(assetsRoot, "assets");
const destination = join(assetsRoot, "Arcadia/assets");

if (existsSync(source) && existsSync(destination)) {
	console.error(`Both ${source} and ${destination} exist; refusing to merge.`);
	process.exit(1);
}

if (existsSync(source)) {
	mkdirSync(dirname(destination), { recursive: true });
	renameSync(source, destination);
	console.log("Moved client assets under /Arcadia.");
} else if (existsSync(destination)) {
	console.log("Client assets already under /Arcadia; nothing to do.");
} else {
	console.error(
		`No client assets found at ${source}. Build the web app first.`,
	);
	process.exit(1);
}
