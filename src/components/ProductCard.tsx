import React from 'react';
import { Star, Eye, ShoppingCart, Heart } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onViewDetails: (product: Product) => void;
  onInstantAddToCart: (product: Product, size: string) => void;
  isWishlisted: boolean;
  onToggleWishlist: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onViewDetails,
  onInstantAddToCart,
  isWishlisted,
  onToggleWishlist,
}) => {
  // Take first size listed as the default quick size
  const defaultSize = product.sizes[0] || 'Standard';

  return (
    <div
      className="group bg-stone-900 border border-stone-850 hover:border-amber-500/30 rounded-xl overflow-hidden transition-all duration-300 flex flex-col h-full shadow-md hover:shadow-xl relative"
      id={`product-card-${product.id}`}
    >
      {/* Category Indicator Badge */}
      <span
        id={`cat-badge-${product.id}`}
        className="absolute top-3 left-3 z-10 bg-stone-950/80 backdrop-blur-md text-amber-500 font-sans font-medium uppercase tracking-widest text-[9px] px-2.5 py-1 rounded border border-amber-950/40"
      >
        {product.category}
      </span>

      {/* Wishlist Heart Toggle Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleWishlist(product);
        }}
        className={`absolute top-3 right-3 z-10 p-2 rounded-full backdrop-blur-md border transition-all duration-300 flex items-center justify-center cursor-pointer ${
          isWishlisted
            ? 'bg-red-500/10 border-red-500/30 text-red-500'
            : 'bg-stone-950/80 border-stone-850 text-stone-400 hover:text-stone-100 hover:border-stone-700'
        }`}
        title={isWishlisted ? "Remove from Wishlist" : "Save to Wishlist"}
        id={`btn-wishlist-toggle-${product.id}`}
      >
        <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current text-red-500' : ''}`} />
      </button>

      {/* Styled Product Image Container */}
      <div className="relative pt-[125%] overflow-hidden bg-stone-950 cursor-pointer" onClick={() => onViewDetails(product)} id={`img-container-${product.id}`}>
        <img
          src={product.imageUrl}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
          id={`img-${product.id}`}
        />
        {/* Dark elegant mask overlay */}
        <div className="absolute inset-0 bg-stone-950 opacity-0 group-hover:opacity-45 transition-opacity duration-350" />

        {/* Hover Action Overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(product);
            }}
            className="p-3 bg-stone-50 text-stone-900 hover:bg-amber-400 hover:text-stone-950 rounded-full shadow-lg transition-transform hover:scale-110 flex items-center justify-center"
            title="View Details"
            id={`btn-peek-${product.id}`}
          >
            <Eye className="w-5 h-5" />
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              // Add to cart with default first size
              onInstantAddToCart(product, defaultSize);
            }}
            className="p-3 bg-amber-600 text-stone-100 hover:bg-amber-500 rounded-full shadow-lg transition-transform hover:scale-110 flex items-center justify-center"
            title={`Add (${defaultSize}) to Cart`}
            id={`btn-quickadd-${product.id}`}
          >
            <ShoppingCart className="w-5 h-5" />
          </button>
         </div>
      </div>

      {/* Card Details / Info Section */}
      <div className="p-5 flex flex-col flex-1" id={`card-info-${product.id}`}>
        <div className="flex items-center gap-1.5 mb-1.5 text-stone-400" id={`rating-${product.id}`}>
          <div className="flex text-amber-500">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-3.5 h-3.5 ${
                  i < Math.floor(product.rating) ? 'fill-current' : 'text-stone-600'
                }`}
              />
            ))}
          </div>
          <span className="text-[11px] font-sans font-medium text-stone-400">
            {product.rating.toFixed(1)}
          </span>
          <span className="text-[10px] text-stone-600">
            ({product.reviewsCount})
          </span>
        </div>

        {/* Product Title */}
        <h3
          onClick={() => onViewDetails(product)}
          className="font-serif text-md text-stone-100 group-hover:text-amber-300 transition-colors duration-300 font-medium tracking-wide line-clamp-1 mb-2 cursor-pointer"
          id={`title-${product.id}`}
        >
          {product.name}
        </h3>

        {/* Brief truncated description */}
        <p className="text-[12px] font-sans text-stone-400 line-clamp-2 mb-4 leading-relaxed flex-1">
          {product.description}
        </p>

        {/* Footer Area: Price and Size indicators */}
        <div className="flex items-center justify-between pt-3 border-t border-stone-800/60 mt-auto" id={`card-footer-${product.id}`}>
          <div className="flex flex-col">
            <span className="text-[10px] tracking-wider uppercase font-sans text-stone-500">Price</span>
            <span className="font-serif text-[17px] font-semibold text-amber-400">
              ${product.price.toLocaleString('en-US')}
            </span>
          </div>

          <button
            onClick={() => onViewDetails(product)}
            className="text-[10px] tracking-[0.2em] font-serif font-semibold uppercase text-stone-300 group-hover:text-amber-400 transition-colors bg-stone-950 hover:bg-stone-850 px-3 py-1.5 rounded border border-stone-800 hover:border-amber-900 duration-300"
            id={`btn-explore-${product.id}`}
          >
            Explore Couture
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
