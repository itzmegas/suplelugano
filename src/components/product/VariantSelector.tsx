import { useState } from "preact/hooks";
import type { Product, Variant } from "@/lib/tiendanube/types";

interface Props {
	product: Product;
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

export default function VariantSelector({ product, currency = "ARS" }: Props) {
	const [selectedVariantId, setSelectedVariantId] = useState(
		product.variants[0]?.id || 0,
	);
	const selected =
		product.variants.find((v: Variant) => v.id === selectedVariantId) ||
		product.variants[0];

	// Group variant values by attribute index
	const attributeGroups: Map<
		string,
		{ label: string; options: { value: string; variantId: number }[] }
	> = new Map();

	product.variants.forEach((variant: Variant) => {
		variant.values.forEach((val, idx: number) => {
			const key = `attr-${idx}`;
			if (!attributeGroups.has(key)) {
				attributeGroups.set(key, {
					label: idx === 0 ? "Opción" : `Variante ${idx + 1}`,
					options: [],
				});
			}
			const group = attributeGroups.get(key)!;
			if (!group.options.find((o) => o.value === val.es)) {
				group.options.push({ value: val.es, variantId: variant.id });
			}
		});
	});

	return (
		<div class="space-y-4">
			{/* Selected variant price */}
			<div class="flex items-baseline gap-3">
				<span class="font-body text-display-lg text-gold font-bold leading-none">
					{formatPrice(selected?.price || product.price, currency)}
				</span>
				{selected?.compare_at_price && (
					<span class="text-body-lg text-on-surface-variant/60 line-through">
						{formatPrice(selected.compare_at_price, currency)}
					</span>
				)}
			</div>

			{/* Variant chips — simple flat list when variants are few */}
			{product.variants.length > 1 && product.variants.length <= 6 && (
				<div class="flex flex-wrap gap-2">
					{product.variants.map((variant: Variant) => (
						<button
							key={variant.id}
							type="button"
							onClick={() => setSelectedVariantId(variant.id)}
							class={`px-4 py-2 rounded text-label-sm font-body uppercase tracking-wide transition-colors duration-150
								focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold
								${
									variant.id === selectedVariantId
										? "bg-gold text-gold-on border border-gold"
										: "bg-surface-container text-on-surface-variant border border-white/10 hover:border-gold/30 hover:text-on-surface"
								}`}
						>
							{variant.values.map((v) => v.es).join(" / ")}
						</button>
					))}
				</div>
			)}

			{/* More than 6 variants — use select dropdown */}
			{product.variants.length > 6 && (
				<select
					value={selectedVariantId}
					onChange={(e) => setSelectedVariantId(Number(e.currentTarget.value))}
					class="bg-surface-container border border-white/10 rounded
					       text-body-md text-on-surface px-4 py-3 w-full
					       focus:outline-none focus:ring-2 focus:ring-gold cursor-pointer"
				>
					{product.variants.map((variant: Variant) => (
						<option key={variant.id} value={variant.id}>
							{variant.values.map((v) => t(v)).join(" / ")} —{" "}
							{formatPrice(variant.price, currency)}
						</option>
					))}
				</select>
			)}
		</div>
	);
}
