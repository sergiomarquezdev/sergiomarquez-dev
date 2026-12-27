import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { locales } from "../../i18n/index";
import {
	type CvData,
	type CvProject,
	displayUrl,
	getChannelGroups,
	getChannels,
	getCv,
	groupByCompany,
	groupProjects,
	PROJECT_GROUPS,
	projectHref,
} from "../cv";

function validateCvStructure(data: CvData) {
	expect(data).toBeDefined();
	expect(typeof data).toBe("object");

	// basics
	expect(data.basics).toBeDefined();
	expect(data.basics.name).toBeDefined();
	expect(typeof data.basics.name).toBe("string");
	expect(data.basics.name.length).toBeGreaterThan(0);
	expect(data.basics.tagline).toBeDefined();
	expect(data.basics.email).toBeDefined();
	expect(data.basics.urls).toBeDefined();
	expect(data.basics.summary).toBeDefined();

	// experience
	expect(Array.isArray(data.experience)).toBe(true);
	expect(data.experience.length).toBeGreaterThan(0);
	for (const entry of data.experience) {
		expect(entry.company).toBeDefined();
		expect(entry.role).toBeDefined();
		expect(entry.period).toBeDefined();
		expect(entry.summary).toBeDefined();
		expect(Array.isArray(entry.highlights)).toBe(true);
	}

	// projects
	expect(Array.isArray(data.projects)).toBe(true);
	expect(data.projects.length).toBeGreaterThan(0);
	for (const project of data.projects) {
		expect(project.name).toBeDefined();
		expect(project.headline).toBeDefined();
		expect(Array.isArray(project.stack)).toBe(true);
	}

	// certifications
	expect(Array.isArray(data.certifications)).toBe(true);
}

describe("cv data loader", () => {
	it("loads Spanish cv via getCv", () => {
		const esData = getCv("es");
		validateCvStructure(esData);
	});

	it("loads English cv via getCv", () => {
		const enData = getCv("en");
		validateCvStructure(enData);
	});

	it("has different content between locales", () => {
		const esData = getCv("es");
		const enData = getCv("en");
		// Tagline should differ between locales
		expect(esData.basics.tagline).not.toBe(enData.basics.tagline);
		// But name and email stay the same
		expect(esData.basics.name).toBe(enData.basics.name);
		expect(esData.basics.email).toBe(enData.basics.email);
	});

	it("shares local project screenshots with localized descriptions", () => {
		const en = getCv("en").projects;
		for (const [i, project] of getCv("es").projects.entries()) {
			const image = project.image;
			const translated = en[i]?.image;
			expect(image?.src).toBe(translated?.src);
			if (!image || !translated) continue;
			expect(existsSync(`public${image.src}`)).toBe(true);
			expect(image.alt.trim()).not.toBe("");
			expect(translated.alt.trim()).not.toBe("");
			expect(translated).toEqual({ ...image, alt: translated.alt });
		}
	});

	it("has structural parity between locales", () => {
		const esData = getCv("es");
		const enData = getCv("en");
		expect(esData.experience.length).toBe(enData.experience.length);
		expect(esData.projects.length).toBe(enData.projects.length);
		expect(esData.certifications.length).toBe(enData.certifications.length);
		// Verify highlight counts match per experience entry
		esData.experience.forEach((entry, i) => {
			expect(entry.highlights.length).toBe(enData.experience[i]?.highlights.length);
		});
	});

	it("optional brand fields exist in both locales when present", () => {
		const es = getCv("es");
		const en = getCv("en");
		expect(!!es.writing).toBe(!!en.writing);
		expect(!!es.basics.headline).toBe(!!en.basics.headline);
		if (es.writing && en.writing) {
			expect(es.writing.channels.length).toBe(en.writing.channels.length);
		}
	});
});

