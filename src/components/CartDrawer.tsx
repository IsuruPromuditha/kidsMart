import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { GarmentImage } from './GarmentImage';

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  colorId: string;
  colorName: string;
  colorHex: string;
  dyeHex: string;
  sizeCode: string;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

const FREE_SHIPPING_THRESHOLD = 95;

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [parentName, setParentName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', onKeyDown);
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 8;
  const total = subtotal + shipping;
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentName.trim() || !email.trim() || !address.trim() || !postalCode.trim()) {
      setErrorMsg('Please complete all delivery details before placing your order.');
      return;
    }
    setErrorMsg('');
    const num = `TF-${Math.floor(1000 + Math.random() * 8999)}`;
    setOrderNumber(num);
    onClearCart();
    setStep('confirmed');
  };

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('bag');
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-stone-950/40 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 w-full max-w-[440px] bg-white h-full flex flex-col border-l border-stone-900/10 shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="px-6 py-5 border-b border-stone-900/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#1E4D8C]" strokeWidth={1.8} />
                <h2 className="font-display text-lg font-semibold text-stone-900">
                  {step === 'bag'
                    ? 'Your Bag'
                    : step === 'checkout'
                    ? 'Delivery Details'
                    : 'Order Confirmed'}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close bag"
                className="w-9 h-9 rounded-full hover:bg-[#F3F2EE] flex items-center justify-center text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            {step === 'bag' && items.length > 0 && (
              <div className="px-6 py-3.5 bg-[#FAF9F7] border-b border-stone-900/[0.08]">
                <p className="text-xs text-stone-700 mb-2">
                  {remainingForFree === 0
                    ? 'Complimentary carbon-neutral shipping & cotton wash bag unlocked.'
                    : `Add $${remainingForFree} more for free shipping & organic wash bag.`}
                </p>
                <div className="h-1.5 w-full rounded-full bg-stone-200 overflow-hidden">
                  <div
                    className="h-full bg-[#1E4D8C] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {step === 'confirmed' ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="w-12 h-12 text-[#1E4D8C] mx-auto mb-4" strokeWidth={1.6} />
                  <h3 className="font-display text-2xl font-semibold text-stone-900">
                    Order #{orderNumber} Confirmed
                  </h3>
                  <p className="mt-2 text-sm text-stone-600 leading-relaxed max-w-[34ch] mx-auto">
                    Preparing shipment for {parentName}. A care guide and tracking link have been
                    sent to {email}.
                  </p>
                  <div className="mt-6 p-4 rounded-xl bg-[#FAF9F7] border border-stone-900/[0.08] text-left text-xs space-y-1.5 text-stone-600">
                    <p className="font-medium text-stone-900">60-Day Grow-Along Promise</p>
                    <p>
                      If a growth spurt arrives sooner than expected, exchange unworn pieces free of
                      charge within 60 days.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-6 px-6 py-2.5 rounded-lg bg-[#1E4D8C] text-white text-sm font-medium hover:bg-[#173D70] transition-colors cursor-pointer"
                  >
                    Back to Studio
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingBag className="w-10 h-10 text-stone-300 mx-auto mb-3" strokeWidth={1.5} />
                  <p className="font-display text-lg font-medium text-stone-900">Your bag is empty</p>
                  <p className="mt-1.5 text-xs text-stone-500 max-w-[28ch] mx-auto">
                    Spin the 3D ring, recolor a piece, or size your child’s height to add organic
                    essentials.
                  </p>
                </div>
              ) : step === 'bag' ? (
                <ul className="divide-y divide-stone-900/[0.08]">
                  {items.map((item) => (
                    <li key={item.key} className="py-4 flex gap-4">
                      <div className="w-20 h-26 rounded-lg overflow-hidden bg-[#ECEBE6] shrink-0">
                        <GarmentImage
                          src={item.image}
                          alt={`${item.name} in ${item.colorName}`}
                          dyeHex={item.dyeHex}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold text-stone-900 truncate">
                              {item.name}
                            </h3>
                            <span className="font-mono text-sm font-medium text-stone-900 tabular-nums shrink-0">
                              ${item.price * item.quantity}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-stone-500 flex items-center gap-1.5">
                            <span
                              className="inline-block w-2.5 h-2.5 rounded-full border border-stone-900/15"
                              style={{ backgroundColor: item.colorHex }}
                            />
                            <span>{item.colorName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">Size {item.sizeCode}</span>
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-lg border border-stone-900/15">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, -1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 flex items-center justify-center text-stone-600 hover:text-stone-900 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-mono tabular-nums text-stone-900">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center text-stone-600 hover:text-stone-900 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`Remove ${item.name}`}
                            className="p-1.5 text-stone-400 hover:text-stone-800 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" strokeWidth={1.7} />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <form id="tuft-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
                  <div className="p-3.5 rounded-xl bg-[#FAF9F7] border border-stone-900/[0.08] text-xs text-stone-600 flex items-center justify-between">
                    <span>Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} pieces)</span>
                    <span className="font-mono font-semibold text-stone-900 tabular-nums">
                      ${total}
                    </span>
                  </div>

                  <div>
                    <label htmlFor="checkout-name" className="block text-xs font-medium text-stone-700 mb-1">
                      Parent / Guardian Name
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      placeholder="Clara Lindqvist"
                      className="w-full h-10 px-3 rounded-lg border border-stone-900/15 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#1E4D8C]"
                    />
                  </div>

                  <div>
                    <label htmlFor="checkout-email" className="block text-xs font-medium text-stone-700 mb-1">
                      Receipt & Care Guide Email
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="clara@family.org"
                      className="w-full h-10 px-3 rounded-lg border border-stone-900/15 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#1E4D8C]"
                    />
                  </div>

                  <div>
                    <label htmlFor="checkout-address" className="block text-xs font-medium text-stone-700 mb-1">
                      Street Address
                    </label>
                    <input
                      id="checkout-address"
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="42 Maplewood Terrace"
                      className="w-full h-10 px-3 rounded-lg border border-stone-900/15 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#1E4D8C]"
                    />
                  </div>

                  <div>
                    <label htmlFor="checkout-postal" className="block text-xs font-medium text-stone-700 mb-1">
                      Postal Code
                    </label>
                    <input
                      id="checkout-postal"
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="94107"
                      className="w-full h-10 px-3 rounded-lg border border-stone-900/15 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#1E4D8C]"
                    />
                  </div>

                  {errorMsg && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {errorMsg}
                    </p>
                  )}
                </form>
              )}
            </div>

            {/* Drawer Footer */}
            {items.length > 0 && step !== 'confirmed' && (
              <div className="p-6 border-t border-stone-900/[0.08] bg-[#FAF9F7] space-y-3">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-stone-600">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums text-stone-900">${subtotal}</span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>Shipping</span>
                    <span className="font-mono tabular-nums text-stone-900">
                      {shipping === 0 ? 'Free' : `$${shipping}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold text-stone-900 pt-2 border-t border-stone-900/[0.08]">
                    <span>Total</span>
                    <span className="font-mono tabular-nums">${total}</span>
                  </div>
                </div>

                {step === 'bag' ? (
                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="w-full py-3 px-4 rounded-lg bg-[#1E4D8C] text-white text-sm font-medium hover:bg-[#173D70] transition-colors cursor-pointer"
                  >
                    Continue to Checkout
                  </button>
                ) : (
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => setStep('bag')}
                      className="px-4 py-3 rounded-lg border border-stone-900/15 bg-white text-stone-700 text-sm font-medium hover:bg-stone-50 cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      form="tuft-checkout-form"
                      className="flex-1 py-3 px-4 rounded-lg bg-[#1E4D8C] text-white text-sm font-medium hover:bg-[#173D70] transition-colors cursor-pointer"
                    >
                      Confirm Order · ${total}
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
