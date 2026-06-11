import type { LocalizedString, Product, Image } from "./types.js";

// Re-export STORE_URL from client for buildProductUrl / buildVariantCartUrl
// We read it from import.meta.env directly here to keep helpers self-contained.

/** Extract the correct locale string from a LocalizedString.
 *  Prefers 'es', then 'es-AR', then first available key, then ''. */
export function t(field: LocalizedString): string {
	if (field["es"] !== undefined) return field["es"];
	if (field["es-AR"] !== undefined) return field["es-AR"];
	const keys = Object.keys(field);
	if (keys.length > 0) return field[keys[0]];
	return "";
}

/** Build the Tiendanube native product page URL (Option A — default). */
export function buildProductUrl(handle: string): string {
	const storeUrl = import.meta.env.TIENDANUBE_STORE_URL as string;
	return `${storeUrl}/productos/${handle}/`;
}

/** Build the Tiendanube variant-specific cart URL (Option B — OQ-6 pending).
 *  Not wired to UI until OQ-6 is resolved. */
export function buildVariantCartUrl(
	variantId: number,
	quantity: number = 1,
): string {
	const storeUrl = import.meta.env.TIENDANUBE_STORE_URL as string;
	return `${storeUrl}/checkout/v3/start?items[0][variant_id]=${variantId}&items[0][quantity]=${quantity}`;
}

/** Format a price string to ARS currency display.
 *  E.g. "4500.00" → "$4.500", "12000.00" → "$12.000" */
export function formatPrice(price: string, currency: string = "ARS"): string {
	const num = parseFloat(price);
	if (isNaN(num)) return price;

	const symbol = currency === "ARS" ? "$" : `${currency}$`;

	// Format with thousands separator (dot for ARS locale) and no decimals
	const formatted = Math.round(num).toLocaleString("es-AR", {
		minimumFractionDigits: 0,
		maximumFractionDigits: 0,
	});

	return `${symbol}${formatted}`;
}

/** Return true if ANY variant has stock > 0 (or stock === null for unlimited).
 *  Returns false only if ALL variants have stock === 0. */
export function isInStock(product: Product): boolean {
	return product.variants.some(
		(variant) => variant.stock === null || variant.stock > 0,
	);
}

/** Return the primary image for a product (position: 1 or first available). */
export function getPrimaryImage(product: Product): Image | null {
	if (product.images.length === 0) return null;

	// Try to find position 1 first
	const primary = product.images.find((img) => img.position === 1);
	return primary ?? product.images[0] ?? null;
}
