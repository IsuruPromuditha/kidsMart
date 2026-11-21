import { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { ChevronLeft, ChevronRight, ShoppingBag, Sparkles } from 'lucide-react';
import { PRODUCTS, SWATCHES, type GarmentProduct, type SwatchColor } from '../data/catalog';
import { GarmentImage } from './GarmentImage';

interface HeroRingStageProps {
  selectedColors: Record<string, string>;
  onCycleColor: (productId: string) => void;
  onSelectColor: (productId: string, colorId: string) => void;
  onAddToBag: (
    product: GarmentProduct,
    color: SwatchColor,
    sizeCode: string,
    sourceEl?: HTMLElement | null,
  ) => void;
  onSelectProduct: (product: GarmentProduct) => void;
  onExploreCollection: () => void;
}

interface RingCardProps {
  product: GarmentProduct;
  index: number;
  total: number;
  radius: number;
  springAngle: MotionValue<number>;
  dyeColor: SwatchColor;
  isFront: boolean;
  popTrigger: number;
  onCardClick: (index: number, el: HTMLElement) => void;
  onQuickBag: (product: GarmentProduct, color: SwatchColor, el: HTMLElement) => void;
}

function RingCard({
  product,
  index,
  total,
  radius,
  springAngle,
  dyeColor,
  isFront,
  popTrigger,
  onCardClick,
  onQuickBag,
}: RingCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const baseOffset = (360 / total) * index;

  const transform = useTransform(springAngle, (angle) => {
    const deg = angle + baseOffset;
    const rad = (deg * Math.PI) / 180;
    const x = Math.sin(rad) * radius;
    const z = Math.cos(rad) * radius;
    const depth = (Math.cos(rad) + 1) / 2;
    const scale = 0.64 + 0.36 * depth;
    const rotY = Math.sin(rad) * 26;
    return `translate3d(${x.toFixed(1)}px, 0px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
  });

  const opacity = useTransform(springAngle, (angle) => {
    const rad = ((angle + baseOffset) * Math.PI) / 180;
    const depth = (Math.cos(rad) + 1) / 2;
    return 0.42 + 0.58 * depth;
  });

  const zIndex = useTransform(springAngle, (angle) => {
    const rad = ((angle + baseOffset) * Math.PI) / 180;
    return Math.round(((Math.cos(rad) + 1) / 2) * 100);
  });

  return (
    <motion.div
      ref={cardRef}
      style={{
        transform,
        opacity,
        zIndex,
        transformStyle: 'preserve-3d',
      }}
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[186px] sm:w-[216px] select-none"
    >
      <motion.div
        key={`${product.id}-${popTrigger}`}
        initial={popTrigger > 0 ? { scale: 1.07 } : false}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 20 }}
        onClick={(e) => {
          e.stopPropagation();
          if (cardRef.current) {
            onCardClick(index, cardRef.current);
          }
        }}
        className={`group relative rounded-2xl overflow-hidden bg-[#ECEBE6] border transition-shadow duration-200 cursor-pointer ${
          isFront
            ? 'border-stone-900/15 shadow-[0_24px_48px_-16px_rgba(24,24,27,0.18)]'
            : 'border-stone-900/[0.07] shadow-[0_12px_28px_-12px_rgba(24,24,27,0.1)]'
        }`}
      >
        <div className="aspect-[3/4] w-full overflow-hidden bg-[#ECEBE6]">
          <GarmentImage
            src={product.image}
            alt={`${product.name} in ${dyeColor.name}`}
            dyeHex={dyeColor.dyeHex}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>

        {/* Subtle bottom caption bar */}
        <div className="px-3.5 py-2.5 bg-white/95 backdrop-blur-sm border-t border-stone-900/[0.06] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-stone-900 truncate">{product.name}</p>
            <p className="text-[11px] text-stone-500 flex items-center gap-1.5 mt-0.5">
              <span
                className="inline-block w-2.5 h-2.5 rounded-full border border-stone-900/15 shrink-0"
                style={{ backgroundColor: dyeColor.hex }}
              />
              <span className="truncate">{dyeColor.name}</span>
            </p>
          </div>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              if (cardRef.current) {
                onQuickBag(product, dyeColor, cardRef.current);
              }
            }}
            aria-label={`Add ${product.name} in ${dyeColor.name} to bag`}
            className="w-8 h-8 rounded-lg bg-[#1E4D8C] text-white flex items-center justify-center hover:bg-[#173D70] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C]"
          >
            <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.9} />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function HeroRingStage({
  selectedColors,
  onCycleColor,
  onSelectColor,
  onAddToBag,
  onSelectProduct,
  onExploreCollection,
}: HeroRingStageProps) {
  const total = PRODUCTS.length;
  const stepDeg = 360 / total;

  const targetAngle = useMotionValue(0);
  const springAngle = useSpring(targetAngle, { stiffness: 120, damping: 24, mass: 0.85 });

  const [frontIndex, setFrontIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('2-3Y');
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [ringRadius, setRingRadius] = useState(225);
  const [popCounts, setPopCounts] = useState<Record<string, number>>({});

  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startAngle: number;
    moved: boolean;
    lastX: number;
    velocity: number;
  }>({
    active: false,
    startX: 0,
    startAngle: 0,
    moved: false,
    lastX: 0,
    velocity: 0,
  });

  const activeTrayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateRadius = () => {
      setRingRadius(window.innerWidth < 640 ? 148 : 225);
    };
    updateRadius();
    window.addEventListener('resize', updateRadius);
    return () => window.removeEventListener('resize', updateRadius);
  }, []);

  // Gentle auto-rotation unless user is hovering/dragging or prefers reduced motion
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(48, now - lastTime);
      lastTime = now;

      if (!isPaused && !dragStateRef.current.active) {
        targetAngle.set(targetAngle.get() - dt * 0.009);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused, targetAngle]);

  // Track which garment sits nearest front (0 deg)
  useMotionValueEvent(springAngle, 'change', (latest) => {
    let bestIdx = 0;
    let bestCos = -2;
    for (let i = 0; i < total; i++) {
      const rad = ((latest + i * stepDeg) * Math.PI) / 180;
      const c = Math.cos(rad);
      if (c > bestCos) {
        bestCos = c;
        bestIdx = i;
      }
    }
    if (bestIdx !== frontIndex) {
      setFrontIndex(bestIdx);
    }
  });

  const activeProduct = PRODUCTS[frontIndex];
  const activeColor = useMemo(() => {
    const colorId = selectedColors[activeProduct.id] || activeProduct.defaultColorId;
    return SWATCHES.find((s) => s.id === colorId) || SWATCHES[0];
  }, [activeProduct, selectedColors]);

  const snapToIndex = (index: number) => {
    const current = targetAngle.get();
    const desiredMod = (-index * stepDeg) % 360;
    const currentMod = current % 360;
    let delta = desiredMod - currentMod;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    targetAngle.set(current + delta);
  };

  const stepRing = (direction: -1 | 1) => {
    const nextIdx = (frontIndex + direction + total) % total;
    snapToIndex(nextIdx);
  };

  const handleCardClick = (index: number) => {
    if (dragStateRef.current.moved) return;
    const product = PRODUCTS[index];
    if (index === frontIndex) {
      onCycleColor(product.id);
      setPopCounts((prev) => ({ ...prev, [product.id]: (prev[product.id] || 0) + 1 }));
    } else {
      snapToIndex(index);
      onCycleColor(product.id);
      setPopCounts((prev) => ({ ...prev, [product.id]: (prev[product.id] || 0) + 1 }));
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startAngle: targetAngle.get(),
      moved: false,
      lastX: e.clientX,
      velocity: 0,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.startX;
    if (Math.abs(dx) > 6) {
      dragStateRef.current.moved = true;
    }
    dragStateRef.current.velocity = e.clientX - dragStateRef.current.lastX;
    dragStateRef.current.lastX = e.clientX;
    targetAngle.set(dragStateRef.current.startAngle + dx * 0.35);
  };

  const handlePointerUp = () => {
    if (!dragStateRef.current.active) return;
    const inertia = dragStateRef.current.velocity * 2.4;
    dragStateRef.current.active = false;
    setIsDragging(false);
    if (Math.abs(inertia) > 3) {
      targetAngle.set(targetAngle.get() + inertia);
    }
    setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 50);
  };

  return (
    <section
      id="ring-stage"
      className="relative border-b border-stone-900/[0.08] bg-[#FAF9F7] overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-10 pb-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wide text-stone-500 mb-3">
              Organic Everyday Wardrobe · Ages 9M – 9Y
            </p>
            <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-semibold tracking-tight leading-[1.08] text-stone-900 text-balance">
              Soft clothes made for big little days.
            </h1>
            <p className="mt-5 text-[15px] sm:text-base leading-relaxed text-stone-600 max-w-[44ch]">
              Gentle, breathable organic cotton crafted to move with curious kids. Spin our 3D ring,
              tap any piece to try a natural dye, and send favorites straight to your bag.
            </p>

            {/* Primary CTA & Quiet Secondary Action */}
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreCollection}
                className="px-6 py-3 rounded-lg bg-[#1E4D8C] text-white text-sm font-medium hover:bg-[#173D70] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1E4D8C]"
              >
                Shop the Collection
              </button>
              <a
                href="#height-chart"
                className="px-4 py-3 text-sm font-medium text-stone-800 hover:text-[#1E4D8C] transition-colors whitespace-nowrap shrink-0 underline underline-offset-4 decoration-stone-300 hover:decoration-[#1E4D8C]"
              >
                Check Fit by Height
              </a>
            </div>

            {/* Parent Trust Metadata (unboxed, clean separators) */}
            <div className="mt-8 pt-6 border-t border-stone-900/[0.08] flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-stone-500">
              <span>GOTS Certified Organic</span>
              <span aria-hidden="true">·</span>
              <span>OEKO-TEX Class I</span>
              <span aria-hidden="true">·</span>
              <span>60-Day Grow Exchanges</span>
            </div>
          </div>

          {/* 3D Spring Ring Stage */}
          <div className="lg:col-span-7 flex flex-col items-center">
            <div
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              role="region"
              aria-label="Interactive 3D rotating children's clothing ring"
              className={`relative w-full h-[360px] sm:h-[420px] touch-pan-y select-none ${
                isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
              style={{ perspective: '1350px' }}
            >
              {/* Subtle circular studio stage shadow beneath ring */}
              <div
                aria-hidden="true"
                className="absolute left-1/2 bottom-6 -translate-x-1/2 w-[320px] sm:w-[440px] h-10 rounded-full bg-stone-900/[0.05] blur-xl pointer-events-none"
              />

              {PRODUCTS.map((product, index) => {
                const colorId = selectedColors[product.id] || product.defaultColorId;
                const dyeColor = SWATCHES.find((s) => s.id === colorId) || SWATCHES[0];

                return (
                  <RingCard
                    key={product.id}
                    product={product}
                    index={index}
                    total={total}
                    radius={ringRadius}
                    springAngle={springAngle}
                    dyeColor={dyeColor}
                    isFront={index === frontIndex}
                    popTrigger={popCounts[product.id] || 0}
                    onCardClick={handleCardClick}
                    onQuickBag={(p, c, el) => onAddToBag(p, c, selectedSize, el)}
                  />
                );
              })}

              {/* Ring Step Controls */}
              <div className="absolute inset-y-0 left-0 flex items-center z-50 pointer-events-none">
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => stepRing(1)}
                  aria-label="Rotate ring left"
                  className="pointer-events-auto w-10 h-10 rounded-full bg-white/90 border border-stone-900/10 shadow-sm flex items-center justify-center text-stone-700 hover:text-stone-950 hover:bg-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C]"
                >
                  <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
                </button>
              </div>
              <div className="absolute inset-y-0 right-0 flex items-center z-50 pointer-events-none">
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => stepRing(-1)}
                  aria-label="Rotate ring right"
                  className="pointer-events-auto w-10 h-10 rounded-full bg-white/90 border border-stone-900/10 shadow-sm flex items-center justify-center text-stone-700 hover:text-stone-950 hover:bg-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C]"
                >
                  <ChevronRight className="w-5 h-5" strokeWidth={1.75} />
                </button>
              </div>
            </div>

            {/* Quiet interaction hint */}
            <p className="text-xs text-stone-500 mt-1 mb-4 text-center">
              Drag ring to turn · Tap any garment to recolor · Click bag icon to fly it in
            </p>

            {/* Active Garment Control Tray */}
            <div
              ref={activeTrayRef}
              className="w-full max-w-[580px] rounded-xl bg-white border border-stone-900/[0.08] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-stone-500">
                  <span>{activeProduct.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeProduct.gsm}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums font-mono text-stone-800 font-medium">
                    ${activeProduct.price}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectProduct(activeProduct)}
                  className="font-display text-lg font-semibold text-stone-900 hover:text-[#1E4D8C] transition-colors text-left truncate block cursor-pointer"
                >
                  {activeProduct.name}
                </button>

                {/* Color Swatches */}
                <div className="flex items-center gap-2 mt-2.5" role="group" aria-label="Choose garment dye">
                  {SWATCHES.map((swatch) => {
                    const isSelected = swatch.id === activeColor.id;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => {
                          onSelectColor(activeProduct.id, swatch.id);
                          setPopCounts((prev) => ({
                            ...prev,
                            [activeProduct.id]: (prev[activeProduct.id] || 0) + 1,
                          }));
                        }}
                        title={swatch.name}
                        aria-label={`Recolor to ${swatch.name}`}
                        aria-pressed={isSelected}
                        className={`w-6 h-6 rounded-full transition-transform duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C] focus-visible:ring-offset-2 ${
                          isSelected
                            ? 'ring-2 ring-stone-900 ring-offset-2 scale-110'
                            : 'border border-stone-900/15 hover:scale-105'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    );
                  })}
                  <span className="text-xs text-stone-500 ml-1 whitespace-nowrap">
                    {activeColor.name}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <label htmlFor="ring-size-select" className="sr-only">
                  Select age size
                </label>
                <select
                  id="ring-size-select"
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                  className="h-10 px-2.5 rounded-lg border border-stone-900/12 bg-[#FAF9F7] text-xs font-medium text-stone-800 tabular-nums cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C]"
                >
                  {activeProduct.availableSizes.map((sz) => (
                    <option key={sz} value={sz}>
                      {sz}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    onAddToBag(activeProduct, activeColor, selectedSize, activeTrayRef.current)
                  }
                  className="h-10 px-4 rounded-lg bg-[#1E4D8C] text-white text-xs font-medium hover:bg-[#173D70] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C]"
                >
                  <Sparkles className="w-3.5 h-3.5 opacity-90" strokeWidth={1.8} />
                  <span>Add to Bag</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
