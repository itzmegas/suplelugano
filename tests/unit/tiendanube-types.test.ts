import { describe, it, expect } from "vitest";
import type {
	Product,
	Category,
	Store,
	Image,
	Variant,
} from "@/lib/tiendanube/types";

// ── Type guard tests ──────────────────────────────────────────────────────

describe("Tiendanube types", () => {
	it("Product type should have all required fields", () => {
		const product: Product = {
			id: 1,
			name: { es: "Proteína Whey" },
			description: { es: "Proteína de suero premium" },
			handle: "proteina-whey",
			price: "4500.00",
			compare_at_price: null,
			images: [],
			variants: [],
			categories: [10],
			tags: "proteina,whey",
			published: true,
			free_shipping: false,
			video_url: null,
			created_at: "2025-01-01T00:00:00Z",
			updated_at: "2025-01-01T00:00:00Z",
		};

		expect(product.id).toBe(1);
		expect(product.name.es).toBe("Proteína Whey");
		expect(product.handle).toBe("proteina-whey");
		expect(product.published).toBe(true);
	});

	it("Category type should have multilingual name", () => {
		const category: Category = {
			id: 10,
			name: { es: "Proteínas", en: "Proteins" },
			description: { es: "" },
			handle: "proteinas",
			parent: null,
			subcategories: [],
			google_shopping_category: null,
		};

		expect(category.id).toBe(10);
		expect(category.name.es).toBe("Proteínas");
		expect(category.name.en).toBe("Proteins");
	});

	it("Store type should have currency and country", () => {
		const store: Store = {
			id: 1234567,
			name: "Suple Lugano",
			url: "https://suplelugano.mitiendanube.com",
			logo: { src: "https://example.com/logo.png" },
			currency: "ARS",
			country: "AR",
			contact_email: "contacto@suplelugano.com",
		};

		expect(store.currency).toBe("ARS");
		expect(store.country).toBe("AR");
	});

	it("Image type should support null alt", () => {
		const img: Image = {
			id: 1,
			src: "https://example.com/img.jpg",
			alt: null,
			position: 1,
			width: 800,
			height: 600,
		};

		expect(img.alt).toBeNull();
	});

	it("Variant type should support null stock for unlimited", () => {
		const variant: Variant = {
			id: 1,
			price: "4500.00",
			compare_at_price: "5500.00",
			stock: null,
			values: [{ en: "Chocolate", es: "Chocolate" }],
			sku: null,
			position: 1,
		};

		expect(variant.stock).toBeNull();
	});
});
