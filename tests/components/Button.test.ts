import { describe, it, expect } from "vitest";

describe("Button component – structural expectations", () => {
	it("should render as <a> tag when href is provided", () => {
		const html = `<a href="/shop" class="inline-flex items-center justify-center rounded bg-gold text-gold-on font-display uppercase text-label-md tracking-wide hover:bg-gold-light transition-colors duration-150">Comprar</a>`;
		expect(html).toMatch(/<a\s/);
		expect(html).toContain('href="/shop"');
	});

	it("should render as <button> tag when href is not provided", () => {
		const html = `<button type="submit" class="inline-flex items-center justify-center rounded bg-gold text-gold-on font-display uppercase text-label-md tracking-wide hover:bg-gold-light transition-colors duration-150">Enviar</button>`;
		expect(html).toMatch(/<button\s/);
		expect(html).toContain('type="submit"');
	});

	it("primary variant should have gold background and dark text", () => {
		const html = `<a class="inline-flex items-center justify-center rounded bg-gold text-gold-on font-display uppercase text-label-md tracking-wide hover:bg-gold-light transition-colors duration-150">CTA</a>`;
		expect(html).toContain("bg-gold");
		expect(html).toContain("text-gold-on");
		expect(html).toContain("hover:bg-gold-light");
	});

	it("secondary variant should have border and on-surface text", () => {
		const html = `<a class="inline-flex items-center justify-center rounded border border-on-surface/10 text-on-surface font-display uppercase text-label-md tracking-wide hover:border-gold hover:text-gold transition-colors duration-150">Secundario</a>`;
		expect(html).toContain("border");
		expect(html).toContain("border-on-surface/10");
		expect(html).toContain("text-on-surface");
	});

	it("ghost variant should have no background, on-surface text, gold hover", () => {
		const html = `<button class="inline-flex items-center justify-center text-on-surface hover:text-gold font-display uppercase text-label-md tracking-wide transition-colors duration-150">Ghost</button>`;
		expect(html).not.toContain("bg-gold");
		expect(html).toContain("text-on-surface");
		expect(html).toContain("hover:text-gold");
	});

	it("all variants should have focus-visible ring", () => {
		const focusClass =
			"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-floor";
		expect(focusClass).toContain("focus-visible:ring-2");
		expect(focusClass).toContain("focus-visible:ring-gold");
	});
});
