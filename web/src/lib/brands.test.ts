import { expect, test } from "bun:test";
import { BRANDS, resolveBrandHref } from "./brands";

test("verse prefers the gateway and keeps a slashless Worker fallback", () => {
	const verse = BRANDS.find((brand) => brand.id === "verse");
	if (!verse?.fallback) throw new Error("missing verse brand");
	expect(verse.href).toBe("https://divijganjoo.me/verse");
	expect(verse.fallback).toBe(
		"https://verse.divijganjoo2003.workers.dev/verse",
	);
	expect(verse.href.endsWith("/")).toBe(false);
	expect(verse.fallback.endsWith("/")).toBe(false);
	expect(resolveBrandHref(verse)).toBe(verse.href);
	expect(resolveBrandHref(verse, false)).toBe(verse.fallback);
});

test("only operational portfolios are listed", () => {
	const ids = BRANDS.map((brand) => brand.id);
	expect(ids).toEqual(["lys", "verse"]);
	expect(ids).not.toContain("arcadia");
	expect(ids).not.toContain("exegesis");
	expect(ids).not.toContain("iris");
});
