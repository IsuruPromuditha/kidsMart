import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ShoppingBag, X } from 'lucide-react';
import { SIZE_SPECS, SWATCHES, type GarmentProduct, type SwatchColor } from '../data/catalog';
import { GarmentImage } from './GarmentImage';

interface ProductModalProps {
  product: GarmentProduct | null;
  selectedColorId: string;
  onSelectColor: (productId: string, colorId: string) => void;
  onClose: () => void;
  onAddToBag: (
    product: GarmentProduct,
    color: SwatchColor,
    sizeCode: string,
    sourceEl?: HTMLElement | null,
  ) => void;
}

export function ProductModal({
  product,
  selectedColorId,
  onSelectColor,
  onClose,
  onAddToBag,
}: ProductModalProps) {
  const [sizeCode, setSizeCode] = useState('2-3Y');
  const imageBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (product) {
      setSizeCode(product.availableSizes.includes('2-3Y') ? '2-3Y' : product.availableSizes[0]);
    }
  }, [product]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (product) {
      window.addEventListener('keydown', onKeyDown);
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  const activeColor = SWATCHES.find((s) => s.id === selectedColorId) || SWATCHES[0];
  const matchedSpec = SIZE_SPECS.find((s) => s.code === sizeCode);

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-stone-950/45 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="relative z-10 w-full max-w-[860px] rounded-2xl bg-white border border-stone-900/10 shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 border border-stone-900/10 flex items-center justify-center text-stone-700 hover:text-stone-950 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              <div
                ref={imageBoxRef}
                className="md:col-span-6 bg-[#ECEBE6] aspect-[3/4] md:aspect-auto md:min-h-[480px]"
              >
                <GarmentImage
                  src={product.image}
                  alt={`${product.name} in ${activeColor.name}`}
                  dyeHex={activeColor.dyeHex}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-stone-500">
                    <span>{product.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.gsm}</span>
                  </div>
                  <div className="mt-1.5 flex items-baseline justify-between gap-4">
                    <h2
                      id="product-modal-title"
                      className="font-display text-2xl font-semibold text-stone-900"
                    >
                      {product.name}
                    </h2>
                    <span className="font-mono text-lg font-semibold text-stone-900 tabular-nums shrink-0">
                      ${product.price}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-stone-600">{product.description}</p>

                  {/* Color Picker */}
                  <div className="mt-6">
                    <p className="text-xs font-medium text-stone-500 mb-2">
                      Organic Dye · <span className="text-stone-900">{activeColor.name}</span>
                    </p>
                    <div className="flex items-center gap-2.5">
                      {SWATCHES.map((sw) => {
                        const isSelected = sw.id === activeColor.id;
                        return (
                          <button
                            key={sw.id}
                            type="button"
                            onClick={() => onSelectColor(product.id, sw.id)}
                            aria-label={`Select ${sw.name}`}
                            className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                              isSelected
                                ? 'ring-2 ring-stone-900 ring-offset-2 scale-110'
                                : 'border border-stone-900/15 hover:scale-105'
                            }`}
                            style={{ backgroundColor: sw.hex }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* Size Selector */}
                  <div className="mt-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-stone-500">Age Size</span>
                      {matchedSpec && (
                        <span className="text-xs font-mono tabular-nums text-stone-600">
                          Fits {matchedSpec.minCm}–{matchedSpec.maxCm} cm
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {product.availableSizes.map((sz) => {
                        const active = sz === sizeCode;
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setSizeCode(sz)}
                            className={`py-2 px-3 rounded-lg border text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                              active
                                ? 'bg-stone-900 text-white border-stone-900'
                                : 'bg-white text-stone-700 border-stone-900/15 hover:border-stone-900/40'
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Parent Care Notes */}
                  <div className="mt-6 pt-5 border-t border-stone-900/[0.08]">
                    <p className="text-xs font-medium text-stone-500 mb-2">Care & Longevity</p>
                    <ul className="space-y-1.5 text-xs text-stone-600">
                      {product.care.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#1E4D8C] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onAddToBag(product, activeColor, sizeCode, imageBoxRef.current);
                    onClose();
                  }}
                  className="mt-6 w-full py-3 px-5 rounded-lg bg-[#1E4D8C] text-white text-sm font-medium hover:bg-[#173D70] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C]"
                >
                  <ShoppingBag className="w-4 h-4" strokeWidth={1.8} />
                  <span>Add to Bag · ${product.price}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
