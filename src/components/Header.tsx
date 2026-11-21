import { forwardRef } from 'react';
import { motion } from 'motion/react';
import { ShoppingBag } from 'lucide-react';

interface HeaderProps {
  cartCount: number;
  bagBounceKey: number;
  onOpenCart: () => void;
  onNavigate: (sectionId: string) => void;
}

export const Header = forwardRef<HTMLButtonElement, HeaderProps>(function Header(
  { cartCount, bagBounceKey, onOpenCart, onNavigate },
  bagButtonRef,
) {
  const navItems = [
    { id: 'ring-stage', label: '3D Ring' },
    { id: 'fabric-lens', label: 'Fabric Lens' },
    { id: 'height-chart', label: 'Height Chart' },
    { id: 'collection', label: 'Collection' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F7]/90 backdrop-blur-md border-b border-stone-900/[0.08]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#ring-stage"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('ring-stage');
          }}
          className="font-display text-2xl font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C] rounded-sm"
        >
          tuft.
        </a>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.id);
              }}
              className="hover:text-stone-900 transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-stone-900/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D8C] rounded-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Bag Action */}
        <div className="flex items-center shrink-0">
          <motion.button
            ref={bagButtonRef}
            key={bagBounceKey}
            initial={bagBounceKey > 0 ? { scale: 1.14 } : false}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 460, damping: 18 }}
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1E4D8C] text-white text-sm font-medium hover:bg-[#173D70] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1E4D8C]"
            aria-label={`Open shopping bag with ${cartCount} items`}
          >
            <ShoppingBag className="w-4 h-4 shrink-0" strokeWidth={1.8} />
            <span>Bag</span>
            <span className="tabular-nums font-mono text-xs opacity-90">({cartCount})</span>
          </motion.button>
        </div>
      </div>
    </header>
  );
});
