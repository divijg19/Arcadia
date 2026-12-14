export const SITE_NAME = "Arcadia";
export const SITE_URL = "https://divijganjoo.me/Arcadia";

/** Absolute URL for a route, deployed under the /Arcadia subpath. */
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
		],
		links: [{ rel: "canonical", href: absoluteUrl(options.path) }],
	};
}
