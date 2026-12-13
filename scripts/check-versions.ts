import { readFile } from "node:fs/promises";

const tag = process.argv[2] ?? process.env.GITHUB_REF_NAME;
if (!tag?.startsWith("v")) {
	console.error("Expected a v* release tag.");
	process.exit(1);
}

const expected = tag.slice(1);
const arcadiaTs = JSON.parse(
	await readFile("packages/arcadia-ts/package.json", "utf8"),
).version as string;
const cargoToml = await readFile("packages/arcadia-rs/Cargo.toml", "utf8");
const arcadiaRs = cargoToml.match(/^version = "([^"]+)"/m)?.[1];

const failures: string[] = [];
for (const [name, actual] of [
	["arcadia-ts", arcadiaTs],
	["arcadia-rs", arcadiaRs],
] as const) {
	if (actual !== expected) {
		failures.push(`${name} is ${actual ?? "unversioned"}, tag is ${expected}`);
	}
}

if (failures.length > 0) {
	console.error(failures.join("\n"));
	process.exit(1);
}
console.log(`Tag ${tag} matches both engine package versions.`);
