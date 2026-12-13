import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";

const pairs = [
	["playground/astra-naught", "templates/spinfall-arena"],
	["playground/verdant-descent", "templates/downleaf"],
	["playground/babylon-estate", "templates/cipher-room"],
] as const;

async function sourceFiles(dir: string): Promise<string[]> {
	const entries = await readdir(dir, { withFileTypes: true });
	const files: string[] = [];
	for (const entry of entries) {
		if (entry.name === "node_modules") continue;
		const path = join(dir, entry.name);
		if (entry.isDirectory()) files.push(...(await sourceFiles(path)));
		else if (entry.name !== "package.json") files.push(path);
	}
	return files;
}

const failures: string[] = [];
for (const [playground, template] of pairs) {
	const playgroundFiles = await sourceFiles(join(playground, "src"));
	const templateFiles = await sourceFiles(join(template, "src"));
	const names = new Set([
		...playgroundFiles.map((file) => relative(join(playground, "src"), file)),
		...templateFiles.map((file) => relative(join(template, "src"), file)),
	]);
	for (const name of names) {
		const a = join(playground, "src", name);
		const b = join(template, "src", name);
		try {
			const [left, right] = await Promise.all([readFile(a), readFile(b)]);
			if (!left.equals(right)) failures.push(`${a} differs from ${b}`);
		} catch {
			failures.push(
				`${name} exists in only one of ${playground} and ${template}`,
			);
		}
	}
}

if (failures.length > 0) {
	console.error(`Game sources have drifted:\n${failures.join("\n")}`);
	process.exit(1);
}
console.log(`Game sources match their templates (${pairs.length} pairs).`);
