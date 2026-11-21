import { AnimatePresence, motion } from 'motion/react';
import { GarmentImage } from './GarmentImage';

export interface FlyingItem {
  id: string;
  image: string;
  dyeHex: string;
  name: string;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
}

interface FlyingGarmentOverlayProps {
  items: FlyingItem[];
  onComplete: (id: string) => void;
}

export function FlyingGarmentOverlay({ items, onComplete }: FlyingGarmentOverlayProps) {
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden" aria-hidden="true">
      <AnimatePresence>
        {items.map((item) => {
          const midX = (item.startX + item.targetX) / 2;
          const arcLiftY = Math.min(item.startY, item.targetY) - 90;

          return (
            <motion.div
              key={item.id}
              initial={{
                x: item.startX - 44,
                y: item.startY - 56,
                scale: 1,
                rotate: -4,
                opacity: 0.98,
              }}
              animate={{
                x: [item.startX - 44, midX - 30, item.targetX - 18],
                y: [item.startY - 56, arcLiftY, item.targetY - 18],
                scale: [1, 0.72, 0.22],
                rotate: [-4, 8, 16],
                opacity: [0.98, 0.95, 0],
              }}
              transition={{
                duration: 0.68,
                ease: [0.22, 1, 0.36, 1],
                times: [0, 0.45, 1],
              }}
              onAnimationComplete={() => onComplete(item.id)}
              className="fixed top-0 left-0 w-24 h-30 rounded-xl overflow-hidden shadow-lg border border-stone-900/10 bg-[#E6E5E0]"
            >
              <GarmentImage
                src={item.image}
                alt={item.name}
                dyeHex={item.dyeHex}
                className="w-full h-full object-cover"
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
