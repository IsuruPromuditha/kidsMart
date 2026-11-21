import { useRef, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { PRODUCTS, SWATCHES, type GarmentProduct, type SwatchColor } from '../data/catalog';
import { GarmentImage } from './GarmentImage';

interface CollectionSectionProps {
  selectedColors: Record<string, string>;
  onSelectColor: (productId: string, colorId: string) => void;
  onAddToBag: (
    product: GarmentProduct,
    color: SwatchColor,
    sizeCode: string,
    sourceEl?: HTMLElement | null,
  ) => void;
  onOpenProduct: (product: GarmentProduct) => void;
}

type CategoryFilter = 'All' | 'Knitwear' | 'Outerwear' | 'Bottoms';

export function CollectionSection({
  selectedColors,
  onSelectColor,
  onAddToBag,
  onOpenProduct,
}: CollectionSectionProps) {
  const [filter, setFilter] = useState<CategoryFilter>('All');
  const cardImgRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const filters: CategoryFilter[] = ['All', 'Knitwear', 'Outerwear', 'Bottoms'];
  const visibleProducts =
    filter === 'All' ? PRODUCTS : PRODUCTS.filter((p) => p.category === filter);

  return (
    <section id="collection" className="py-16 lg:py-24 bg-[#F3F2EE] border-b border-stone-900/[0.08]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium text-stone-500 mb-2">
              Everyday Studio Wardrobe · Small-Batch Dyed
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-stone-900 text-balance">
              The complete collection.
            </h2>
          </div>

          {/* Interactive Category Filter Control */}
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-white border border-stone-900/[0.08] shrink-0"
            role="tablist"
            aria-label="Filter collection by category"
          >
            {filters.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C] ${
                    active
                      ? 'bg-[#1E4D8C] text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {cat === 'All' ? 'All Pieces' : cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Column Desktop Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {visibleProducts.map((product) => {
            const colorId = selectedColors[product.id] || product.defaultColorId;
            const activeColor = SWATCHES.find((s) => s.id === colorId) || SWATCHES[0];

            return (
              <article
                key={product.id}
                className="group rounded-2xl bg-white border border-stone-900/[0.08] overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-18px_rgba(24,24,27,0.14)]"
              >
                {/* Product Visual */}
                <div
                  ref={(el) => {
                    cardImgRefs.current[product.id] = el;
                  }}
                  onClick={() => onOpenProduct(product)}
                  className="aspect-[3/4] w-full bg-[#ECEBE6] overflow-hidden cursor-pointer relative"
                >
                  <GarmentImage
                    src={product.image}
                    alt={`${product.name} in ${activeColor.name}`}
                    dyeHex={activeColor.dyeHex}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                      <span>
                        {product.category} · {product.gsm}
                      </span>
                      <span className="font-mono tabular-nums text-stone-900 font-semibold text-sm">
                        ${product.price}
                      </span>
                    </div>

                    <h3 className="mt-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product)}
                        className="font-display text-lg font-semibold text-stone-900 hover:text-[#1E4D8C] transition-colors text-left cursor-pointer"
                      >
                        {product.name}
                      </button>
                    </h3>
                    <p className="mt-1 text-xs text-stone-600 line-clamp-2 leading-relaxed">
                      {product.fabricNote}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-stone-900/[0.07] flex items-center justify-between gap-3">
                    {/* Swatch Selector */}
                    <div className="flex items-center gap-1.5" role="group" aria-label={`Colors for ${product.name}`}>
                      {SWATCHES.map((sw) => {
                        const isSelected = sw.id === activeColor.id;
                        return (
                          <button
                            key={sw.id}
                            type="button"
                            onClick={() => onSelectColor(product.id, sw.id)}
                            title={sw.name}
                            aria-label={`${product.name} in ${sw.name}`}
                            className={`w-5 h-5 rounded-full transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C] ${
                              isSelected
                                ? 'ring-2 ring-stone-900 ring-offset-1 scale-110'
                                : 'border border-stone-900/15 hover:scale-105'
                            }`}
                            style={{ backgroundColor: sw.hex }}
                          />
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onAddToBag(
                          product,
                          activeColor,
                          product.availableSizes[2] || product.availableSizes[0],
                          cardImgRefs.current[product.id],
                        )
                      }
                      className="px-3.5 py-2 rounded-lg bg-[#1E4D8C] text-white text-xs font-medium hover:bg-[#173D70] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C]"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.8} />
                      <span>Add to Bag</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
