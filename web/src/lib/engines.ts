export type EngineChild = {
	id: string;
	name: string;
	stack: string;
	copy: string;
	href: string;
	notes: readonly string[];
	layers: readonly string[];
};

export type EngineEntry = {
	id: string;
	name: string;
	stack: string;
	tag: string;
	copy: string;
	accent: readonly [number, number, number];
	seed: number;
	notes: readonly string[];
	layers: readonly string[];
	href?: string;
	children?: readonly EngineChild[];
	comingSoon?: boolean;
};

export const ENGINES = [
	{
		id: "arcadia",
		name: "Arcadia",
		stack: "Rust + TypeScript + WASM",
		tag: "Browser game engine",
		copy: "A small 2D engine for arcade-scale browser games, pairing deterministic Rust simulation with a TypeScript and PixiJS runtime.",
		href: "https://github.com/divijg19/Arcadia",
		accent: [217, 92, 20],
		seed: 0.8,
		notes: ["scope // arcade", "bridge // wasm", "simulation // deterministic"],
		layers: ["TypeScript runtime", "WASM bridge", "Rust ECS"],
		children: [
			{
				id: "arcadia-wasm",
				name: "Arcadia WASM",
				stack: "WebAssembly",
				copy: "The compiled simulation module loaded by the browser, with zero-copy views over its memory.",
				href: "https://github.com/divijg19/Arcadia/tree/main/packages/arcadia-rs",
				notes: [
					"target // wasm32",
					"bridge // wasm-bindgen",
					"buffers // zero-copy",
				],
				layers: ["wasm32 target", "wasm-bindgen", "zero-copy buffers"],
			},
			{
				id: "arcadia-rs",
				name: "Arcadia RS",
				stack: "Rust",
				copy: "The ECS simulation: fixed-step physics, collision layers, seeded randomness, and binary world snapshots.",
				href: "https://github.com/divijg19/Arcadia/tree/main/packages/arcadia-rs",
				notes: ["ecs // hecs", "tick // 60 hz", "snapshots // postcard"],
				layers: ["hecs ECS", "systems", "postcard snapshots"],
			},
			{
				id: "arcadia-ts",
				name: "Arcadia TS",
				stack: "TypeScript",
				copy: "The browser runtime: game loop, input, audio, and the PixiJS renderer.",
				href: "https://github.com/divijg19/Arcadia/tree/main/packages/arcadia-ts",
				notes: [
					"loop // fixed step",
					"renderer // pixi",
					"input // keyboard / pointer",
				],
				layers: ["game loop", "input / audio", "PixiJS renderer"],
			},
		],
	},
	{
		id: "lunaria",
		name: "Lunaria",
		stack: "Lua + Love2D",
		tag: "Prototyping engine",
		copy: "A Love2D prototyping engine and Lua playground for procedural worlds, fast mechanics, and atmospheric RPGs.",
		href: "https://github.com/divijg19/Lunaria",
		accent: [224, 229, 236],
		seed: 1.1,
		notes: ["runtime // love2d", "scripting // lua", "worlds // procedural"],
		layers: ["Lua", "Love2D"],
	},
	{
		id: "gladiolus",
		name: "Gladiolus",
		stack: "Rust + LuaJIT + C/C++",
		tag: "Tactical engine",
		copy: "A hybrid tactical-RPG engine pairing a Rust core with LuaJIT scripting and mature C/C++ libraries through FFI.",
		href: "https://github.com/divijg19/Gladiolus",
		accent: [74, 107, 140],
		seed: 1.45,
		notes: ["core // rust", "scripting // luajit", "ffi // c/c++"],
		layers: ["LuaJIT", "Rust core", "C/C++ FFI"],
	},
	{
		id: "next-engine",
		name: "Coming Soon",
		stack: "Untitled",
		tag: "Incoming",
		copy: "A fourth engine is in the works.",
		accent: [150, 150, 150],
		seed: 1.8,
		notes: ["status // incoming"],
		layers: ["incoming"],
		comingSoon: true,
	},
] as const satisfies readonly EngineEntry[];

export const ENGINE_LIST: readonly EngineEntry[] = ENGINES;

export const ALL_ENGINE_ENTRIES: readonly (EngineEntry | EngineChild)[] =
	ENGINE_LIST.flatMap((engine) => [engine, ...(engine.children ?? [])]);
