/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { PRODUCTS, SWATCHES, type GarmentProduct, type SwatchColor } from './data/catalog';
import { Header } from './components/Header';
import { HeroRingStage } from './components/HeroRingStage';
import { FabricMagnifier } from './components/FabricMagnifier';
import { DraggableHeightChart } from './components/DraggableHeightChart';
import { CollectionSection } from './components/CollectionSection';
import { ProductModal } from './components/ProductModal';
import { CartDrawer, type CartItem } from './components/CartDrawer';
import { FlyingGarmentOverlay, type FlyingItem } from './components/FlyingGarmentOverlay';
import { Footer } from './components/Footer';

export default function App() {
  const [selectedColors, setSelectedColors] = useState<Record<string, string>>(() =>
    Object.fromEntries(PRODUCTS.map((p) => [p.id, p.defaultColorId])),
  );

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeModalProduct, setActiveModalProduct] = useState<GarmentProduct | null>(null);
  const [flyingItems, setFlyingItems] = useState<FlyingItem[]>([]);
  const [bagBounceKey, setBagBounceKey] = useState(0);

  const bagButtonRef = useRef<HTMLButtonElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const navigateToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -64 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectColor = useCallback((productId: string, colorId: string) => {
    setSelectedColors((prev) => ({ ...prev, [productId]: colorId }));
  }, []);

  const handleCycleColor = useCallback((productId: string) => {
    setSelectedColors((prev) => {
      const currentId = prev[productId] || SWATCHES[0].id;
      const idx = SWATCHES.findIndex((s) => s.id === currentId);
      const next = SWATCHES[(idx + 1) % SWATCHES.length];
      return { ...prev, [productId]: next.id };
    });
  }, []);

  const handleAddToBag = useCallback(
    (
      product: GarmentProduct,
      color: SwatchColor,
      sizeCode: string,
      sourceEl?: HTMLElement | null,
    ) => {
      const key = `${product.id}__${color.id}__${sizeCode}`;
      setCartItems((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            colorId: color.id,
            colorName: color.name,
            colorHex: color.hex,
            dyeHex: color.dyeHex,
            sizeCode,
            quantity: 1,
          },
        ];
      });

      const bagRect = bagButtonRef.current?.getBoundingClientRect();
      const sourceRect = sourceEl?.getBoundingClientRect();

      if (bagRect && sourceRect) {
        const flyId = `${key}-${Date.now()}-${Math.random()}`;
        setFlyingItems((prev) => [
          ...prev,
          {
            id: flyId,
            image: product.image,
            dyeHex: color.dyeHex,
            name: product.name,
            startX: sourceRect.left + sourceRect.width / 2,
            startY: sourceRect.top + sourceRect.height / 2,
            targetX: bagRect.left + bagRect.width / 2,
            targetY: bagRect.top + bagRect.height / 2,
          },
        ]);
      } else {
        setBagBounceKey((k) => k + 1);
      }
    },
    [],
  );

  const handleFlyingComplete = useCallback((id: string) => {
    setFlyingItems((prev) => prev.filter((item) => item.id !== id));
    setBagBounceKey((k) => k + 1);
  }, []);

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F7] text-stone-900">
      <Header
        ref={bagButtonRef}
        cartCount={totalCount}
        bagBounceKey={bagBounceKey}
        onOpenCart={() => setIsCartOpen(true)}
        onNavigate={navigateToSection}
      />

      <main className="flex-1">
        <HeroRingStage
          selectedColors={selectedColors}
          onCycleColor={handleCycleColor}
          onSelectColor={handleSelectColor}
          onAddToBag={handleAddToBag}
          onSelectProduct={setActiveModalProduct}
          onExploreCollection={() => navigateToSection('collection')}
        />

        <FabricMagnifier />

        <DraggableHeightChart
          selectedColors={selectedColors}
          onSelectColor={handleSelectColor}
          onAddToBag={handleAddToBag}
        />

        <CollectionSection
          selectedColors={selectedColors}
          onSelectColor={handleSelectColor}
          onAddToBag={handleAddToBag}
          onOpenProduct={setActiveModalProduct}
        />
      </main>

      <Footer onNavigate={navigateToSection} />

      <ProductModal
        product={activeModalProduct}
        selectedColorId={
          activeModalProduct
            ? selectedColors[activeModalProduct.id] || activeModalProduct.defaultColorId
            : SWATCHES[0].id
        }
        onSelectColor={handleSelectColor}
        onClose={() => setActiveModalProduct(null)}
        onAddToBag={handleAddToBag}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      <FlyingGarmentOverlay items={flyingItems} onComplete={handleFlyingComplete} />
    </div>
  );
}
