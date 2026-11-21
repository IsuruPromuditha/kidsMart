import { ArrowUpRight } from 'lucide-react';
import { REFERRAL_SITE_URL } from '../data/catalog';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#FAF9F7] text-stone-700">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14">
        {/* Trust Guarantees Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 border-b border-stone-900/[0.08]">
          <div>
            <h3 className="font-display text-base font-semibold text-stone-900">
              Certified Infant-Safe Fibers
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              Every garment is spun from GOTS-certified organic cotton and dyed to OEKO-TEX®
              Standard 100 Class I requirements.
            </p>
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-stone-900">
              60-Day Grow-Along Exchanges
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              Kids grow fast. Unworn sizes can be swapped free of charge within 60 days so every
              piece fits right from day one.
            </p>
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-stone-900">
              Hand-Me-Down Built
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              Double-stitched seams, natural corozo buttons, and extendable cuffs engineered to
              last through siblings.
            </p>
          </div>
        </div>

        {/* Bottom Attribution & Referral Link */}
        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-stone-500">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="font-display text-base font-bold text-stone-900">tuft.</span>
            <button
              type="button"
              onClick={() => onNavigate('ring-stage')}
              className="hover:text-stone-900 transition-colors cursor-pointer"
            >
              3D Ring
            </button>
            <button
              type="button"
              onClick={() => onNavigate('fabric-lens')}
              className="hover:text-stone-900 transition-colors cursor-pointer"
            >
              Fabric Lens
            </button>
            <button
              type="button"
              onClick={() => onNavigate('height-chart')}
              className="hover:text-stone-900 transition-colors cursor-pointer"
            >
              Height Chart
            </button>
            <button
              type="button"
              onClick={() => onNavigate('collection')}
              className="hover:text-stone-900 transition-colors cursor-pointer"
            >
              Collection
            </button>
          </div>

          <a
            href={REFERRAL_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-stone-700 hover:text-[#1E4D8C] font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <span>Reference Template · studio.smartduke.com/demo/tuft</span>
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.8} />
          </a>
        </div>
      </div>
    </footer>
  );
}
