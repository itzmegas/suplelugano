import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock global fetch
const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

import {
	ApiError,
	fetchAllCategories,
	fetchAllProducts,
	fetchProduct,
	fetchStore,
	fetchFeaturedProducts,
	fetchProductsByCategory,
} from "@/lib/tiendanube/client";

// ── Helper to create mock responses ────────────────────────────────────────

function jsonResponse(data: unknown, status = 200): Response {
	return new Response(JSON.stringify(data), {
		status,
		headers: { "Content-Type": "application/json" },
	});
}

// ── Tests ──────────────────────────────────────────────────────────────────

describe("Tiendanube API client", () => {
	beforeEach(() => {
		mockFetch.mockReset();
	});

	describe("fetchAllCategories", () => {
		it("should fetch all categories from a single page", async () => {
			const mockCategories = [
				{ id: 1, name: { es: "Proteínas" }, handle: "proteinas" },
				{ id: 2, name: { es: "Creatina" }, handle: "creatina" },
			];
			mockFetch.mockResolvedValueOnce(jsonResponse(mockCategories));

			const result = await fetchAllCategories();

			expect(result).toEqual(mockCategories);
			expect(mockFetch).toHaveBeenCalledTimes(1);
		});

		it("should auto-paginate when results exceed page size", async () => {
			const fullPage = Array.from({ length: 200 }, (_, i) => ({
				id: i + 1,
				name: { es: `Cat ${i + 1}` },
				handle: `cat-${i + 1}`,
			}));
			const partialPage = Array.from({ length: 50 }, (_, i) => ({
				id: 200 + i + 1,
				name: { es: `Cat ${200 + i + 1}` },
				handle: `cat-${200 + i + 1}`,
			}));

			mockFetch
				.mockResolvedValueOnce(jsonResponse(fullPage))
				.mockResolvedValueOnce(jsonResponse(partialPage));

			const result = await fetchAllCategories();

			expect(result).toHaveLength(250);
			expect(mockFetch).toHaveBeenCalledTimes(2);
		});
	});

	describe("fetchAllProducts", () => {
		it("should fetch published products", async () => {
			const mockProducts = [
				{ id: 1, name: { es: "Whey" }, handle: "whey", published: true },
			];
			mockFetch.mockResolvedValueOnce(jsonResponse(mockProducts));

			const result = await fetchAllProducts();

			expect(result).toEqual(mockProducts);
			const calledUrl = new URL(mockFetch.mock.calls[0][0]);
			expect(calledUrl.searchParams.get("published")).toBe("true");
		});
	});

	describe("fetchProduct", () => {
		it("should fetch a single product by ID", async () => {
			const mockProduct = {
				id: 42,
				name: { es: "Creatina" },
				handle: "creatina",
			};
			mockFetch.mockResolvedValueOnce(jsonResponse(mockProduct));

			const result = await fetchProduct(42);

			expect(result).toEqual(mockProduct);
			expect(mockFetch).toHaveBeenCalledTimes(1);
			const calledUrl = mockFetch.mock.calls[0][0] as string;
			expect(calledUrl).toContain("/products/42");
		});
	});

	describe("fetchStore", () => {
		it("should fetch store metadata", async () => {
			const mockStore = { id: 1234567, name: "Suple Lugano", currency: "ARS" };
			mockFetch.mockResolvedValueOnce(jsonResponse(mockStore));

			const result = await fetchStore();

			expect(result).toEqual(mockStore);
			expect(mockFetch).toHaveBeenCalledTimes(1);
		});
	});

	describe("fetchFeaturedProducts", () => {
		it("should return up to 4 featured products", async () => {
			const mockProducts = Array.from({ length: 4 }, (_, i) => ({
				id: i + 1,
				name: { es: `Product ${i + 1}` },
				handle: `product-${i + 1}`,
			}));
			mockFetch.mockResolvedValueOnce(jsonResponse(mockProducts));

			const result = await fetchFeaturedProducts();

			expect(result).toHaveLength(4);
		});

		it("should fallback to first 4 from all products when featured returns empty", async () => {
			mockFetch.mockResolvedValueOnce(jsonResponse([]));
			const allProducts = Array.from({ length: 10 }, (_, i) => ({
				id: i + 1,
				name: { es: `Product ${i + 1}` },
				handle: `product-${i + 1}`,
			}));
			mockFetch.mockResolvedValueOnce(jsonResponse(allProducts));

			const result = await fetchFeaturedProducts();

			expect(result).toHaveLength(4);
			expect(result[0].id).toBe(1);
		});
	});

	describe("fetchProductsByCategory", () => {
		it("should fetch products for a specific category", async () => {
			const mockProducts = [
				{ id: 1, name: { es: "Whey" }, handle: "whey", categories: [10] },
			];
			mockFetch.mockResolvedValueOnce(jsonResponse(mockProducts));

			const result = await fetchProductsByCategory(10);

			expect(result).toEqual(mockProducts);
			const calledUrl = mockFetch.mock.calls[0][0] as string;
			expect(calledUrl).toContain("/categories/10/products");
		});
	});

	describe("error handling", () => {
		it("should throw ApiError on non-2xx response", async () => {
			mockFetch.mockResolvedValueOnce(
				new Response("Not Found", { status: 404 }),
			);

			await expect(fetchProduct(999)).rejects.toThrow();
		});

		it("should create ApiError with correct properties", () => {
			const error = new ApiError(404, "/products/999", "Not Found");
			expect(error.status).toBe(404);
			expect(error.endpoint).toBe("/products/999");
			expect(error.message).toContain("404");
			expect(error).toBeInstanceOf(Error);
		});
	});
});
