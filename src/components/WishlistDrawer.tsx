import React from 'react';
import { X, Trash2, ShoppingBag, Heart, Sparkles, ArrowRight } from 'lucide-react';
import { Product } from '../types';
import { PRODUCTS } from '../data';

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  wishlistedIds: string[];
  onToggleWishlist: (product: Product) => void;
  onInstantAddToCart: (product: Product, size: string) => void;
}

export default function WishlistDrawer({
  isOpen,
  onClose,
  wishlistedIds,
  onToggleWishlist,
  onInstantAddToCart,
}: WishlistDrawerProps) {
  if (!isOpen) return null;

  // Filter products in the wishlist
  const wishlistedProducts = PRODUCTS.filter(p => wishlistedIds.includes(p.id));

  // Category filter state
  const [selectedCategory, setSelectedCategory] = React.useState<string>('All');

  // Dynamic unique categories among actually wishlisted products to keep filter clean
  const uniqueCategories = React.useMemo(() => {
    const cats = new Set<string>();
    wishlistedProducts.forEach(p => {
      if (p.category) {
        cats.add(p.category);
      }
    });
    return ['All', ...Array.from(cats)];
  }, [wishlistedProducts]);

  // Handle auto-resetting selectedCategory when its items are removed from wishlist
  React.useEffect(() => {
    if (!uniqueCategories.includes(selectedCategory)) {
      setSelectedCategory('All');
    }
  }, [uniqueCategories, selectedCategory]);

  const filteredProducts = React.useMemo(() => {
    if (selectedCategory === 'All') return wishlistedProducts;
    return wishlistedProducts.filter(p => p.category === selectedCategory);
  }, [wishlistedProducts, selectedCategory]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" id="wishlist-drawer-overlay">
      {/* Absolute background shroud */}
      <div
        className="absolute inset-0 bg-stone-950/70 backdrop-blur-xs transition-opacity cursor-pointer"
        onClick={onClose}
        id="wishlist-shroud"
      />

      {/* Styled Side Panel Wrapper */}
      <div
        className="relative w-full max-w-md bg-stone-900 border-l border-stone-850 h-full flex flex-col justify-between shadow-2xl animate-slide-in"
        id="wishlist-drawer-panel"
      >
        {/* Drawer Header */}
        <div className="p-6 border-b border-stone-800 flex items-center justify-between" id="wishlist-header">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-amber-500 fill-amber-500/20" />
            <h3 className="font-serif text-lg font-semibold text-stone-100 tracking-wide uppercase">
              My Royal Wishlist
            </h3>
            <span className="text-xs bg-stone-950 border border-stone-800 px-2 py-0.5 rounded-full text-stone-400 font-sans">
              {wishlistedProducts.length}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-white hover:bg-stone-850 rounded-full cursor-pointer transition-colors"
            id="btn-close-wishlist"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Category Chips Filter */}
        {wishlistedProducts.length > 0 && (
          <div className="px-6 py-3 border-b border-stone-850 bg-stone-950/40 flex items-center gap-2 overflow-x-auto scrollbar-thin select-none" id="wishlist-category-chips">
            {uniqueCategories.map((cat) => {
              const count = cat === 'All' 
                ? wishlistedProducts.length 
                : wishlistedProducts.filter(p => p.category === cat).length;
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-sans font-semibold tracking-wider uppercase transition-all cursor-pointer border flex items-center gap-1.5 shrink-0 ${
                    isSelected
                      ? 'bg-amber-600 border-amber-600 text-stone-950 font-bold shadow-md'
                      : 'bg-stone-950 border-stone-850 text-stone-400 hover:text-stone-200 hover:border-stone-750'
                  }`}
                  id={`wishlist-chip-${cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                >
                  <span>{cat}</span>
                  <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded-full ${
                    isSelected ? 'bg-stone-950/20 text-stone-950 font-bold' : 'bg-stone-900 text-stone-500'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Scrollable List Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4" id="wishlist-scroll-items">
          {wishlistedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-20" id="wishlist-empty-view">
              <div className="p-4 bg-stone-950/60 rounded-full border border-stone-800/80 mb-4 text-stone-500">
                <Heart className="w-10 h-10" />
              </div>
              <h4 className="font-serif text-md text-stone-100 tracking-wide mb-1">
                Your wishlist is empty.
              </h4>
              <p className="text-xs text-stone-500 max-w-xs font-sans leading-relaxed mb-6">
                Keep track of the royal ensembles and pieces you love. Tap the heart outline on any garment to save it here.
              </p>
              <button
                onClick={onClose}
                className="text-xs font-serif tracking-widest uppercase font-semibold text-amber-500 hover:text-amber-400 bg-stone-950 border border-amber-950 hover:border-amber-500 px-6 py-2.5 rounded transition-all cursor-pointer"
                id="btn-wishlist-return-shop"
              >
                Inquire Masterpieces
              </button>
            </div>
          ) : (
            filteredProducts.map((product) => {
              const defaultSize = product.sizes[0] || 'Standard';
              return (
                <div
                  key={product.id}
                  className="flex gap-4 p-3 bg-stone-950/65 border border-stone-850/70 hover:border-amber-500/20 rounded-xl transition-all"
                  id={`wishlist-item-${product.id}`}
                >
                  {/* Thumbnail */}
                  <div className="w-20 h-24 rounded-lg overflow-hidden bg-stone-900 border border-stone-800 shrink-0 relative">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Info and action buttons */}
                  <div className="flex-1 flex flex-col justify-between py-1">
                    <div>
                      <div className="flex justify-between items-start gap-1">
                        <h4 className="font-serif text-[13px] font-medium text-stone-200 line-clamp-1">
                          {product.name}
                        </h4>
                        <button
                          onClick={() => onToggleWishlist(product)}
                          className="text-stone-500 hover:text-red-400 transition-colors p-0.5"
                          title="Remove from wishlist"
                          id={`btn-remove-wishlist-${product.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[10px] text-amber-500/80 font-sans uppercase tracking-wider mt-0.5">
                        {product.category}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs font-serif font-semibold text-amber-400">
                        ${product.price.toLocaleString('en-US')}
                      </span>

                      <button
                        onClick={() => {
                          onInstantAddToCart(product, defaultSize);
                          // Optional: Keep it in wishlist or remove, keeping it in wishlist is standard
                        }}
                        className="text-[10px] tracking-wide font-serif font-semibold uppercase text-stone-900 bg-amber-500 hover:bg-amber-400 transition-colors px-2.5 py-1.5 rounded flex items-center gap-1 cursor-pointer"
                        id={`btn-wishlist-add-cart-${product.id}`}
                      >
                        <ShoppingBag className="w-3 h-3" />
                        Add to Bag
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Bottom static encouragement if there are products */}
        {wishlistedProducts.length > 0 && (
          <div className="p-6 border-t border-stone-800 bg-stone-950/80" id="wishlist-drawer-bottom">
            <p className="text-stone-400 text-xs text-center font-sans">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 inline mr-1" />
              These exclusive choices are saved in your personal archive.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
