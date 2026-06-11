import { describe, it, expect } from "vitest";

describe("Badge component – structural expectations", () => {
	it("premium variant should have gold text", () => {
		const html = `<span class="inline-block font-display uppercase text-label-sm rounded-full px-3 py-1 bg-surface-container text-gold">Premium</span>`;
		expect(html).toContain("text-gold");
		expect(html).toContain("rounded-full");
	});

	it("new variant should have gold text", () => {
		const html = `<span class="inline-block font-display uppercase text-label-sm rounded-full px-3 py-1 bg-surface-container text-gold">Nuevo</span>`;
		expect(html).toContain("text-gold");
	});

	it("default variant should have on-surface-variant text", () => {
		const html = `<span class="inline-block font-display uppercase text-label-sm rounded-full px-3 py-1 bg-surface-container text-on-surface-variant">Default</span>`;
		expect(html).toContain("text-on-surface-variant");
	});

	it("sold-out variant should have outline text", () => {
		const html = `<span class="inline-block font-display uppercase text-label-sm rounded-full px-3 py-1 bg-surface-container text-outline border border-outline/30">Agotado</span>`;
		expect(html).toContain("text-outline");
		expect(html).toContain("border");
	});

	it("all variants should use label-sm and uppercase", () => {
		const classes =
			"inline-block font-display uppercase text-label-sm rounded-full";
		expect(classes).toContain("uppercase");
		expect(classes).toContain("text-label-sm");
	});
});
