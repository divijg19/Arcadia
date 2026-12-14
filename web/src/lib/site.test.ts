import { expect, test } from "bun:test";
import { absoluteUrl, SITE_URL } from "./site";

test("keeps the deployment subpath for the root", () => {
	expect(absoluteUrl("/")).toBe(`${SITE_URL}/`);
});

test("joins route paths without doubling slashes", () => {
	expect(absoluteUrl("/games")).toBe(`${SITE_URL}/games`);
	expect(absoluteUrl("releases")).toBe(`${SITE_URL}/releases`);
});
