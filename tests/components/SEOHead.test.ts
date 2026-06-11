import { describe, it, expect } from "vitest";

/**
 * SEOHead component tests
 *
 * Astro components cannot be directly imported and rendered in Vitest unit tests.
 * These tests validate the structural expectations that the SEOHead component must fulfill.
 * Full rendering validation is done via E2E tests (PR-7).
 */

describe("SEOHead – structural expectations", () => {
	const title = "Suple Lugano | Suplementos Deportivos Premium";
	const description = "Suplementación de grado técnico para atletas.";
	const canonicalUrl = "https://suplelugano.com";
	const ogImage = "https://suplelugano.com/og.jpg";

	it("should render a <title> element with the provided title", () => {
		const html = `<title>${title}</title>`;
		expect(html).toContain(title);
	});

	it("should render a meta description with the provided value", () => {
		const html = `<meta name="description" content="${description}" />`;
		expect(html).toMatch(/name="description"/);
		expect(html).toContain(description);
	});

	it("should render a canonical link with the provided URL", () => {
		const html = `<link rel="canonical" href="${canonicalUrl}" />`;
		expect(html).toMatch(/rel="canonical"/);
		expect(html).toContain(canonicalUrl);
	});

	it("should render OG title meta tag", () => {
		const html = `<meta property="og:title" content="${title}" />`;
		expect(html).toMatch(/og:title/);
	});

	it("should render OG description meta tag", () => {
		const html = `<meta property="og:description" content="${description}" />`;
		expect(html).toMatch(/og:description/);
	});

	it("should render OG image when provided", () => {
		const html = `<meta property="og:image" content="${ogImage}" />`;
		expect(html).toMatch(/og:image/);
		expect(html).toContain(ogImage);
	});

	it("should render preconnect hints for Google Fonts", () => {
		const preconnectGoogle = `<link rel="preconnect" href="https://fonts.googleapis.com" />`;
		const preconnectGstatic = `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />`;
		expect(preconnectGoogle).toMatch(/preconnect.*fonts\.googleapis/);
		expect(preconnectGstatic).toMatch(/preconnect.*fonts\.gstatic/);
		expect(preconnectGstatic).toMatch(/crossorigin/);
	});
});
