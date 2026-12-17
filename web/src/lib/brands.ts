export type BrandEntry = {
	id: string;
	name: string;
	href: string;
	note: string;
	fallback?: string;
};

/** Flip once the divijganjoo.me gateway routes every portfolio subpath. */
export const GATEWAY_READY = true;

/**
 * Portfolio entrypoints. Exegesis and Iris stay out until they are operational,
 * and the private authoring application is never listed.
 */
export const BRANDS: readonly BrandEntry[] = [
	{
		id: "lys",
		name: "Lys",
		href: "https://divijganjoo.me/",
		note: "Development",
	},
	{
		id: "verse",
		name: "Verse",
		href: "https://divijganjoo.me/verse",
		note: "Literary",
		fallback: "https://verse.divijganjoo2003.workers.dev/verse",
	},
];

/** Use the Worker origin until the gateway is live. */
export function resolveBrandHref(
	brand: BrandEntry,
	gatewayReady = GATEWAY_READY,
): string {
	if (!gatewayReady && brand.fallback) return brand.fallback;
	return brand.href;
}