// The loader trusts JSON.parse (no runtime schema), so these tests are the
// safety net that catches typos in cv.es.json / cv.en.json before the build.
describe("cv data validation", () => {
	const VALID_PLATFORMS = ["blog", "youtube", "linkedin", "x", "tiktok", "instagram", "github"];
	const REQUIRED_URLS = [
		"site",
		"linkedin",
		"github",
		"x",
		"youtube",
		"tiktok",
		"instagram",
		"blog",
	] as const;

	/** Collects every key path recursively, including array indices */
	function keyPaths(value: unknown, prefix = ""): string[] {
		if (Array.isArray(value)) {
			return value.flatMap((item, i) => keyPaths(item, `${prefix}[${i}]`));
		}
		if (value !== null && typeof value === "object") {
			return Object.entries(value).flatMap(([key, child]) => {
				const path = prefix ? `${prefix}.${key}` : key;
				return [path, ...keyPaths(child, path)];
			});
		}
		return [];
	}

	it("has recursive key parity between locales", () => {
		const esKeys = keyPaths(getCv("es")).sort();
		const enKeys = keyPaths(getCv("en")).sort();
		expect(esKeys).toEqual(enKeys);
	});

	it("has all required urls as https links", () => {
		for (const locale of locales) {
			const { urls } = getCv(locale).basics;
			for (const key of REQUIRED_URLS) {
				const url = urls[key];
				expect(url, `${locale}: basics.urls.${key} missing`).toBeDefined();
				expect(url?.startsWith("https://"), `${locale}: basics.urls.${key} = ${url}`).toBe(true);
			}
		}
	});

	it("uses only known writing platforms", () => {
		for (const locale of locales) {
			const channels = getCv(locale).writing?.channels ?? [];
			expect(channels.length).toBeGreaterThan(0);
			for (const channel of channels) {
				expect(VALID_PLATFORMS, `${locale}: platform ${channel.platform}`).toContain(
					channel.platform,
				);
			}
		}
	});

	it("resolves every channel to an https link with a label", () => {
		for (const locale of locales) {
			const cv = getCv(locale);
			const channels = getChannels(cv);
			expect(channels.length).toBe(cv.writing?.channels.length);
			for (const channel of channels) {
				expect(channel.href.startsWith("https://"), `${locale}: ${channel.platform}`).toBe(true);
				expect(channel.label.length, `${locale}: ${channel.platform} label`).toBeGreaterThan(0);
			}
		}
	});

	it("keeps the stack out of highlights", () => {
		for (const locale of locales) {
			for (const entry of getCv(locale).experience) {
				for (const highlight of entry.highlights) {
					expect(highlight.startsWith("Stack:"), `${locale}: ${entry.role}`).toBe(false);
				}
			}
		}
	});
});

describe("groupByCompany", () => {
	const role = (company: string, title: string): CvData["experience"][number] => ({
		company,
		role: title,
		period: "2020",
		summary: "",
		highlights: [],
	});

	it("returns no groups for no experience", () => {
		expect(groupByCompany([])).toEqual([]);
	});

	it("groups consecutive roles at the same company and marks only the first as current", () => {
		const groups = groupByCompany([role("A", "Lead"), role("A", "Senior"), role("B", "Junior")]);
		expect(groups.map((group) => group.company)).toEqual(["A", "B"]);
		expect(groups.map((group) => group.roles.map((r) => [r.role, r.current]))).toEqual([
			[
				["Lead", true],
				["Senior", false],
			],
			[["Junior", false]],
		]);
	});

	it("starts a new group when a company comes back after another one", () => {
		const groups = groupByCompany([role("A", "1"), role("B", "2"), role("A", "3")]);
		expect(groups.map((group) => group.company)).toEqual(["A", "B", "A"]);
	});

	it("does not mutate its input", () => {
		const experience = [role("A", "Lead")];
		groupByCompany(experience);
		expect(experience[0]).not.toHaveProperty("current");
	});
});

