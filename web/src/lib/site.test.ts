import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { absoluteUrl, BASE_PATH, SITE_URL } from "./site";

const publicDir = join(import.meta.dir, "../../public");

test("keeps the deployment subpath for the root", () => {
	expect(SITE_URL).toBe(`https://divijganjoo.me${BASE_PATH}`);
	expect(BASE_PATH).toBe("/arcadia");
	expect(BASE_PATH.endsWith("/")).toBe(false);
	expect(absoluteUrl("/")).toBe(SITE_URL);
});

test("joins route paths without doubling slashes", () => {
	expect(absoluteUrl("/games")).toBe(`${SITE_URL}/games`);
	expect(absoluteUrl("releases")).toBe(`${SITE_URL}/releases`);
});

test("sitemap URLs stay under the deployment path", () => {
	const xml = readFileSync(join(publicDir, "sitemap.xml"), "utf8");
	const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
		(match) => match[1],
	);
	expect(urls).toHaveLength(4);
	for (const url of urls) {
		expect(url === SITE_URL || url?.startsWith(`${SITE_URL}/`)).toBe(true);
	}
});
