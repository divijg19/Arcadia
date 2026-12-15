import { expect, test } from "bun:test";
import { BRANDS, GATEWAY_READY, resolveBrandHref } from "./brands";

test("verse falls back to its Worker until the gateway is ready", () => {
	const verse = BRANDS.find((brand) => brand.id === "verse");
	if (!verse?.fallback) throw new Error("missing verse brand");
	expect(resolveBrandHref(verse, false)).toBe(verse.fallback);
	expect(resolveBrandHref(verse, true)).toBe(verse.href);
	if (GATEWAY_READY) expect(resolveBrandHref(verse)).toBe(verse.href);
});

test("only operational portfolios are listed", () => {
	const ids = BRANDS.map((brand) => brand.id);
	expect(ids).toEqual(["lys", "verse"]);
	expect(ids).not.toContain("arcadia");
	expect(ids).not.toContain("exegesis");
	expect(ids).not.toContain("iris");
});
