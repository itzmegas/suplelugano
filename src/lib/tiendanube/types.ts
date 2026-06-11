// Tiendanube API TypeScript types
// All types are строго typed — no `any`, no type assertions in business logic.

/** Multilingual string field — API returns { "es": "...", "en": "..." } */
export type LocalizedString = Record<string, string>;

export type Image = {
	id: number;
	src: string;
	alt: string | null;
	position: number;
	width: number | null;
	height: number | null;
};

export type VariantValue = {
	en: string;
	es: string;
};

export type Variant = {
	id: number;
	/** Decimal string, e.g. "4500.00" */
	price: string;
	compare_at_price: string | null;
	/** null means unlimited stock */
	stock: number | null;
	/** One entry per variant attribute (flavor, size, …) */
	values: VariantValue[];
	sku: string | null;
	position: number;
};

export type Product = {
	id: number;
	name: LocalizedString;
	description: LocalizedString;
	/** URL slug, e.g. "proteina-whey-chocolate" */
	handle: string;
	/** Price of the cheapest variant */
	price: string;
	compare_at_price: string | null;
	images: Image[];
	variants: Variant[];
	/** Array of category IDs */
	categories: number[];
	/** Comma-separated tag string */
	tags: string;
	published: boolean;
	free_shipping: boolean;
	video_url: string | null;
	/** ISO 8601 */
	created_at: string;
	/** ISO 8601 */
	updated_at: string;
};

export type Category = {
	id: number;
	name: LocalizedString;
	description: LocalizedString;
	handle: string;
	parent: number | null;
	subcategories: number[];
	google_shopping_category: string | null;
};

export type Store = {
	id: number;
	name: string;
	url: string;
	logo: { src: string } | null;
	/** e.g. "ARS" */
	currency: string;
	/** e.g. "AR" */
	country: string;
	contact_email: string | null;
};

/** Internal pagination cursor returned by paginated fetch functions */
export type PaginatedResult<T> = {
	items: T[];
	totalPages: number;
	totalItems: number;
};
