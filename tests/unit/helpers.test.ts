import { describe, it, expect } from "vitest";
import {
	t,
	buildProductUrl,
	buildVariantCartUrl,
	formatPrice,
	isInStock,
	getPrimaryImage,
} from "@/lib/tiendanube/helpers";
import type { Product, Image } from "@/lib/tiendanube/types";

// ── t() locale helper ──────────────────────────────────────────────────────

describe("t() locale helper", () => {
	it('should prefer "es" key when present', () => {
		expect(t({ es: "Proteínas", en: "Proteins" })).toBe("Proteínas");
	});

	it('should fall back to "es-AR" when "es" is absent', () => {
		expect(t({ "es-AR": "Proteínas", en: "Proteins" })).toBe("Proteínas");
	});

	it('should fall back to first available key when neither "es" nor "es-AR"', () => {
		expect(t({ en: "Proteins", pt: "Proteinas" })).toBe("Proteins");
	});

	it("should return empty string for empty object", () => {
		expect(t({})).toBe("");
	});
});

// ── buildProductUrl ────────────────────────────────────────────────────────

describe("buildProductUrl", () => {
	it("should build Option A URL: product page link", () => {
		const url = buildProductUrl("proteina-whey-chocolate");
		expect(url).toBe(
			"https://test.mitiendanube.com/productos/proteina-whey-chocolate/",
		);
	});

	it("should handle simple handles", () => {
		const url = buildProductUrl("creatina");
		expect(url).toBe("https://test.mitiendanube.com/productos/creatina/");
	});
});

// ── buildVariantCartUrl ────────────────────────────────────────────────────

describe("buildVariantCartUrl", () => {
	it("should build Option B URL: variant cart URL with default quantity", () => {
		const url = buildVariantCartUrl(9876543);
		expect(url).toBe(
			"https://test.mitiendanube.com/checkout/v3/start?items[0][variant_id]=9876543&items[0][quantity]=1",
		);
	});

	it("should build Option B URL with custom quantity", () => {
		const url = buildVariantCartUrl(9876543, 3);
		expect(url).toBe(
			"https://test.mitiendanube.com/checkout/v3/start?items[0][variant_id]=9876543&items[0][quantity]=3",
		);
	});
});

// ── formatPrice ────────────────────────────────────────────────────────────

describe("formatPrice", () => {
	it("should format ARS price with $ symbol and thousands separator", () => {
		expect(formatPrice("4500.00", "ARS")).toBe("$4.500");
	});

	it("should format price with no decimals", () => {
		expect(formatPrice("12000", "ARS")).toBe("$12.000");
	});

	it("should handle small numbers", () => {
		expect(formatPrice("500", "ARS")).toBe("$500");
	});

	it("should return raw value if not a number", () => {
		expect(formatPrice("not-a-number", "ARS")).toBe("not-a-number");
	});

	it("should use currency code + $ symbol for non-ARS", () => {
		expect(formatPrice("29.99", "USD")).toBe("USD$30");
	});
});

// ── isInStock ──────────────────────────────────────────────────────────────

describe("isInStock", () => {
	const makeProduct = (stocks: (number | null)[]): Product => ({
		id: 1,
		name: { es: "Test" },
		description: { es: "" },
		handle: "test",
		price: "1000",
		compare_at_price: null,
		images: [],
		variants: stocks.map((stock, i) => ({
			id: i + 1,
			price: "1000",
			compare_at_price: null,
			stock,
			values: [{ en: `Variant ${i + 1}`, es: `Variante ${i + 1}` }],
			sku: null,
			position: i + 1,
		})),
		categories: [],
		tags: "",
		published: true,
		free_shipping: false,
		video_url: null,
		created_at: "2025-01-01T00:00:00Z",
		updated_at: "2025-01-01T00:00:00Z",
	});

	it("should return true when at least one variant has stock > 0", () => {
		expect(isInStock(makeProduct([0, 5]))).toBe(true);
	});

	it("should return true when at least one variant has null stock (unlimited)", () => {
		expect(isInStock(makeProduct([null, 0]))).toBe(true);
	});

	it("should return false when all variants have stock === 0", () => {
		expect(isInStock(makeProduct([0, 0]))).toBe(false);
	});

	it("should return false for empty variants array", () => {
		expect(isInStock(makeProduct([]))).toBe(false);
	});
});

// ── getPrimaryImage ────────────────────────────────────────────────────────

describe("getPrimaryImage", () => {
	const makeImage = (position: number): Image => ({
		id: position,
		src: `https://example.com/img-${position}.jpg`,
		alt: `Image ${position}`,
		position,
		width: 800,
		height: 800,
	});

	const baseProduct = {
		id: 1,
		name: { es: "Test" },
		description: { es: "" },
		handle: "test",
		price: "1000",
		compare_at_price: null,
		variants: [],
		categories: [],
		tags: "",
		published: true,
		free_shipping: false,
		video_url: null,
		created_at: "",
		updated_at: "",
	};

	it("should return image with position 1 as primary", () => {
		const product: Product = {
			...baseProduct,
			images: [makeImage(2), makeImage(1), makeImage(3)],
		};
		const result = getPrimaryImage(product);
		expect(result?.position).toBe(1);
	});

	it("should return first image when no position 1 exists", () => {
		const product: Product = {
			...baseProduct,
			images: [makeImage(2), makeImage(3)],
		};
		const result = getPrimaryImage(product);
		expect(result?.position).toBe(2);
	});

	it("should return null when product has no images", () => {
		const product: Product = { ...baseProduct, images: [] };
		expect(getPrimaryImage(product)).toBeNull();
	});
});
