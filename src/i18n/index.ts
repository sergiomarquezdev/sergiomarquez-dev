export const defaultLocale = "es";
export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];

const ui = {
	es: {
		"seo.title": "Sergio Márquez · Ingeniero backend e IA · Agentes y LLMs",
		"seo.description":
			"Ingeniero backend e IA. Llevo a producción sistemas con LLMs en Google Cloud: asistentes multi-agente con RAG, validación documental y pipelines de datos.",
		"skip.main": "Ir al contenido principal",
		"structured.knowsAbout":
			"Inteligencia Artificial,Machine Learning,LLMs,RAG,Claude Code,Vertex AI,GCP,Python,FastAPI,Backend,Asistentes conversacionales,Búsqueda semántica",
		"og.locale": "es_ES",
		"og.imageAlt": "Sergio Márquez · Ingeniero backend e IA",
		"lang.switch": "English",
		"section.about": "Sobre mí",
		"section.projects": "Proyectos",
		"section.experience": "Experiencia",
		"section.certifications": "Certificaciones y formación",
		"intro.group.blog": "Blog",
		"intro.group.video": "Vídeos",
		"intro.group.profiles": "Perfiles",
		"nav.home": "inicio",
		"nav.menu": "Menú",
		"nav.top": "Volver arriba",
		"intro.projects": "Ver proyectos",
		"projects.all": "Todos",
		"projects.featured": "Proyecto destacado",
		"projects.group.publishing": "Publicación",
		"projects.group.agents": "Agentes",
		"projects.group.tools": "Herramientas",
		"projects.group.games": "Juegos",
		"projects.openSource": "Código abierto",
		"projects.more": "Más proyectos en GitHub",
		"experience.details": "Detalle del puesto",
		"experience.more": "Más sobre este puesto",
		"experience.stack": "Stack",
		"footer.title": "Contacto",
		"notFound.description": "Esta página no existe.",
		"notFound.message": "Esta página no existe o se ha movido.",
		"notFound.cta": "Volver al inicio",
	},
	en: {
		"seo.title": "Sergio Márquez · Backend & AI Engineer · Agents and LLMs",
		"seo.description":
			"Backend & AI engineer. I design and ship LLM systems on Google Cloud: multi-agent assistants with RAG, document validation and data pipelines.",
		"skip.main": "Skip to main content",
		"structured.knowsAbout":
			"Artificial Intelligence,Machine Learning,LLMs,RAG,Claude Code,Vertex AI,GCP,Python,FastAPI,Backend,Conversational assistants,Semantic search",
		"og.locale": "en_US",
		"og.imageAlt": "Sergio Márquez · Backend & AI Engineer",
		"lang.switch": "Español",
		"section.about": "About",
		"section.projects": "Projects",
		"section.experience": "Experience",
		"section.certifications": "Certifications & training",
		"intro.group.blog": "Blog",
		"intro.group.video": "Videos",
		"intro.group.profiles": "Profiles",
		"nav.home": "home",
		"nav.menu": "Menu",
		"nav.top": "Back to top",
		"intro.projects": "View projects",
		"projects.all": "All",
		"projects.featured": "Featured project",
		"projects.group.publishing": "Publishing",
		"projects.group.agents": "Agents",
		"projects.group.tools": "Tools",
		"projects.group.games": "Games",
		"projects.openSource": "Open source",
		"projects.more": "More projects on GitHub",
		"experience.details": "Role details",
		"experience.more": "More about this role",
		"experience.stack": "Stack",
		"footer.title": "Contact",
		"notFound.description": "This page does not exist.",
		"notFound.message": "This page does not exist or has been moved.",
		"notFound.cta": "Back to home",
	},
} as const;

type TranslationKey = keyof (typeof ui)["es"];

export function t(locale: Locale, key: TranslationKey): string {
	return ui[locale][key];
}

function isLocale(value: string | undefined): value is Locale {
	return locales.some((locale) => locale === value);
}

export function getLocale(astroLocale: string | undefined): Locale {
	return isLocale(astroLocale) ? astroLocale : defaultLocale;
}

/** The other site locale (the site has exactly two). */
export function otherLocale(locale: Locale): Locale {
	return locales.find((l) => l !== locale) ?? defaultLocale;
}

/** Root path of a locale: "/" for the default one, "/en/" otherwise. */
export function homePath(locale: Locale): string {
	return locale === defaultLocale ? "/" : `/${locale}/`;
}

// One formatter per locale, built once instead of on every call. Date-only ISO
// strings ("2024-02-01") parse as UTC midnight, so formatting in UTC keeps the
// month from slipping back one when the build machine runs west of Greenwich.
// A date-time without an offset parses as local time; the cv data has none.
const monthYearFormat: Record<Locale, Intl.DateTimeFormat> = {
	es: new Intl.DateTimeFormat("es-ES", { year: "numeric", month: "long", timeZone: "UTC" }),
	en: new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", timeZone: "UTC" }),
};

export function formatDate(dateStr: string, locale: Locale): string {
	// Dates like "2023" (year only) stay as-is
	if (/^\d{4}$/.test(dateStr)) return dateStr;
	const date = new Date(dateStr);
	if (Number.isNaN(date.getTime())) return dateStr;
	return monthYearFormat[locale].format(date);
}
