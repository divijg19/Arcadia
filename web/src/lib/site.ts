export const SITE_NAME = "Arcadia";
export const SITE_ORIGIN = "https://divijganjoo.me";
export const BASE_PATH = "/arcadia";
export const SITE_URL = `${SITE_ORIGIN}${BASE_PATH}`;

/** Absolute URL for a route, deployed under the /arcadia subpath. */
export function absoluteUrl(path = "/"): string {
	const normalized = path.startsWith("/") ? path : `/${path}`;
	return normalized === "/" ? `${SITE_URL}/` : `${SITE_URL}${normalized}`;
}

/** Shared per-route metadata: title, description, canonical and Open Graph. */
export function routeHead(options: {
	title: string;
	description: string;
	path: string;
}) {
	return {
		title: options.title,
		meta: [
			{ name: "description", content: options.description },
			{ property: "og:title", content: options.title },
			{ property: "og:description", content: options.description },
			{ property: "og:url", content: absoluteUrl(options.path) },
			{ name: "twitter:title", content: options.title },
			{ name: "twitter:description", content: options.description },
		],
		links: [{ rel: "canonical", href: absoluteUrl(options.path) }],
	};
}
