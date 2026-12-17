import type { ReleaseAsset } from "./platform";

export type GameRelease = {
	title: string;
	version: string;
	blurb: string;
	sourceUrl: string;
	downloadUrl?: string;
	assets: readonly ReleaseAsset[];
};

const download = (repo: string, tag: string, asset: string) =>
	`https://github.com/divijg19/${repo}/releases/download/${tag}/${asset}`;

/** Curated installable releases. Playable browser builds live on the games page. */
export const RELEASES = [
	{
		title: "Swapchess",
		version: "v1.0.0",
		blurb: "A chess variant written in Go, released as native builds.",
		sourceUrl: "https://github.com/divijg19/Swapchess/releases/tag/v1.0.0",
		assets: [
			{
				os: "linux",
				arch: "x64",
				label: "Linux x64",
				url: download(
					"Swapchess",
					"v1.0.0",
					"swapchess_v1.0.0_linux_amd64.tar.gz",
				),
			},
			{
				os: "linux",
				arch: "arm64",
				label: "Linux arm64",
				url: download(
					"Swapchess",
					"v1.0.0",
					"swapchess_v1.0.0_linux_arm64.tar.gz",
				),
			},
			{
				os: "macos",
				arch: "x64",
				label: "macOS Intel",
				url: download(
					"Swapchess",
					"v1.0.0",
					"swapchess_v1.0.0_darwin_amd64.tar.gz",
				),
			},
			{
				os: "macos",
				arch: "arm64",
				label: "macOS Apple Silicon",
				url: download(
					"Swapchess",
					"v1.0.0",
					"swapchess_v1.0.0_darwin_arm64.tar.gz",
				),
			},
			{
				os: "windows",
				arch: "x64",
				label: "Windows x64",
				url: download(
					"Swapchess",
					"v1.0.0",
					"swapchess_v1.0.0_windows_amd64.zip",
				),
			},
		],
	},
	{
		title: "Grimoire",
		version: "v0.2.1",
		blurb:
			"An RPG built around a persistent key-value world with a TUI and CLI.",
		sourceUrl: "https://github.com/divijg19/Grimoire/releases/tag/v0.2.1",
		assets: [
			{
				os: "linux",
				arch: "x64",
				label: "Linux x64",
				url: download("Grimoire", "v0.2.1", "grimoire_v0.2.1_linux_amd64"),
			},
			{
				os: "linux",
				arch: "arm64",
				label: "Linux arm64",
				url: download("Grimoire", "v0.2.1", "grimoire_v0.2.1_linux_arm64"),
			},
			{
				os: "macos",
				arch: "x64",
				label: "macOS Intel",
				url: download("Grimoire", "v0.2.1", "grimoire_v0.2.1_darwin_amd64"),
			},
			{
				os: "macos",
				arch: "arm64",
				label: "macOS Apple Silicon",
				url: download("Grimoire", "v0.2.1", "grimoire_v0.2.1_darwin_arm64"),
			},
			{
				os: "windows",
				arch: "x64",
				label: "Windows x64",
				url: download(
					"Grimoire",
					"v0.2.1",
					"grimoire_v0.2.1_windows_amd64.exe",
				),
			},
		],
	},
	{
		title: "Ashveil",
		version: "v0.9.0",
		blurb: "An isometric dungeon-crawler JRPG made with Love2D and Lunaria.",
		sourceUrl: "https://github.com/divijg19/Ashveil/releases/tag/v0.9.0",
		downloadUrl: download("Ashveil", "v0.9.0", "Ashveil-v0.9.0.love"),
		assets: [],
	},
] as const satisfies readonly GameRelease[];
