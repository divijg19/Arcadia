export type GameRelease = {
	title: string;
	version: string;
	platforms: readonly string[];
	blurb: string;
	href: string;
};

/** Curated installable releases. Playable browser builds live on the games page. */
export const RELEASES: readonly GameRelease[] = [
	{
		title: "Swapchess",
		version: "v1.0.0",
		platforms: ["Linux", "macOS", "Windows"],
		blurb: "A chess variant written in Go, released as native builds.",
		href: "https://github.com/divijg19/Swapchess/releases/tag/v1.0.0",
	},
	{
		title: "Grimoire",
		version: "v0.2.1",
		platforms: ["Linux", "macOS", "Windows"],
		blurb:
			"An RPG built around a persistent key-value world with a TUI and CLI.",
		href: "https://github.com/divijg19/Grimoire/releases/tag/v0.2.1",
	},
	{
		title: "Ashveil",
		version: "v0.9.0",
		platforms: ["Love2D"],
		blurb: "An isometric dungeon-crawler JRPG made with Love2D and Lunaria.",
		href: "https://github.com/divijg19/Ashveil/releases/tag/v0.9.0",
	},
];
