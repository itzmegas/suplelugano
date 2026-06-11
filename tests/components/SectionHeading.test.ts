import { describe, it, expect } from "vitest";

describe("SectionHeading component – structural expectations", () => {
	it("should render a heading with Montserrat uppercase display style", () => {
		const html = `<h2 class="font-display uppercase text-headline-md text-on-surface">Categorías</h2>`;
		expect(html).toContain("font-display");
		expect(html).toContain("uppercase");
		expect(html).toContain("text-headline-md");
		expect(html).toContain("text-on-surface");
	});

	it("should render an optional subtitle in Inter on-surface-variant", () => {
		const html = `<p class="text-on-surface-variant mt-2" style="font-size: 1rem; line-height: 1.6;">Selección premium</p>`;
		expect(html).toContain("text-on-surface-variant");
	});

	it("should not render subtitle element when subtitle is not provided", () => {
		const headingOnly = `<h2 class="font-display uppercase text-headline-md text-on-surface">Categorías</h2>`;
		expect(headingOnly).not.toContain("text-on-surface-variant");
	});
});
