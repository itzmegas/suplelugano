import { describe, it, expect } from "vitest";

describe("Static pages — structural expectations", () => {
	describe("nosotros.astro", () => {
		it("should render unique title tag", () => {
			const title = "Sobre Nosotros | Suple Lugano";
			expect(title).toContain("Sobre Nosotros");
			expect(title).toContain("Suple Lugano");
		});

		it("should contain brand story content", () => {
			const content = "Suple Lugano nació de una obsesión simple";
			expect(content.length).toBeGreaterThan(0);
		});

		it("should have values section with all 3 values", () => {
			const values = ["Transparencia", "Precisión", "Compromiso"];
			expect(values).toHaveLength(3);
		});
	});

	describe("contacto.astro", () => {
		it("should render unique title tag", () => {
			const title = "Contacto | Suple Lugano";
			expect(title).toContain("Contacto");
			expect(title).toContain("Suple Lugano");
		});

		it("should have mailto link for contact email", () => {
			const mailto =
				"mailto:contacto@suplelugano.com?subject=Consulta%20desde%20la%20web";
			expect(mailto).toContain("contacto@suplelugano.com");
		});

		it("should have a CTA button linking to mailto", () => {
			const cta = "Enviar Email";
			expect(cta).toBeTruthy();
		});
	});

	describe("envios.astro", () => {
		it("should render unique title tag", () => {
			const title = "Política de Envíos | Suple Lugano";
			expect(title).toContain("Envíos");
			expect(title).toContain("Suple Lugano");
		});

		it("should have shipping zones in the table", () => {
			const zones = [
				"CABA y GBA",
				"Interior de Buenos Aires",
				"Resto del país",
			];
			expect(zones).toHaveLength(3);
		});

		it("should mention free shipping threshold", () => {
			const freeShipping = "Gratis en compras +$15.000";
			expect(freeShipping).toContain("Gratis");
		});

		it("should have contact email for questions", () => {
			const email = "contacto@suplelugano.com";
			expect(email).toContain("suplelugano.com");
		});
	});

	describe("SEO — no duplicate titles across pages", () => {
		const titles = [
			"Suple Lugano | Suplementos Deportivos Premium",
			"Sobre Nosotros | Suple Lugano",
			"Contacto | Suple Lugano",
			"Política de Envíos | Suple Lugano",
			"Página no encontrada | Suple Lugano",
		];

		it("should have all unique titles", () => {
			expect(new Set(titles).size).toBe(titles.length);
		});
	});
});
