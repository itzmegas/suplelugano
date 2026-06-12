import { useState } from "preact/hooks";

interface GalleryImage {
	id: number;
	src: string;
	alt: string | null;
	position: number;
}

interface Props {
	images: GalleryImage[];
	productName: string;
}

export default function ProductGallery({ images, productName }: Props) {
	const [activeIdx, setActiveIdx] = useState(0);
	const active = images[activeIdx];

	const handleKeyDown = (e: KeyboardEvent) => {
		if (e.key === "ArrowRight") {
			setActiveIdx((i) => Math.min(i + 1, images.length - 1));
		}
		if (e.key === "ArrowLeft") {
			setActiveIdx((i) => Math.max(i - 1, 0));
		}
	};

	if (!images || images.length === 0) {
		return (
			<div class="aspect-square lg:aspect-[4/3] rounded overflow-hidden bg-surface-container-high flex items-center justify-center">
				<span class="font-display uppercase text-display-lg text-on-surface-variant/20">
					SL
				</span>
			</div>
		);
	}

	return (
		<div
			role="region"
			aria-label="Galería de imágenes del producto"
			class="flex flex-col gap-4"
			onKeyDown={handleKeyDown}
			tabIndex={-1}
		>
			{/* Main image */}
			<div class="aspect-square lg:aspect-[4/3] rounded overflow-hidden bg-surface-container border border-white/5">
				{active && (
					<img
						src={active.src}
						alt={`${productName} — imagen ${activeIdx + 1} de ${images.length}`}
						class="w-full h-full object-contain"
						loading={activeIdx === 0 ? "eager" : "lazy"}
					/>
				)}
			</div>

			{/* Thumbnail strip */}
			{images.length > 1 && (
				<div
					class="flex gap-3 overflow-x-auto pb-1"
					role="listbox"
					aria-label="Miniaturas de producto"
				>
					{images.slice(0, 6).map((img, idx) => (
						<button
							key={img.id}
							type="button"
							onClick={() => setActiveIdx(idx)}
							aria-label={`Ver imagen ${idx + 1}`}
							aria-pressed={idx === activeIdx}
							role="option"
							class={`shrink-0 w-20 h-20 rounded overflow-hidden border-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
								idx === activeIdx
									? "border-gold"
									: "border-white/10 hover:border-white/30"
							}`}
						>
							<img
								src={img.src}
								alt=""
								class="w-full h-full object-cover"
								aria-hidden="true"
							/>
						</button>
					))}
				</div>
			)}
		</div>
	);
}
