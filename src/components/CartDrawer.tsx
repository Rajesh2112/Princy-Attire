import React from 'react';
import { X, Trash2, ShoppingBag, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import { CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (index: number, newQty: number) => void;
  onRemoveItem: (index: number) => void;
  onCheckout: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const FREE_SHIPPING_THRESHOLD = 150;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const freeShippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" id="cart-drawer-overlay">
      {/* Absolute background shroud */}
      <div
        className="absolute inset-0 bg-stone-950/70 backdrop-blur-xs transition-opacity cursor-pointer"
        onClick={onClose}
        id="cart-shroud"
      />

      {/* Styled Side Panel Wrapper */}
      <div 
        className="relative w-full max-w-md bg-stone-900 border-l border-stone-850 h-full flex flex-col justify-between shadow-2xl animate-slide-in"
        id="cart-drawer-panel"
      >
        
        {/* Drawer Header */}
        <div className="p-6 border-b border-stone-800 flex items-center justify-between" id="cart-header">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-amber-500" />
            <h3 className="font-serif text-lg font-semibold text-stone-100 tracking-wide uppercase">
              Your Couture Portfolio
            </h3>
            <span className="text-xs bg-stone-950 border border-stone-800 px-2 py-0.5 rounded-full text-stone-400 font-sans">
              {cartItems.length}
            </span>
          </div>
          
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-white hover:bg-stone-955 rounded-full cursor-pointer"
            id="btn-close-cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Free Shipping Threshold Meter */}
        {cartItems.length > 0 && (
          <div className="bg-stone-950 px-6 py-3 border-b border-stone-850" id="cart-shipping-incentive">
            {remainingForFreeShipping > 0 ? (
              <p className="text-stone-300 text-xs font-sans tracking-wide mb-1.5">
                Add <span className="text-amber-400 font-semibold">${remainingForFreeShipping}</span> more to unlock <strong>Free Worldwide Shipping</strong>.
              </p>
            ) : (
              <p className="text-emerald-400 text-xs font-sans tracking-wide mb-1.5 flex items-center gap-1">
                <Sparkles className="w-4 h-4 animate-spin text-amber-500" />
                Congratulations! You’ve unlocked <strong>Free Priority Shipping</strong>.
              </p>
            )}
            
            <div className="w-full bg-stone-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-amber-600 h-1.5 transition-all duration-500 rounded-full"
                style={{ width: `${freeShippingProgress}%` }}
                id="shipping-progress-bar"
              />
            </div>
          </div>
        )}

        {/* Scrollable List Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4" id="cart-scroll-items">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-20" id="cart-empty-view">
              <div className="p-4 bg-stone-950/60 rounded-full border border-stone-800/80 mb-4 text-stone-500">
                <ShoppingBag className="w-10 h-10" />
              </div>
              <h4 className="font-serif text-md text-stone-100 tracking-wide mb-1 lowercase first-letter:uppercase">
                Your portfolio is empty.
              </h4>
              <p className="text-xs text-stone-500 max-w-xs font-sans leading-relaxed mb-6">
                Browse our collections of classical sarees, bridal lehengas, and royal mens couture to assemble your festive style.
              </p>
              <button
                onClick={onClose}
                className="text-xs font-serif tracking-widest uppercase font-semibold text-amber-500 hover:text-amber-400 bg-stone-950 border border-amber-950 hover:border-amber-500 px-6 py-2.5 rounded transition-all cursor-pointer"
                id="btn-return-shop"
              >
                Explore Catalog
              </button>
            </div>
          ) : (
            cartItems.map((item, idx) => (
              <div
                key={`${item.product.id}-${item.selectedSize}-${idx}`}
                className="flex gap-4 p-3 bg-stone-950/65 border border-stone-850/70 hover:border-amber-500/20 rounded-xl transition-all"
                id={`cart-item-${idx}`}
              >
                {/* Thumbnails */}
                <div className="w-20 h-24 rounded-lg overflow-hidden bg-stone-900 border border-stone-800 shrink-0" id={`cart-thumb-box-${idx}`}>
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    id={`cart-thumb-img-${idx}`}
                  />
                </div>

                {/* Info and modulators */}
                <div className="flex-1 flex flex-col justify-between py-1" id={`cart-item-details-${idx}`}>
                  <div>
                    <h4 className="font-serif text-[13px] font-medium text-stone-200 line-clamp-1 hover:text-amber-300 cursor-pointer" id={`cart-item-title-${idx}`}>
                      {item.product.name}
                    </h4>
                    <div className="flex gap-2 items-center text-[10px] uppercase font-sans text-stone-400 mt-1" id={`cart-item-meta-${idx}`}>
                      <span>Size: <strong className="text-stone-100">{item.selectedSize}</strong></span>
                      <span className="text-stone-700">|</span>
                      <span>Fabric: <strong className="text-stone-100">{item.product.fabric.split(' ')[0]}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between" id={`cart-item-controls-${idx}`}>
                    {/* Quantity Modifier */}
                    <div className="flex items-center border border-stone-800 rounded bg-stone-900" id={`cart-qty-ctrl-${idx}`}>
                      <button
                        onClick={() => onUpdateQuantity(idx, Math.max(1, item.quantity - 1))}
                        className="px-2 py-0.5 text-stone-500 hover:text-white transition-colors cursor-pointer text-xs"
                        id={`btn-cartitem-qty-minus-${idx}`}
                      >
                        -
                      </button>
                      <span className="px-2 text-xs font-semibold text-stone-300" id={`cart-item-current-qty-${idx}`}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQuantity(idx, item.quantity + 1)}
                        className="px-2 py-0.5 text-stone-500 hover:text-white transition-colors cursor-pointer text-xs"
                        id={`btn-cartitem-qty-plus-${idx}`}
                      >
                        +
                      </button>
                    </div>

                    {/* Price & Remove trash button */}
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-serif font-semibold text-amber-500" id={`cart-item-total-${idx}`}>
                        ${(item.product.price * item.quantity).toLocaleString('en-US')}
                      </span>
                      <button
                        onClick={() => onRemoveItem(idx)}
                        className="p-1 text-stone-600 hover:text-red-400 transition-colors cursor-pointer"
                        title="Remove piece"
                        id={`btn-remove-cart-item-${idx}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Bottom Subtotal & Secure Payment Trigger Section */}
        {cartItems.length > 0 && (
          <div className="p-6 border-t border-stone-800 bg-stone-950/80" id="cart-drawer-checkout-sheet">
            <div className="space-y-1.5 mb-6 text-stone-300 text-xs font-sans">
              <div className="flex justify-between" id="cart-breakdown-subtotal">
                <span className="text-stone-500 font-medium">Couture Subtotal</span>
                <span className="text-stone-300 font-serif">${subtotal.toLocaleString('en-US')}</span>
              </div>
              <div className="flex justify-between" id="cart-breakdown-ship">
                <span className="text-stone-500 font-medium">Standard Delivery Cost</span>
                <span className="text-emerald-400 font-sans">
                  {subtotal >= FREE_SHIPPING_THRESHOLD ? 'FREE' : '$15.00'}
                </span>
              </div>
              <div className="flex justify-between border-t border-stone-850 pt-3 text-sm font-semibold" id="cart-breakdown-total">
                <span className="text-stone-200">Estimated Total</span>
                <span className="text-amber-400 font-serif text-base">
                  ${(subtotal + (subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 15)).toLocaleString('en-US')}
                </span>
              </div>
            </div>

            <button
              onClick={onCheckout}
              className="w-full bg-amber-600 hover:bg-amber-700 text-stone-50 py-3.5 rounded-lg font-serif text-xs tracking-[0.2em] uppercase font-semibold transition-all duration-300 cursor-pointer flex items-center justify-center gap-1.5 shadow-md hover:shadow-xl"
              id="btn-trigger-checkout"
            >
              Secure Checkout Gate <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-1 text-stone-500 text-[10px] mt-4 uppercase tracking-widest text-center">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
              128-Bit SSL Certified Secure Order Gateway
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
