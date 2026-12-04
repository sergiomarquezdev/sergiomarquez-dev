import type { MarkdownInstance } from "astro";

/** Frontmatter every article in `src/data/blog/` must have. */
export interface PostFrontmatter {
	title: string;
	description: string;
	/** ISO date (YYYY-MM-DD), for `<time datetime>` and the JSON-LD */
	published: string;
	/** The same date as readers see it, e.g. "4 de diciembre de 2026" */
	publishedLabel: string;
	/** ISO date of the measurement the article reports */
	measured: string;
	measuredLabel: string;
	/** Who designed the measurement and who drafted the text, shown under the article */
	authorship: string;
}

export type PostModule = MarkdownInstance<Record<string, unknown>>;

export interface Post {
	slug: string;
	frontmatter: PostFrontmatter;
	Content: PostModule["Content"];
}

const REQUIRED_FIELDS = [
	"title",
	"description",
	"published",
	"publishedLabel",
	"measured",
	"measuredLabel",
	"authorship",
] as const satisfies readonly (keyof PostFrontmatter)[];

const DATE_FIELDS = ["published", "measured"] as const satisfies readonly (keyof PostFrontmatter)[];

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Articles from `import.meta.glob("…/blog/*.md", { eager: true })`, newest
 * first. The slug is the file name. A missing or empty field, or a date that
 * is not YYYY-MM-DD, fails the build instead of rendering "undefined".
 */
export function toPosts(modules: Record<string, PostModule>): Post[] {
	const posts = Object.entries(modules).map(([path, module]): Post => {
		const slug = path.slice(path.lastIndexOf("/") + 1).replace(/\.md$/, "");
		const raw = module.frontmatter;

		const missing = REQUIRED_FIELDS.filter((field) => {
			const value = raw[field];
			return typeof value !== "string" || value.trim() === "";
		});
		if (missing.length > 0) {
			throw new Error(`Blog article ${slug}: missing frontmatter ${missing.join(", ")}`);
		}

		const frontmatter = raw as unknown as PostFrontmatter;
		const badDates = DATE_FIELDS.filter((field) => !ISO_DATE.test(frontmatter[field]));
		if (badDates.length > 0) {
			throw new Error(`Blog article ${slug}: ${badDates.join(", ")} must be YYYY-MM-DD`);
		}

		return { slug, frontmatter, Content: module.Content };
	});

	return posts.sort(
		(a, b) =>
			b.frontmatter.published.localeCompare(a.frontmatter.published) ||
			a.slug.localeCompare(b.slug),
	);
}
