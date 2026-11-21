import { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpDown, Ruler, ShoppingBag } from 'lucide-react';
import {
  PRODUCTS,
  SIZE_SPECS,
  SWATCHES,
  getSizeForHeight,
  type GarmentProduct,
  type SwatchColor,
} from '../data/catalog';
import { GarmentImage } from './GarmentImage';

interface DraggableHeightChartProps {
  selectedColors: Record<string, string>;
  onSelectColor: (productId: string, colorId: string) => void;
  onAddToBag: (
    product: GarmentProduct,
    color: SwatchColor,
    sizeCode: string,
    sourceEl?: HTMLElement | null,
  ) => void;
}

const MIN_CM = 74;
const MAX_CM = 134;

function cmToFeetInches(cm: number): string {
  const totalInches = Math.round(cm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${feet}′ ${inches}″`;
}

export function DraggableHeightChart({
  selectedColors,
  onSelectColor,
  onAddToBag,
}: DraggableHeightChartProps) {
  const [heightCm, setHeightCm] = useState(104);
  const [productId, setProductId] = useState(PRODUCTS[0].id);
  const [isDragging, setIsDragging] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const previewCardRef = useRef<HTMLDivElement>(null);

  const activeProduct = PRODUCTS.find((p) => p.id === productId) || PRODUCTS[0];
  const colorId = selectedColors[activeProduct.id] || activeProduct.defaultColorId;
  const activeColor = SWATCHES.find((s) => s.id === colorId) || SWATCHES[0];

  const matchedSize = useMemo(() => getSizeForHeight(heightCm), [heightCm]);
  const progress = (heightCm - MIN_CM) / (MAX_CM - MIN_CM); // 0 -> 1

  // Garment scales proportionally from 0.70 (74 cm) to 1.10 (134 cm)
  const garmentScale = 0.70 + progress * 0.40;
  // Cuff extension unfolds cleanly as child approaches the upper range of current size
  const sizeSpan = matchedSize.maxCm - matchedSize.minCm;
  const inSizeProgress = Math.max(0, Math.min(1, (heightCm - matchedSize.minCm) / (sizeSpan || 1)));
  const cuffUnfoldCm = +(inSizeProgress * matchedSize.cuffAllowanceCm).toFixed(1);

  const updateFromClientY = (clientY: number) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    // Top of track = MAX_CM (134), Bottom = MIN_CM (74)
    const relY = Math.max(0, Math.min(rect.height, clientY - rect.top));
    const ratio = 1 - relY / rect.height;
    const nextCm = Math.round(MIN_CM + ratio * (MAX_CM - MIN_CM));
    setHeightCm(nextCm);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientY(e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientY(e.clientY);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const rulerMarks = [134, 124, 114, 104, 94, 84, 74];

  return (
    <section id="height-chart" className="py-16 lg:py-24 bg-[#FAF9F7] border-b border-stone-900/[0.08]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-stone-500 mb-2">
              Grow-Along Sizing · Extendable Cuffs
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-stone-900 text-balance">
              Drag the height chart to see the clothes grow with your child.
            </h2>
          </div>

          {/* Quick Age Presets for instant jumping */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F3F2EE] shrink-0">
            {SIZE_SPECS.map((spec) => {
              const mid = Math.round((spec.minCm + spec.maxCm) / 2);
              const isCurrent = matchedSize.code === spec.code;
              return (
                <button
                  key={spec.code}
                  type="button"
                  onClick={() => setHeightCm(mid)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium tabular-nums transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C] ${
                    isCurrent
                      ? 'bg-white text-stone-900 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {spec.code}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-stone-900/[0.08] p-5 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Interactive Draggable Architectural Ruler */}
            <div className="lg:col-span-4 flex flex-col justify-between bg-[#F3F2EE] rounded-xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-700">
                  <Ruler className="w-3.5 h-3.5 text-[#1E4D8C]" strokeWidth={1.8} />
                  Child Height
                </span>
                <div className="text-right">
                  <span className="font-mono text-xl font-semibold text-stone-900 tabular-nums">
                    {heightCm} cm
                  </span>
                  <span className="ml-2 font-mono text-xs text-stone-500 tabular-nums">
                    ({cmToFeetInches(heightCm)})
                  </span>
                </div>
              </div>

              {/* Draggable Vertical Ruler Track */}
              <div className="relative flex items-stretch gap-4 my-2 h-[320px] select-none">
                {/* Numeric cm ticks */}
                <div className="flex flex-col justify-between py-1 text-right font-mono text-[11px] text-stone-500 tabular-nums w-12 shrink-0">
                  {rulerMarks.map((cm) => (
                    <span key={cm}>{cm} cm</span>
                  ))}
                </div>

                {/* Interactive Track Area */}
                <div
                  ref={trackRef}
                  role="slider"
                  tabIndex={0}
                  aria-label="Child height in centimeters"
                  aria-valuemin={MIN_CM}
                  aria-valuemax={MAX_CM}
                  aria-valuenow={heightCm}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
                      e.preventDefault();
                      setHeightCm((h) => Math.min(MAX_CM, h + 1));
                    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
                      e.preventDefault();
                      setHeightCm((h) => Math.max(MIN_CM, h - 1));
                    }
                  }}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className={`relative flex-1 rounded-xl bg-white border border-stone-900/10 touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C] ${
                    isDragging ? 'cursor-grabbing' : 'cursor-ns-resize'
                  }`}
                >
                  {/* Ruler subtle horizontal hairline ticks */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-3 inset-y-2 flex flex-col justify-between pointer-events-none"
                  >
                    {Array.from({ length: 13 }).map((_, idx) => (
                      <div
                        key={idx}
                        className={`h-px ${
                          idx % 2 === 0 ? 'bg-stone-300 w-full' : 'bg-stone-200 w-1/2'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Active Fill Bar from Bottom */}
                  <div
                    className="absolute bottom-0 inset-x-0 bg-[#1E4D8C]/[0.08] rounded-b-xl pointer-events-none transition-[height] duration-75"
                    style={{ height: `${progress * 100}%` }}
                  />

                  {/* Draggable Ruler Handle */}
                  <motion.div
                    animate={{ top: `${(1 - progress) * 100}%` }}
                    transition={
                      isDragging
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 320, damping: 28 }
                    }
                    className="absolute inset-x-2 -translate-y-1/2 h-11 rounded-lg bg-[#1E4D8C] text-white shadow-md flex items-center justify-between px-3 pointer-events-none"
                  >
                    <span className="text-xs font-medium whitespace-nowrap">
                      Size {matchedSize.code}
                    </span>
                    <ArrowUpDown className="w-4 h-4 opacity-90 shrink-0" strokeWidth={1.8} />
                  </motion.div>
                </div>
              </div>

              <p className="mt-3 text-xs text-stone-500">
                Drag handle vertically or use arrow keys to adjust height.
              </p>
            </div>

            {/* Proportional Live Garment Scaling Stage */}
            <div className="lg:col-span-5 flex flex-col items-center justify-between rounded-xl bg-[#ECEBE6] border border-stone-900/[0.06] p-5 relative overflow-hidden min-h-[380px]">
              {/* Top height guide bar */}
              <div className="w-full flex items-center justify-between text-xs text-stone-600 z-10">
                <span>Proportional Scale</span>
                <span className="font-mono tabular-nums text-stone-900 font-medium">
                  {Math.round(garmentScale * 100)}% scale
                </span>
              </div>

              {/* Scaling Garment Stage */}
              <div className="flex-1 w-full flex items-center justify-center relative py-4">
                {/* Architectural subtle baseline */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-3 inset-x-8 h-px bg-stone-900/15"
                />

                <motion.div
                  ref={previewCardRef}
                  animate={{ scale: garmentScale }}
                  transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                  className="w-[210px] sm:w-[235px] aspect-[3/4] rounded-xl overflow-hidden shadow-[0_20px_38px_-14px_rgba(24,24,27,0.16)] bg-[#ECEBE6] relative"
                >
                  <GarmentImage
                    src={activeProduct.image}
                    alt={`${activeProduct.name} scaled for ${heightCm} cm`}
                    dyeHex={activeColor.dyeHex}
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              </div>

              {/* Cuff growth allowance caption */}
              <div className="w-full flex items-center justify-between text-xs text-stone-600 pt-2 border-t border-stone-900/[0.08] z-10">
                <span>Turn-down cuff allowance</span>
                <span className="font-mono tabular-nums text-[#1E4D8C] font-medium">
                  +{cuffUnfoldCm} cm of +{matchedSize.cuffAllowanceCm} cm used
                </span>
              </div>
            </div>

            {/* Right Column: Garment Picker & Exact Fit Specs */}
            <div className="lg:col-span-3 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-stone-500 mb-2">Preview Piece</p>
                <div className="space-y-1.5">
                  {PRODUCTS.map((p) => {
                    const isSelected = p.id === activeProduct.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setProductId(p.id)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C] ${
                          isSelected
                            ? 'bg-stone-900 text-white'
                            : 'bg-[#F3F2EE] text-stone-700 hover:bg-stone-200/70'
                        }`}
                      >
                        <span className="truncate">{p.name}</span>
                        <span className="font-mono tabular-nums opacity-80 ml-2">${p.price}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Colorway Dots */}
                <div className="mt-5">
                  <p className="text-xs font-medium text-stone-500 mb-2">
                    Dye Shade · <span className="text-stone-800">{activeColor.name}</span>
                  </p>
                  <div className="flex items-center gap-2">
                    {SWATCHES.map((sw) => (
                      <button
                        key={sw.id}
                        type="button"
                        onClick={() => onSelectColor(activeProduct.id, sw.id)}
                        aria-label={`Select ${sw.name}`}
                        className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                          sw.id === activeColor.id
                            ? 'ring-2 ring-stone-900 ring-offset-2 scale-110'
                            : 'border border-stone-900/15 hover:scale-105'
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      />
                    ))}
                  </div>
                </div>

                {/* Exact Garment Measurements Table */}
                <div className="mt-5 pt-4 border-t border-stone-900/[0.08] space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-stone-500">Recommended Size</span>
                    <span className="font-semibold text-stone-900">{matchedSize.label}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Height Range</span>
                    <span className="font-mono tabular-nums text-stone-800">
                      {matchedSize.minCm}–{matchedSize.maxCm} cm
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Chest Measure</span>
                    <span className="font-mono tabular-nums text-stone-800">
                      {matchedSize.chestCm} cm
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Garment Length</span>
                    <span className="font-mono tabular-nums text-stone-800">
                      {matchedSize.lengthCm} cm
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onAddToBag(activeProduct, activeColor, matchedSize.code, previewCardRef.current)
                }
                className="mt-6 w-full py-3 px-4 rounded-lg bg-[#1E4D8C] text-white text-sm font-medium hover:bg-[#173D70] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C]"
              >
                <ShoppingBag className="w-4 h-4" strokeWidth={1.8} />
                <span>Add Size {matchedSize.code}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
