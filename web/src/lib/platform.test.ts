import { expect, test } from "bun:test";
import type { ReleaseAsset } from "./platform";
import { availableOs, detectPlatform, pickAsset } from "./platform";

const assets: readonly ReleaseAsset[] = [
	{ os: "linux", arch: "x64", label: "Linux x64", url: "/linux-x64" },
	{ os: "linux", arch: "arm64", label: "Linux arm64", url: "/linux-arm64" },
	{ os: "macos", arch: "x64", label: "macOS x64", url: "/mac-x64" },
	{ os: "macos", arch: "arm64", label: "macOS arm64", url: "/mac-arm64" },
	{ os: "windows", arch: "x64", label: "Windows x64", url: "/win-x64" },
];

test("detects the OS and architecture from the navigator", () => {
	expect(
		detectPlatform({
			platform: "Win32",
			userAgent: "Windows NT 10.0; Win64; x64",
		}),
	).toEqual({ os: "windows", arch: "x64" });
	expect(
		detectPlatform({
			userAgentData: { platform: "macOS", architecture: "arm" },
		}),
	).toEqual({ os: "macos", arch: "arm64" });
	expect(detectPlatform({ platform: "Linux x86_64" })).toEqual({
		os: "linux",
		arch: "x64",
	});
	expect(detectPlatform({})).toEqual({ os: "unknown", arch: "unknown" });
});

test("picks the asset matching the detected architecture", () => {
	expect(pickAsset(assets, { os: "macos", arch: "arm64" })?.url).toBe(
		"/mac-arm64",
	);
	expect(pickAsset(assets, { os: "macos", arch: "unknown" })?.url).toBe(
		"/mac-x64",
	);
	expect(pickAsset(assets, { os: "unknown", arch: "unknown" })?.url).toBe(
		"/linux-x64",
	);
});

test("honours an explicitly selected OS", () => {
	expect(
		pickAsset(assets, { os: "linux", arch: "arm64" }, "windows")?.url,
	).toBe("/win-x64");
});

test("lists only the OSes that have assets", () => {
	expect(availableOs(assets)).toEqual(["linux", "macos", "windows"]);
	expect(pickAsset([], { os: "linux", arch: "x64" })).toBeUndefined();
});
