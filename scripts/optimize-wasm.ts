import { createHash } from "node:crypto";
import {
	chmodSync,
	existsSync,
	mkdirSync,
	renameSync,
	statSync,
	writeFileSync,
} from "node:fs";
import { arch, homedir, platform } from "node:os";
import { join, resolve } from "node:path";

const BINARYEN_VERSION = "version_134.a";
const ARCHIVE = `binaryen-${BINARYEN_VERSION}-x86_64-linux.tar.gz`;
const ARCHIVE_SHA256 =
	"1d36402f83ccef82f7d53ed5cc4a1f55b73b4e9e141e469397cdcdc33d46f6dd";
const DOWNLOAD_URL = `https://github.com/WebAssembly/binaryen/releases/download/${BINARYEN_VERSION}/${ARCHIVE}`;

const input = resolve(
	process.argv[2] ?? "packages/arcadia-rs/pkg/arcadia_rs_bg.wasm",
);
if (!existsSync(input)) {
	console.error(`Missing WASM input: ${input}. Build it with wasm-pack first.`);
	process.exit(1);
}

const cacheRoot = join(
	homedir(),
	".cache",
	"arcadia",
	"binaryen",
	BINARYEN_VERSION,
);
const cachedBinary = join(
	cacheRoot,
	`binaryen-${BINARYEN_VERSION}`,
	"bin",
	"wasm-opt",
);

async function downloadBinaryen(archivePath: string) {
	const response = await fetch(DOWNLOAD_URL);
	if (!response.ok) {
		throw new Error(`Binaryen download failed: HTTP ${response.status}`);
	}
	const bytes = new Uint8Array(await response.arrayBuffer());
	writeFileSync(archivePath, bytes);

	const digest = createHash("sha256").update(bytes).digest("hex");
	if (digest !== ARCHIVE_SHA256) {
		throw new Error(`Binaryen checksum mismatch: ${digest}`);
	}

	const extract = Bun.spawnSync({
		cmd: ["tar", "-xzf", archivePath, "-C", cacheRoot],
	});
	if (extract.exitCode !== 0) {
		throw new Error(`Failed to extract Binaryen: ${extract.stderr.toString()}`);
	}
	chmodSync(cachedBinary, 0o755);
}

let wasmOpt = process.env.WASM_OPT;
if (!wasmOpt) {
	if (existsSync(cachedBinary)) {
		wasmOpt = cachedBinary;
	} else {
		if (platform() !== "linux" || arch() !== "x64") {
			console.error(
				"No wasm-opt available. Install Binaryen or set WASM_OPT to its path.",
			);
			process.exit(1);
		}
		const archivePath = join(cacheRoot, ARCHIVE);
		mkdirSync(cacheRoot, { recursive: true });
		console.log(`Downloading Binaryen ${BINARYEN_VERSION}...`);
		await downloadBinaryen(archivePath);
		wasmOpt = cachedBinary;
	}
}

const before = statSync(input).size;
const output = `${input}.opt.wasm`;
const result = Bun.spawnSync({
	cmd: [wasmOpt, "-O", input, "-o", output],
});

if (result.exitCode !== 0) {
	console.error(result.stderr.toString());
	console.error(
		"wasm-opt failed. The wasm may use features this Binaryen cannot parse.",
	);
	process.exit(result.exitCode ?? 1);
}

const after = statSync(output).size;
renameSync(output, input);
const saved = ((1 - after / before) * 100).toFixed(1);
console.log(`wasm-opt -O: ${before} -> ${after} bytes (-${saved}%)`);
