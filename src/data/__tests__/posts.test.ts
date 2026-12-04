import { describe, expect, it } from "vitest";
import { type PostModule, toPosts } from "../posts";

const FRONTMATTER = {
	title: "Title",
	description: "Description",
	published: "2026-12-04",
	publishedLabel: "4 de diciembre de 2026",
	measured: "2026-10-18",
	measuredLabel: "18 de octubre de 2026",
	authorship: "Who did what",
};

function post(frontmatter: Record<string, unknown>): PostModule {
	return { frontmatter, Content: () => null } as unknown as PostModule;
}

describe("toPosts", () => {
	it("takes the slug from the file name", () => {
		const [first] = toPosts({ "../../data/blog/inyeccion-correo.md": post(FRONTMATTER) });
		expect(first?.slug).toBe("inyeccion-correo");
		expect(first?.frontmatter.title).toBe("Title");
	});

	it("puts the newest article first, then orders by slug", () => {
		const posts = toPosts({
			"/blog/old.md": post({ ...FRONTMATTER, published: "2026-11-01" }),
			"/blog/b.md": post({ ...FRONTMATTER, published: "2026-12-04" }),
			"/blog/a.md": post({ ...FRONTMATTER, published: "2026-12-04" }),
		});
		expect(posts.map((p) => p.slug)).toEqual(["a", "b", "old"]);
	});

	it("fails on a missing or empty field, naming the article and the fields", () => {
		const { authorship: _, ...withoutAuthorship } = FRONTMATTER;
		expect(() => toPosts({ "/blog/x.md": post({ ...withoutAuthorship, title: " " }) })).toThrow(
			"Blog article x: missing frontmatter title, authorship",
		);
	});

	it("fails on a date that is not YYYY-MM-DD", () => {
		expect(() =>
			toPosts({ "/blog/x.md": post({ ...FRONTMATTER, measured: "18/10/2026" }) }),
		).toThrow("Blog article x: measured must be YYYY-MM-DD");
	});

	it("returns nothing when there are no articles", () => {
		expect(toPosts({})).toEqual([]);
	});
});
