import React, { useState } from 'react';
import { X, Heart, Star, Sparkles, Shield, RefreshCw, Send, CheckCircle2 } from 'lucide-react';
import { Product, Review } from '../types';
import { MOCK_REVIEWS } from '../data';

interface ProductDetailsModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, quantity: number) => void;
  isWishlisted: boolean;
  onToggleWishlist: (product: Product) => void;
}

export default function ProductDetailsModal({
  product,
  onClose,
  onAddToCart,
  isWishlisted,
  onToggleWishlist,
}: ProductDetailsModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || 'Standard');
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'details' | 'care' | 'provenance'>('details');

  // Review states
  const [reviewsList, setReviewsList] = useState<Review[]>(() => {
    return MOCK_REVIEWS[product.id] || [
      { id: 'rev-base-1', author: 'Aditi V.', rating: 5, date: 'June 03, 2026', comment: 'Spectacular piece of couture. Totally worth every dollar.', verified: true }
    ];
  });
  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [reviewMessage, setReviewMessage] = useState('');

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewAuthor.trim() || !newReviewComment.trim()) {
      setReviewMessage('Please provide both your name and review text.');
      return;
    }

    const created: Review = {
      id: `rev-custom-${Date.now()}`,
      author: newReviewAuthor,
      rating: newReviewRating,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      comment: newReviewComment,
      verified: true
    };

    setReviewsList([created, ...reviewsList]);
    setNewReviewAuthor('');
    setNewReviewComment('');
    setNewReviewRating(5);
    setReviewMessage('Thank you! Your verified review has been posted.');
    setTimeout(() => setReviewMessage(''), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-md overflow-y-auto" id="details-modal-overlay">
      <div 
        className="relative w-full max-w-5xl bg-stone-900 border border-stone-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row my-8"
        id="details-modal-container"
      >
        {/* Close Button Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 text-stone-400 hover:text-stone-100 bg-stone-950/50 hover:bg-stone-950 rounded-full border border-stone-800 transition-all cursor-pointer"
          id="btn-close-details"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Column Image Preview */}
        <div className="w-full md:w-1/2 bg-stone-950 relative" id="modal-image-col">
          <img
            src={product.imageUrl}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover aspect-[4/5]"
            id="modal-preview-img"
          />
          {/* Watermark accent */}
          <div className="absolute bottom-4 left-4 bg-stone-900/80 backdrop-blur pb-1 px-3 py-1.5 rounded text-[10px] tracking-widest text-amber-500 uppercase font-serif border border-amber-950/40" id="designer-brand">
            Zari Handcraft Standard
          </div>
        </div>

        {/* Right Column Specifications details */}
        <div className="w-full md:w-1/2 p-6 sm:p-8 flex flex-col justify-between max-h-[85vh] overflow-y-auto" id="modal-info-col">
          <div>
            {/* Header Product Category rating */}
            <span className="text-xs uppercase tracking-widest text-amber-500 font-serif font-medium" id="modal-cat">
              {product.category}
            </span>
            <h2 className="font-serif text-2xl font-bold text-stone-50 tracking-wide mt-1 mb-2" id="modal-product-name">
              {product.name}
            </h2>

            <div className="flex items-center gap-2 mb-6" id="modal-aggregates">
              <div className="flex text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(product.rating) ? 'fill-current' : 'text-stone-600'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-stone-300 font-sans mt-0.5">
                {product.rating} / 5.0
              </span>
              <span className="text-stone-500">|</span>
              <span className="text-xs text-stone-400 mt-0.5">
                {reviewsList.length} Authenticated Comments
              </span>
            </div>

            {/* Exclusive Price tag */}
            <div className="bg-stone-950 border border-stone-850 p-4 rounded-xl flex items-center justify-between mb-6" id="modal-price-box">
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-sans tracking-widest text-stone-500">Boutique Price</span>
                <span className="font-serif text-2xl font-semibold text-amber-400">
                  ${product.price.toLocaleString('en-US')}
                </span>
              </div>
              <div className="text-right text-stone-400 text-xs font-sans leading-tight">
                <span className="text-emerald-500 font-semibold block">✓ In Stock</span>
                Crafted in limited quantities.
              </div>
            </div>

            {/* Sizes selector elements mapping */}
            <div className="mb-6 animate-fade-in" id="modal-sizes-box">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase font-serif tracking-widest text-stone-400">Select Sizes</span>
                <span className="text-[11px] text-stone-500 underline cursor-pointer hover:text-amber-400">View Sizing Guide</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    id={`size-selector-${size.replace(/\s+/g, '-').toLowerCase()}`}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold rounded-lg border transition-all duration-200 cursor-pointer ${
                      selectedSize === size
                        ? 'bg-amber-600 border-amber-600 text-stone-100 shadow-md'
                        : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-amber-900/50 hover:text-amber-400'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Tabbed Specs (Details, Care Instruction, Provenance) */}
            <div className="border-b border-stone-800 mb-4 flex gap-6" id="modal-tab-headers">
              {(['details', 'care', 'provenance'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-2.5 text-xs uppercase tracking-widest font-serif font-semibold border-b-2 transition-all cursor-pointer ${
                    activeTab === tab
                      ? 'border-amber-500 text-amber-400'
                      : 'border-transparent text-stone-500 hover:text-stone-300'
                  }`}
                  id={`tab-head-${tab}`}
                >
                  {tab === 'details' ? 'Details' : tab === 'care' ? 'Care & Styling' : 'Origin'}
                </button>
              ))}
            </div>

            {/* Live tab content */}
            <div className="text-sm text-stone-300 font-sans leading-relaxed min-h-[90px] mb-6" id="modal-tab-content">
              {activeTab === 'details' && (
                <div className="space-y-2">
                  <p>{product.description}</p>
                  <p className="text-xs text-amber-500 font-medium">✨ Fabric: {product.fabric}</p>
                </div>
              )}
              {activeTab === 'care' && (
                <p className="italic text-stone-400">
                  ⚠️ Care Recommendation: {product.care}
                </p>
              )}
              {activeTab === 'provenance' && (
                <div className="space-y-1.5">
                  <p>{product.details}</p>
                  <span className="text-[11px] bg-stone-950/80 px-2 py-1 text-amber-400 inline-block mt-2 rounded border border-stone-800">
                    Nirvana Handloom Certified™
                  </span>
                </div>
              )}
            </div>

            {/* Quality assurance and trust checklist */}
            <div className="grid grid-cols-3 gap-3 bg-stone-950 p-3 rounded-lg border border-stone-850 mb-7" id="modal-trust-logos">
              <div className="flex flex-col items-center text-center">
                <Shield className="w-4 h-4 text-amber-500 mb-1" />
                <span className="text-[10px] text-stone-300 font-serif font-medium">100% Secure</span>
                <span className="text-[8px] text-stone-500 font-sans">Payment Shield</span>
              </div>
              <div className="flex flex-col items-center text-center border-x border-stone-850">
                <RefreshCw className="w-4 h-4 text-amber-500 mb-1" />
                <span className="text-[10px] text-stone-300 font-serif font-medium">Inspected Quality</span>
                <span className="text-[8px] text-stone-500 font-sans">Premium Polish</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <Sparkles className="w-4 h-4 text-amber-500 mb-1" />
                <span className="text-[10px] text-stone-300 font-serif font-medium">Heirloom Silk</span>
                <span className="text-[8px] text-stone-500 font-sans">Pure Zari Standard</span>
              </div>
            </div>

            {/* Reviews Section segment */}
            <div className="border-t border-stone-800 pt-5 mt-6" id="modal-reviews-section">
              <h4 className="font-serif text-sm uppercase tracking-widest text-stone-300 mb-4">
                Customer Testimonials ({reviewsList.length})
              </h4>

              {/* Add feedback write review */}
              <form onSubmit={handleAddReview} className="bg-stone-950 p-4 rounded-xl border border-stone-850/60 mb-5" id="form-review">
                <p className="text-xs text-amber-400 font-serif uppercase tracking-wider mb-2">Share your experience</p>
                <div className="grid grid-cols-2 gap-3 mb-2">
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    value={newReviewAuthor}
                    onChange={(e) => setNewReviewAuthor(e.target.value)}
                    className="bg-stone-900 border border-stone-800 rounded-md p-2 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-amber-500"
                    id="review-author"
                  />
                  <div className="flex items-center gap-1.5" id="review-stars-group">
                    <span className="text-[11px] text-stone-400">Rating:</span>
                    <select
                      value={newReviewRating}
                      onChange={(e) => setNewReviewRating(Number(e.target.value))}
                      className="bg-stone-900 border border-stone-800 rounded p-1.5 text-xs text-amber-400 focus:outline-none"
                      id="review-rating"
                    >
                      <option value="5">★★★★★ 5</option>
                      <option value="4">★★★★☆ 4</option>
                      <option value="3">★★★☆☆ 3</option>
                      <option value="2">★★☆☆☆ 2</option>
                      <option value="1">★☆☆☆☆ 1</option>
                    </select>
                  </div>
                </div>
                <textarea
                  required
                  placeholder="Tell us what you loved about this couture garment..."
                  rows={2}
                  value={newReviewComment}
                  onChange={(e) => setNewReviewComment(e.target.value)}
                  className="w-full bg-stone-900 border border-stone-800 rounded-md p-2 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-amber-500 mb-2"
                  id="review-comment"
                />
                <button
                  type="submit"
                  className="bg-amber-600 hover:bg-amber-700 font-serif text-[10px] tracking-widest uppercase text-white px-3 py-1.5 rounded flex items-center gap-1 cursor-pointer transition-colors"
                  id="btn-submit-review"
                >
                  <Send className="w-3 h-3" /> Post Review
                </button>
                {reviewMessage && (
                  <p className="text-xs text-emerald-400 mt-2 font-medium flex items-center gap-1" id="review-status-msg">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {reviewMessage}
                  </p>
                )}
              </form>

              {/* List reviews */}
              <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1" id="testimonials-list">
                {reviewsList.map((rev) => (
                  <div key={rev.id} className="border-b border-stone-800/50 pb-3" id={`testimonial-${rev.id}`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-semibold text-stone-200">{rev.author}</span>
                      <span className="text-[10px] text-stone-500">{rev.date}</span>
                    </div>
                    <div className="flex text-amber-500 gap-1 mb-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3 h-3 ${i < rev.rating ? 'fill-current' : 'text-stone-700'}`}
                        />
                      ))}
                      {rev.verified && (
                        <span className="text-[9px] text-emerald-400 bg-emerald-950/40 px-1.5 py-0.2 rounded border border-emerald-900/30 font-medium ml-2 uppercase tracking-wider flex items-center gap-0.5">
                          ✓ Verified Garment Purchase
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-400 italic leading-relaxed">
                      "{rev.comment}"
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Persistent Order Action Controls */}
          <div className="border-t border-stone-800 pt-6 mt-8 flex flex-col sm:flex-row gap-4" id="modal-checkout-controls">
            {/* Quantity Selector */}
            <div className="flex items-center border border-stone-800 rounded-lg overflow-hidden bg-stone-950 self-start sm:self-auto" id="quantity-controls">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-3.5 py-3 text-stone-400 hover:text-white transition-colors"
                id="btn-qty-minus"
              >
                -
              </button>
              <span className="px-4 text-sm font-sans font-semibold text-stone-100" id="current-qty">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="px-3.5 py-3 text-stone-400 hover:text-white transition-colors"
                id="btn-qty-plus"
              >
                +
              </button>
            </div>

            {/* Favorite like button toggle */}
            <button
              onClick={() => onToggleWishlist(product)}
              className={`p-3.5 rounded-lg border transition-all flex items-center justify-center cursor-pointer ${
                isWishlisted
                  ? 'border-red-500 bg-red-950/20 text-red-500'
                  : 'border-stone-800 bg-stone-950 text-stone-400 hover:text-white hover:border-stone-700'
              }`}
              id="btn-favorite-toggle"
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current text-red-500' : ''}`} />
            </button>

            {/* Primary Add To Basket button */}
            <button
              onClick={() => {
                onAddToCart(product, selectedSize, quantity);
                setQuantity(1); // reset quantity counter
              }}
              className="flex-1 bg-amber-600 hover:bg-amber-700 text-stone-100 py-3.5 px-6 rounded-lg font-serif text-sm tracking-widest uppercase font-semibold transition-all duration-200 cursor-pointer text-center"
              id="btn-modal-add-to-cart"
            >
              Add Couture Piece (${(product.price * quantity).toLocaleString('en-US')})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
