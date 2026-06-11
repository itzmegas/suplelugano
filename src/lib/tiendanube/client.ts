import type { Product, Category, Store } from "./types.js";

// ── Environment validation ────────────────────────────────────────────────

const REQUIRED_ENV_VARS = [
	"TIENDANUBE_API_TOKEN",
	"TIENDANUBE_STORE_ID",
	"TIENDANUBE_STORE_URL",
	"PUBLIC_SITE_URL",
] as const;

function validateEnv(): void {
	const missing = REQUIRED_ENV_VARS.filter((key) => !import.meta.env[key]);
	if (missing.length > 0) {
		throw new Error(
			`Missing required environment variables: ${missing.join(", ")}. ` +
				`Set them in .env or CI environment before building.`,
		);
	}
}

// Validate at module load time — fail fast
validateEnv();

// ── Constants ──────────────────────────────────────────────────────────────

const API_TOKEN = import.meta.env.TIENDANUBE_API_TOKEN as string;
const STORE_ID = import.meta.env.TIENDANUBE_STORE_ID as string;
const STORE_URL = import.meta.env.TIENDANUBE_STORE_URL as string;

const BASE_URL = `https://api.tiendanube.com/v1/${STORE_ID}`;
const PAGE_SIZE = 200;

/** 40 req/min → 1 req/1.5s minimum; 1600ms is conservative */
const DEFAULT_RATE_LIMIT_DELAY_MS = 1600;

function getRateLimitDelay(): number {
	const envVal = import.meta.env.BUILD_API_DELAY_MS;
	if (envVal && !isNaN(Number(envVal)) && Number(envVal) >= 0) {
		return Number(envVal);
	}
	return DEFAULT_RATE_LIMIT_DELAY_MS;
}

const HEADERS: Record<string, string> = {
	Authentication: `bearer ${API_TOKEN}`,
	"Content-Type": "application/json",
	"User-Agent": "suplelugano-storefront/1.0 (suplelugano@gmail.com)",
};

// ── Error handling ────────────────────────────────────────────────────────

export class ApiError extends Error {
	constructor(
		public readonly status: number,
		public readonly endpoint: string,
		message: string,
	) {
		super(`Tiendanube API error ${status} on ${endpoint}: ${message}`);
		this.name = "ApiError";
	}
}

// ── Helpers ────────────────────────────────────────────────────────────────

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Generic paginated fetch that auto-loops until all pages are retrieved. */
async function fetchAllPages<T>(
	path: string,
	extraParams?: Record<string, string>,
): Promise<T[]> {
	const delay = getRateLimitDelay();
	const items: T[] = [];
	let page = 1;

	while (true) {
		const params = new URLSearchParams({
			page: String(page),
			per_page: String(PAGE_SIZE),
			...extraParams,
		});

		const url = `${BASE_URL}${path}?${params.toString()}`;
		const response = await fetch(url, { headers: HEADERS });

		if (!response.ok) {
			const body = await response.text().catch(() => "");
			throw new ApiError(response.status, path, body || response.statusText);
		}

		const batch: T[] = await response.json();
		items.push(...batch);

		if (batch.length < PAGE_SIZE) {
			break;
		}

		page++;
		await sleep(delay);
	}

	return items;
}

/** Generic single-resource fetch. */
async function fetchOne<T>(path: string): Promise<T> {
	const url = `${BASE_URL}${path}`;
	const response = await fetch(url, { headers: HEADERS });

	if (!response.ok) {
		const body = await response.text().catch(() => "");
		throw new ApiError(response.status, path, body || response.statusText);
	}

	return response.json() as Promise<T>;
}

// ── Public API ─────────────────────────────────────────────────────────────

/** Fetch all published categories (auto-paginates). */
export async function fetchAllCategories(): Promise<Category[]> {
	return fetchAllPages<Category>("/categories");
}

/** Fetch all published products (auto-paginates). */
export async function fetchAllProducts(): Promise<Product[]> {
	return fetchAllPages<Product>("/products", { published: "true" });
}

/** Fetch up to 4 featured products.
 *  Tries ?featured=true first; falls back to first 4 from all products. */
export async function fetchFeaturedProducts(): Promise<Product[]> {
	const featured = await fetchAllPages<Product>("/products", {
		published: "true",
		per_page: "4",
	});

	if (featured.length > 0) {
		return featured.slice(0, 4);
	}

	// Fallback: fetch all and take first 4
	const all = await fetchAllProducts();
	return all.slice(0, 4);
}

/** Fetch a single product by numeric ID. */
export async function fetchProduct(id: number): Promise<Product> {
	return fetchOne<Product>(`/products/${id}`);
}

/** Fetch products belonging to a specific category (auto-paginates). */
export async function fetchProductsByCategory(
	categoryId: number,
): Promise<Product[]> {
	return fetchAllPages<Product>(`/categories/${categoryId}/products`, {
		published: "true",
	});
}

/** Fetch store metadata (name, logo, currency). */
export async function fetchStore(): Promise<Store> {
	return fetchOne<Store>("/store");
}

// Export store URL for helper usage
export { STORE_URL };
