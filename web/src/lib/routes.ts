export const ROUTES = {
	home: "/",
	games: "/games",
	releases: "/releases",
	engines: "/engines",
} as const;

export const NAV_LINKS = [
	{ label: "Home", href: ROUTES.home },
	{ label: "Releases", href: ROUTES.releases },
	{ label: "Engines", href: ROUTES.engines },
] as const;
