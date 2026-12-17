export const ROUTES = {
	home: "/",
	intrigue: "/intrigue",
	games: "/games",
	releases: "/releases",
	engines: "/engines",
} as const;

export const NAV_LINKS = [
	{ label: "Home", href: ROUTES.home },
	{ label: "Intrigue", href: ROUTES.intrigue },
	{ label: "Engines", href: ROUTES.engines },
	{ label: "Releases", href: ROUTES.releases },
] as const;
