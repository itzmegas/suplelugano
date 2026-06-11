import { useState } from "preact/hooks";
import type { Product } from "@/lib/tiendanube/types";

type SortKey = "default" | "price-asc" | "price-desc";

interface Props {
	products: Product[];
	currency?: string;
}

function formatPrice(price: string, _currency?: string): string {
	const num = parseFloat(price);
	if (isNaN(num)) return price;
	const formatted = Math.round(num).toLocaleString("es-AR", {
		minimumFractionDigits: 0,
		maximumFractionDigits: 0,
	});
	return `$${formatted}`;
}

function t(field: Record<string, string>): string {
	if (field["es"] !== undefined) return field["es"];
	if (field["es-AR"] !== undefined) return field["es-AR"];
	const keys = Object.keys(field);
	if (keys.length > 0) return field[keys[0]];
	return "";
}

function isInStock(product: Product): boolean {
	return product.variants.some(
		(variant) => variant.stock === null || variant.stock > 0,
	);
}

function ProductCardItem({
	product,
	currency,
}: {
	product: Product;
	currency: string;
}) {
	const primaryImage = product.images?.[0] || null;
	const inStock = isInStock(product);

	return (
		<li>
			<a
				href={`/productos/${product.handle}`}
				class="group block rounded overflow-hidden bg-surface-container border border-white/5 hover:border-gold/30 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
			>
				{/* Image area */}
				<div class="relative aspect-square overflow-hidden bg-surface-container-high">
					{primaryImage ? (
						<img
							src={primaryImage.src}
							alt={t(product.name)}
							loading="lazy"
							class="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
						/>
					) : (
						<div class="w-full h-full flex items-center justify-center bg-surface-container-high">
							<span class="font-display uppercase text-headline-lg text-on-surface-variant/20">
								SL
							</span>
						</div>
					)}
					{!inStock && (
						<div class="absolute top-3 right-3">
							<span class="inline-block font-display uppercase text-label-sm rounded-full px-3 py-1 bg-surface-container text-outline border border-outline/30">
								Agotado
							</span>
						</div>
					)}
				</div>

				{/* Card body */}
				<div class="p-4 lg:p-5">
					<h3 class="text-body-md font-semibold text-on-surface leading-snug mb-1 line-clamp-2">
						{t(product.name)}
					</h3>
					<div class="flex items-baseline gap-3">
						<span class="text-body-lg font-semibold text-gold">
							{formatPrice(product.price, currency)}
						</span>
						{product.compare_at_price && (
							<span class="text-body-md text-on-surface-variant/50 line-through">
								{formatPrice(product.compare_at_price, currency)}
							</span>
						)}
					</div>
				</div>
			</a>
		</li>
	);
}

export default function CatalogIsland({ products, currency = "ARS" }: Props) {
	const [sort, setSort] = useState<SortKey>("default");

	const sorted = [...products].sort((a, b) => {
		if (sort === "price-asc") return parseFloat(a.price) - parseFloat(b.price);
		if (sort === "price-desc") return parseFloat(b.price) - parseFloat(a.price);
		return 0;
	});

	return (
		<div>
			{/* Sort bar */}
			<div class="flex justify-end items-center gap-3 mb-6">
				<span class="font-body uppercase text-label-sm text-on-surface-variant tracking-wider">
					Ordenar por
				</span>
				<select
					value={sort}
					onChange={(e) => setSort(e.currentTarget.value as SortKey)}
					class="bg-surface-container-high border border-white/10 rounded
					       text-body-md text-on-surface px-3 py-2
					       focus:outline-none focus:ring-2 focus:ring-gold
					       cursor-pointer"
				>
					<option value="default">Destacados</option>
					<option value="price-asc">Precio: Menor a Mayor</option>
					<option value="price-desc">Precio: Mayor a Menor</option>
				</select>
			</div>

			{/* Product grid */}
			<ul class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6 list-none p-0 m-0">
				{sorted.map((p) => (
					<ProductCardItem product={p} currency={currency} key={p.id} />
				))}
			</ul>
		</div>
	);
}