describe("projectHref", () => {
	const project = (extra: Partial<CvProject>): CvProject => ({
		name: "P",
		group: "tools",
		headline: "",
		stack: [],
		...extra,
	});

	it("prefers the public url, even for a private repo", () => {
		expect(
			projectHref(project({ url: "https://a.dev", private: true, github: ["https://g"] })),
		).toBe("https://a.dev");
	});

	it("falls back to the first repo when the project is not private", () => {
		expect(projectHref(project({ github: ["https://g/1", "https://g/2"] }))).toBe("https://g/1");
		expect(projectHref(project({ private: false, github: ["https://g/1"] }))).toBe("https://g/1");
	});

	it("never links a private repo", () => {
		expect(projectHref(project({ private: true, github: ["https://g/1"] }))).toBeUndefined();
	});

	it("has no link without url or repos", () => {
		expect(projectHref(project({}))).toBeUndefined();
	});
});

describe("displayUrl", () => {
	it("drops the scheme and the trailing slash", () => {
		expect(displayUrl("https://example.dev/")).toBe("example.dev");
		expect(displayUrl("http://example.dev/path/")).toBe("example.dev/path");
	});

	it("leaves a bare host untouched", () => {
		expect(displayUrl("example.dev")).toBe("example.dev");
	});
});

describe("project groups", () => {
	it("gives every project a known group, the same one in both locales", () => {
		const es = getCv("es").projects;
		const en = getCv("en").projects;
		es.forEach((project, i) => {
			expect(PROJECT_GROUPS, `es: ${project.name}`).toContain(project.group);
			expect(en[i]?.group, `en[${i}] group`).toBe(project.group);
		});
	});

	it("places every project exactly once, featured first in its group", () => {
		const projects = getCv("es").projects;
		const sections = groupProjects(projects);
		const placed = sections.flatMap((section) => section.projects);
		expect(placed).toHaveLength(projects.length);
		expect(new Set(placed).size).toBe(projects.length);
		for (const section of sections) {
			const featuredIndex = section.projects.findIndex((project) => project.featured);
			expect(featuredIndex).toBeLessThanOrEqual(0);
		}
	});

	it("fails loudly on a project with an unknown group", () => {
		const stray = { name: "stray", group: "misc", headline: "", stack: [] };
		expect(() => groupProjects([stray as unknown as CvProject])).toThrow(/stray \(misc\)/);
	});

	it("follows PROJECT_GROUPS order and keeps JSON order inside a group", () => {
		const p = (name: string, group: CvProject["group"], featured = false): CvProject => ({
			name,
			group,
			headline: "",
			stack: [],
			featured,
		});
		const sections = groupProjects([
			p("game", "games"),
			p("tool-a", "tools"),
			p("tool-b", "tools"),
			p("star", "tools", true),
		]);
		expect(sections.map((section) => section.group)).toEqual(["tools", "games"]);
		expect(sections[0]?.projects.map((project) => project.name)).toEqual([
			"star",
			"tool-a",
			"tool-b",
		]);
	});
});

describe("getChannelGroups", () => {
	it("covers every channel once, with the same groups in both locales", () => {
		for (const locale of locales) {
			const cv = getCv(locale);
			const grouped = getChannelGroups(cv).flatMap((group) => group.channels);
			expect(grouped.map((c) => c.platform).sort()).toEqual(
				getChannels(cv)
					.map((c) => c.platform)
					.sort(),
			);
		}
		const keys = (locale: (typeof locales)[number]) =>
			getChannelGroups(getCv(locale)).map((group) => [
				group.key,
				group.channels.map((c) => c.platform),
			]);
		expect(keys("en")).toEqual(keys("es"));
	});

	it("shares a description only when every channel in the group has it", () => {
		const base = getCv("es");
		const cv: CvData = {
			...base,
			writing: {
				channels: [
					{ platform: "youtube", handle: "@a", description: "Clips" },
					{ platform: "tiktok", handle: "@a", description: "Clips" },
					{ platform: "linkedin", handle: "in/a", description: "Posts" },
					{ platform: "x", handle: "@a", description: "Notes" },
				],
			},
		};
		const groups = getChannelGroups(cv);
		expect(groups.map((group) => group.key)).toEqual(["video", "profiles"]);
		expect(groups[0]?.description).toBe("Clips");
		expect(groups[1]?.description).toBeUndefined();
	});
});
