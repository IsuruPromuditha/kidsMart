import { useRef, useState } from 'react';
import { motion, useSpring } from 'motion/react';
import { Search } from 'lucide-react';
import { FABRIC_MACRO_IMAGE, FABRIC_WEAVES } from '../data/catalog';

export function FabricMagnifier() {
  const [activeWeaveId, setActiveWeaveId] = useState(FABRIC_WEAVES[0].id);
  const [activeHotspotId, setActiveHotspotId] = useState(FABRIC_WEAVES[0].hotspots[0].id);
  const [isTracking, setIsTracking] = useState(false);
  const [imgError, setImgError] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);

  const lensXPct = useSpring(48, { stiffness: 260, damping: 28 });
  const lensYPct = useSpring(42, { stiffness: 260, damping: 28 });
  const [coords, setCoords] = useState({ x: 48, y: 42 });

  const activeWeave = FABRIC_WEAVES.find((w) => w.id === activeWeaveId) || FABRIC_WEAVES[0];
  const activeHotspot =
    activeWeave.hotspots.find((h) => h.id === activeHotspotId) || activeWeave.hotspots[0];

  const moveLensTo = (xPct: number, yPct: number) => {
    const clampedX = Math.max(8, Math.min(92, xPct));
    const clampedY = Math.max(8, Math.min(92, yPct));
    lensXPct.set(clampedX);
    lensYPct.set(clampedY);
    setCoords({ x: Math.round(clampedX), y: Math.round(clampedY) });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    setIsTracking(true);
    moveLensTo(xPct, yPct);
  };

  const handleSelectHotspot = (id: string, xPct: number, yPct: number) => {
    setActiveHotspotId(id);
    setIsTracking(false);
    moveLensTo(xPct, yPct);
  };

  return (
    <section id="fabric-lens" className="py-16 lg:py-24 bg-[#F3F2EE] border-b border-stone-900/[0.08]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-stone-500 mb-2">
            Material Transparency · Optical Weave Inspection
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-stone-900 text-balance">
            Watch a magnifying lens open into the fabric.
          </h2>
          <p className="mt-3 text-[15px] text-stone-600 leading-relaxed">
            Parents deserve to know exactly what sits against a child’s skin. Glide across the
            swatch to inspect yarn twist, airflow loops, and unbleached organic finish at 2.6×
            optical zoom.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Interactive Magnifying Lens Canvas */}
          <div className="lg:col-span-6 flex flex-col">
            <div
              ref={stageRef}
              onPointerEnter={handlePointerMove}
              onPointerMove={handlePointerMove}
              onPointerLeave={() => setIsTracking(false)}
              className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[#E5E2DA] border border-stone-900/[0.09] cursor-crosshair touch-none select-none"
            >
              {imgError ? (
                <div className="w-full h-full flex items-center justify-center bg-[#E4E0D6] text-stone-600 text-sm">
                  {activeWeave.name} Macro Texture
                </div>
              ) : (
                <img
                  src={FABRIC_MACRO_IMAGE}
                  alt={`${activeWeave.name} macro cotton weave`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              )}

              {/* Subtle weave tint overlay */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none transition-colors duration-300"
                style={{ backgroundColor: activeWeave.tintOverlay }}
              />

              {/* Interactive hotspot markers */}
              {activeWeave.hotspots.map((spot) => {
                const isActive = spot.id === activeHotspot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectHotspot(spot.id, spot.xPct, spot.yPct);
                    }}
                    style={{ left: `${spot.xPct}%`, top: `${spot.yPct}%` }}
                    aria-label={`Inspect ${spot.label}`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center transition-transform duration-150 z-10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C] ${
                      isActive
                        ? 'bg-[#1E4D8C] text-white scale-110 shadow-md'
                        : 'bg-white/90 text-stone-800 border border-stone-900/15 hover:scale-110'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  </button>
                );
              })}

              {/* Optical Magnifying Lens */}
              <motion.div
                style={{
                  left: `${coords.x}%`,
                  top: `${coords.y}%`,
                }}
                animate={{
                  scale: isTracking ? 1.06 : 1,
                }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-40 h-40 sm:w-48 sm:h-48 rounded-full pointer-events-none z-20 border-[3px] border-white/95 shadow-[0_20px_50px_rgba(24,24,27,0.34),inset_0_0_24px_rgba(255,255,255,0.28)] overflow-hidden"
              >
                <div
                  className="w-full h-full"
                  style={{
                    backgroundImage: `url(${FABRIC_MACRO_IMAGE})`,
                    backgroundSize: '260%',
                    backgroundPosition: `${coords.x}% ${coords.y}%`,
                    backgroundRepeat: 'no-repeat',
                  }}
                />
                {/* Subtle weave tint inside lens */}
                <div
                  className="absolute inset-0"
                  style={{ backgroundColor: activeWeave.tintOverlay }}
                />
                {/* Optical glass glare */}
                <div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0) 45%)',
                  }}
                />
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-md bg-stone-900/75 text-white text-[10px] font-mono tabular-nums whitespace-nowrap">
                  2.6× · {activeWeave.gsm}
                </div>
              </motion.div>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-stone-500">
              <span className="inline-flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5" strokeWidth={1.75} />
                Move cursor or tap markers to focus lens
              </span>
              <span className="font-mono tabular-nums">
                X {coords.x}% · Y {coords.y}%
              </span>
            </div>
          </div>

          {/* Right Column: Weave Specs & Inspection Callouts */}
          <div className="lg:col-span-6 flex flex-col justify-between bg-white rounded-2xl border border-stone-900/[0.08] p-6 sm:p-8">
            <div>
              {/* Segmented Weave Filter Control */}
              <div
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F3F2EE] mb-6"
                role="tablist"
                aria-label="Fabric weave selector"
              >
                {FABRIC_WEAVES.map((weave) => {
                  const isSelected = weave.id === activeWeave.id;
                  return (
                    <button
                      key={weave.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => {
                        setActiveWeaveId(weave.id);
                        const first = weave.hotspots[0];
                        handleSelectHotspot(first.id, first.xPct, first.yPct);
                      }}
                      className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C] ${
                        isSelected
                          ? 'bg-white text-stone-900 shadow-sm'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {weave.name}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 mb-2">
                <span className="font-mono tabular-nums text-stone-800 font-medium">
                  {activeWeave.gsm}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeWeave.composition}</span>
              </div>

              <h3 className="font-display text-2xl font-semibold text-stone-900">
                {activeWeave.name}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-stone-600">{activeWeave.summary}</p>

              {/* Interactive Weave Inspection Hotspots */}
              <div className="mt-6 space-y-2.5">
                <p className="text-xs font-medium text-stone-500">
                  Focus Magnifier on Thread Details
                </p>
                {activeWeave.hotspots.map((spot) => {
                  const isSelected = spot.id === activeHotspot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => handleSelectHotspot(spot.id, spot.xPct, spot.yPct)}
                      className={`w-full text-left p-4 rounded-xl border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C] ${
                        isSelected
                          ? 'bg-[#FAF9F7] border-[#1E4D8C]/40'
                          : 'bg-white border-stone-900/[0.08] hover:border-stone-900/20'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-stone-900">{spot.label}</span>
                        <span className="text-xs font-mono tabular-nums text-[#1E4D8C]">
                          {isSelected ? 'Focused' : 'Inspect'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-stone-600">{spot.detail}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Parent Care & Safety Verification */}
            <div className="mt-6 pt-5 border-t border-stone-900/[0.08] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-stone-500">Safety Standard</p>
                <p className="mt-0.5 font-medium text-stone-900">{activeWeave.certification}</p>
              </div>
              <div>
                <p className="text-stone-500">Wash & Longevity</p>
                <p className="mt-0.5 font-medium text-stone-900">{activeWeave.washTemp}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
