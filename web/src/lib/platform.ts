export type ReleaseOs = "linux" | "macos" | "windows";
export type ReleaseArch = "x64" | "arm64";

export type ReleaseAsset = {
	os: ReleaseOs;
	arch: ReleaseArch;
	label: string;
	url: string;
};

export type Platform = {
	os: ReleaseOs | "unknown";
	arch: ReleaseArch | "unknown";
};

type NavigatorLike = {
	userAgentData?: { platform?: string; architecture?: string };
	platform?: string;
	userAgent?: string;
};

export const OS_LABELS: Record<ReleaseOs, string> = {
	linux: "Linux",
	macos: "macOS",
	windows: "Windows",
};

export function detectPlatform(nav: NavigatorLike): Platform {
	const source = [nav.userAgentData?.platform, nav.platform, nav.userAgent]
		.filter(Boolean)
		.join(" ")
		.toLowerCase();

	const os: Platform["os"] = /win/.test(source)
		? "windows"
		: /mac|iphone|ipad/.test(source)
			? "macos"
			: /linux|android|x11/.test(source)
				? "linux"
				: "unknown";

	const archSource =
		`${nav.userAgentData?.architecture ?? ""} ${source}`.toLowerCase();
	const arch: Platform["arch"] = /arm|aarch64/.test(archSource)
		? "arm64"
		: /x86|amd64|x64|win64|wow64/.test(archSource)
			? "x64"
			: "unknown";

	return { os, arch };
}

export function availableOs(assets: readonly ReleaseAsset[]): ReleaseOs[] {
	return [...new Set(assets.map((asset) => asset.os))];
}

/** Pick the asset for the detected architecture, optionally for a chosen OS. */
export function pickAsset(
	assets: readonly ReleaseAsset[],
	platform: Platform,
	selectedOs?: ReleaseOs,
): ReleaseAsset | undefined {
	if (assets.length === 0) return undefined;
	const os =
		selectedOs ?? (platform.os === "unknown" ? assets[0]?.os : platform.os);
	const forOs = assets.filter((asset) => asset.os === os);
	const pool = forOs.length > 0 ? forOs : assets;

	return (
		pool.find((asset) => asset.arch === platform.arch) ??
		pool.find((asset) => asset.arch === "x64") ??
		pool[0]
	);
}
