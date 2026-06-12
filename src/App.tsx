import React, { useState, useMemo } from 'react';
import { 
  Sparkles, ShieldCheck, Heart, ArrowRight, Star, ShoppingBag, 
  Ruler, HelpCircle, CheckCircle, Smartphone, Landmark, Info, Trash2, Calendar, Clock
} from 'lucide-react';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import ProductDetailsModal from './components/ProductDetailsModal';
import CartDrawer from './components/CartDrawer';
import WishlistDrawer from './components/WishlistDrawer';
import SecureCheckout from './components/SecureCheckout';
import AuthModal from './components/AuthModal';
import Footer from './components/Footer';
import { PRODUCTS, CATEGORIES } from './data';
import { Product, CartItem, Order, UserProfile } from './types';

export default function App() {
  // Global Storefront States
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // Persisted Recently Viewed State
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('zari_recently_viewed');
      if (saved) {
        const ids = JSON.parse(saved) as string[];
        return ids
          .map(id => PRODUCTS.find(p => p.id === id))
          .filter((p): p is Product => !!p);
      }
      return [];
    } catch {
      return [];
    }
  });

  const handleViewProduct = (product: Product) => {
    setSelectedProduct(product);
    setRecentlyViewed(prev => {
      const filtered = prev.filter(p => p.id !== product.id);
      const updated = [product, ...filtered].slice(0, 4);
      try {
        localStorage.setItem('zari_recently_viewed', JSON.stringify(updated.map(p => p.id)));
      } catch (e) {
        console.error('Failed to sync recently viewed:', e);
      }
      return updated;
    });
  };
  
  // Real-time Wishlist Sync using localStorage
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('zari_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Sorting preference
  const [sortBy, setSortBy] = useState<'default' | 'price-low' | 'price-high' | 'rating'>('default');

  // Price range state (Maximum price limit)
  const [priceRange, setPriceRange] = useState<number>(700);

  // Interface Drawer toggles
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Authentication states
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('zari_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('zari_current_user', JSON.stringify(user));
    } catch (e) {
      console.error('Failed to save current user session:', e);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('zari_current_user');
    } catch (e) {
      console.error('Failed to end current user session:', e);
    }
  };

  // Toggle products saved on the wishlist
  const handleToggleWishlist = (product: Product) => {
    setWishlist(prev => {
      const updated = prev.includes(product.id)
        ? prev.filter(id => id !== product.id)
        : [...prev, product.id];
      try {
        localStorage.setItem('zari_wishlist', JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to sync wishlist to localStorage:', e);
      }
      return updated;
    });
  };

  // Completed Orders session History
  const [orderHistory, setOrderHistory] = useState<Order[]>([]);

  // State for Custom Tailoring Form
  const [isConsultationSubmitted, setIsConsultationSubmitted] = useState(false);
  const [consultationName, setConsultationName] = useState('');
  const [consultationPhone, setConsultationPhone] = useState('');
  const [consultationApparelType, setConsultationApparelType] = useState('Bridal Lehenga');
  const [consultationHeight, setConsultationHeight] = useState('');
  const [consultationWaist, setConsultationWaist] = useState('');

  // 1. Calculate general numbers
  const cartCount = useMemo(() => {
    return cartItems.reduce((acc, curr) => acc + curr.quantity, 0);
  }, [cartItems]);

  const subtotal = useMemo(() => {
    return cartItems.reduce((acc, curr) => acc + curr.product.price * curr.quantity, 0);
  }, [cartItems]);

  const deliveryFee = subtotal >= 150 ? 0 : 15;
  const totalAmount = subtotal + deliveryFee;

  // 2. Filter & Sort products catalog
  const filteredProducts = useMemo(() => {
    let result = [...PRODUCTS];

    // Filter by Category
    if (selectedCategory !== 'All') {
      result = result.filter(p => p.category === selectedCategory);
    }

    // Filter by Search Match (name / description / fabric / details)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q)
      );
    }

    // Filter by price range
    result = result.filter(p => p.price <= priceRange);

    // Sorting algorithms
    if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [selectedCategory, searchQuery, sortBy, priceRange]);

  // Category counts helpers
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: PRODUCTS.length };
    PRODUCTS.forEach(p => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, []);

  // 3. Cart Handler Actions
  const handleAddToCart = (product: Product, size: string, quantity: number) => {
    // Check if item of same size exists
    const existingIdx = cartItems.findIndex(
      item => item.product.id === product.id && item.selectedSize === size
    );

    if (existingIdx > -1) {
      const updated = [...cartItems];
      updated[existingIdx].quantity += quantity;
      setCartItems(updated);
    } else {
      setCartItems([...cartItems, { product, selectedSize: size, quantity }]);
    }

    setSelectedProduct(null); // automatic close modal on add
    setIsCartOpen(true); // open sliding drawer to show items added
  };

  const handleInstantAddToCart = (product: Product, size: string) => {
    handleAddToCart(product, size, 1);
  };

  const handleUpdateCartQuantity = (index: number, quantity: number) => {
    const updated = [...cartItems];
    updated[index].quantity = quantity;
    setCartItems(updated);
  };

  const handleRemoveCartItem = (index: number) => {
    const updated = [...cartItems];
    updated.splice(index, 1);
    setCartItems(updated);
  };

  // 4. Secure Transaction Completion
  const handleOrderCompleted = (completedOrder: Order, pointsRedeemed: number = 0, pointsEarned: number = 0) => {
    setOrderHistory([completedOrder, ...orderHistory]);
    setCartItems([]); // wipe standard cart clear

    if (currentUser) {
      const currentPoints = currentUser.loyaltyPoints ?? 0;
      const updatedPoints = Math.max(0, currentPoints - pointsRedeemed + pointsEarned);
      const updatedUser = {
        ...currentUser,
        loyaltyPoints: updatedPoints,
      };

      // Live state update
      setCurrentUser(updatedUser);

      // Persist in current user session
      try {
        localStorage.setItem('zari_current_user', JSON.stringify(updatedUser));
      } catch (e) {
        console.error('Failed to update session:', e);
      }

      // Persist in stored users database
      try {
        const saved = localStorage.getItem('zari_accounts');
        if (saved) {
          const accounts = JSON.parse(saved);
          const cleanUser = currentUser.username.toLowerCase();
          if (accounts[cleanUser]) {
            accounts[cleanUser].loyaltyPoints = updatedPoints;
            localStorage.setItem('zari_accounts', JSON.stringify(accounts));
          }
        }
      } catch (e) {
        console.error('Failed to update accounts database:', e);
      }
    }
  };

  // Handlers for Bespoke Tailoring form
  const handleConsultationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (consultationName.trim() && consultationPhone.trim()) {
      setIsConsultationSubmitted(true);
      setTimeout(() => {
        setIsConsultationSubmitted(false);
        setConsultationName('');
        setConsultationPhone('');
        setConsultationHeight('');
        setConsultationWaist('');
        setIsConsultationOpen(false);
      }, 5000);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans selection:bg-amber-100 selection:text-amber-900" id="app-root-scaffold">
      
      {/* Premium Modular Header */}
      <Navbar
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenConsultation={() => setIsConsultationOpen(true)}
        wishlistCount={wishlist.length}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        currentUser={currentUser}
        onOpenLogin={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Container contents */}
      <main className="pb-16" id="app-main-content">

        {/* ================= HERO CAROUSEL / BRAND CANVAS ================= */}
        {selectedCategory === 'All' && !searchQuery && (
          <section className="relative overflow-hidden bg-stone-950 text-stone-100" id="storefront-hero">
            {/* Background Image drape mask */}
            <div className="absolute inset-0 z-0 bg-stone-950 opacity-55">
              <img
                src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1920&q=80"
                alt="Luxury Zari Gold Embroideries Background"
                className="w-full h-full object-cover select-none pointer-events-none filter brightness-50 contrast-125"
                referrerPolicy="no-referrer"
                id="hero-bg-img"
              />
            </div>
            {/* Ambient luxury light bleed */}
            <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-stone-900/80 to-transparent z-0" />
            <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-stone-50 to-transparent z-0" />

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 md:py-36 text-center" id="hero-content-wrapper">
              <div className="max-w-3xl mx-auto space-y-6" id="hero-headings-block">
                
                <span className="inline-flex items-center gap-2 px-3 py-1 bg-amber-600/25 border border-amber-500/35 rounded-full text-[10px] tracking-[0.25em] font-serif uppercase text-amber-300 animate-pulse" id="hero-celebrate-badge">
                  <Sparkles className="w-3.5 h-3.5" /> The Royal Heritage Collection
                </span>

                <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-extrabold uppercase tracking-[0.14em] text-transparent bg-clip-text bg-gradient-to-r from-stone-150 via-amber-200 to-stone-100 leading-tight">
                  Grand Festive <br className="hidden sm:inline" /> Couture
                </h1>

                <p className="font-sans text-stone-300 text-sm sm:text-base leading-relaxed tracking-wide font-light max-w-2xl mx-auto">
                  Exquisite Banarasi silk, heavy Mughal-inspired Zardozi embroideries, and celestial handloom masterpieces. Custom tailoring made perfectly for coordinates of your lifetime celebrations.
                </p>

                <div className="flex justify-center gap-4 pt-4" id="hero-actions">
                  <button
                    onClick={() => {
                      const el = document.getElementById('boutique-catalog-section');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="bg-amber-600 hover:bg-amber-700 text-stone-100 font-serif text-xs uppercase tracking-widest font-semibold py-3.5 px-8 rounded-lg shadow-lg hover:shadow-2xl transition-all flex items-center gap-1.5 cursor-pointer"
                    id="btn-hero-explore"
                  >
                    Explore Handlooms <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setIsConsultationOpen(true)}
                    className="bg-stone-900/80 hover:bg-stone-900 text-amber-500 border border-amber-900/50 hover:border-amber-400 font-serif text-xs uppercase tracking-widest font-semibold py-3.5 px-6 rounded-lg transition-all cursor-pointer"
                    id="btn-hero-tailor"
                  >
                    Book Custom Sizing
                  </button>
                </div>

              </div>
            </div>
          </section>
        )}

        {/* ================= ACTIVE BANNER TICKER FOR RECENT USER SESSION ORDERS ================= */}
        {orderHistory.length > 0 && (
          <section className="bg-stone-950 text-stone-200 py-6 border-b border-stone-900" id="order-history-ticker">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="bg-stone-900/60 border border-stone-850 p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4" id="order-tracking-card">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-amber-950/45 text-amber-500 rounded-full shrink-0">
                    <ShoppingBag className="w-5 h-5 animate-bounce" />
                  </span>
                  <div>
                    <h4 className="font-serif text-xs font-semibold tracking-wider text-amber-400 uppercase">
                      Active Session Couture Placed!
                    </h4>
                    <p className="text-[11px] text-stone-400">
                      Track Order: <span className="font-mono font-medium text-stone-200">{orderHistory[0].id}</span> placed on {orderHistory[0].date}. Custom pieces queued.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 flex-1 max-w-md w-full justify-center md:justify-end" id="ticker-tracker-progress">
                  <div className="text-[10px] uppercase font-sans text-stone-400 font-semibold mr-1 shrink-0">
                    Courier Status: {orderHistory[0].status}
                  </div>
                  {/* Miniature Tracking Nodes map view */}
                  <div className="flex-1 max-w-xs bg-stone-850 h-1.5 rounded-full overflow-hidden relative">
                    <div 
                      className="bg-amber-500 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${(orderHistory[0].trackingStep / 4) * 100}%` }}
                    />
                  </div>
                  <button
                    onClick={() => {
                      // Trigger details of order simulation
                      alert(`[Courier Registry Secure Trace]\nOrder Ref: ${orderHistory[0].id}\nDelivery Name: ${orderHistory[0].shippingAddress.fullName}\nStreet Address: ${orderHistory[0].shippingAddress.street}\nItems Ordered: ${orderHistory[0].items.length}\nGrand Total Paid: $${orderHistory[0].total.toFixed(2)}\n\nYour artisan outfit is under meticulous quality assessment.`);
                    }}
                    className="text-[10px] tracking-[0.16em] uppercase font-serif font-bold text-amber-500 hover:text-amber-300 border border-amber-950 px-2.5 py-1 rounded cursor-pointer shrink-0"
                    id="btn-quick-trace"
                  >
                    Trace Pack
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ================= BOUTIQUE SHOWCASE CATALOG SECTION ================= */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16" id="boutique-catalog-section">
          
          {/* Catalog Title Section and filters details */}
          <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-stone-200 pb-5 mb-8 gap-4" id="catalog-title-wrapper">
            <div>
              <h2 className="font-serif text-2xl lg:text-3xl font-extrabold uppercase tracking-widest text-stone-900">
                {selectedCategory === 'All' ? 'Bespoke Collections' : selectedCategory}
              </h2>
              <p className="text-xs text-stone-500 font-sans mt-1.5 leading-relaxed">
                {selectedCategory === 'All' 
                  ? 'Showing our curated portfolio of handlooms, bespoke bridal sets, and heritage accessories.' 
                  : `Curated showcase of luxury handlooms matching the ${selectedCategory} category.`
                }
              </p>
            </div>

            {/* Sort & Price Filter Controls Grid */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-6 self-start md:self-auto w-full md:w-auto" id="sorting-pill-controls">
              {/* Range Price Slider */}
              <div className="flex flex-col gap-1 w-full sm:w-56" id="price-range-slider-wrapper">
                <div className="flex items-center justify-between text-xs text-stone-600">
                  <span className="font-sans">Max Price: <strong className="text-stone-900 font-serif font-semibold font-mono">${priceRange}</strong></span>
                  {priceRange < 700 && (
                    <button
                      onClick={() => setPriceRange(700)}
                      className="text-[10px] text-amber-600 hover:text-amber-800 underline font-medium cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
                <input
                  type="range"
                  id="price-range-slider"
                  min="50"
                  max="700"
                  step="10"
                  value={priceRange}
                  onChange={(e) => setPriceRange(Number(e.target.value))}
                  className="w-full h-1.5 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-amber-600 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
                <div className="flex justify-between text-[9px] text-stone-400 font-mono">
                  <span>$50</span>
                  <span>$700</span>
                </div>
              </div>

              {/* Sort Dropdown Selector */}
              <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0 pb-1 sm:pb-0" id="sort-dropdown-container">
                <span className="text-stone-500 text-xs font-sans whitespace-nowrap">Arrange by</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-white border border-stone-300 rounded-lg py-2 px-3.5 text-xs text-stone-800 font-serif font-medium focus:outline-none focus:border-amber-600 focus:ring-1 focus:ring-amber-600 rounded cursor-pointer w-full sm:w-auto"
                  id="sorting-select-dropdown"
                >
                  <option value="default">Default Boutique Selections</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Imperial Rating (Highest First)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Quick Subcategory counts list (Aesthetics pills indicator) */}
          <div className="flex flex-wrap gap-2.5 mb-8" id="quick-category-pills">
            {CATEGORIES.map((category) => {
              const count = categoryCounts[category] || 0;
              return (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4.5 py-2 rounded-full text-xs font-serif tracking-widest transition-all cursor-pointer border ${
                    selectedCategory === category
                      ? 'bg-stone-900 border-stone-900 text-amber-400 font-semibold shadow-md'
                      : 'bg-white hover:bg-stone-100 border-stone-300/80 text-stone-600'
                  }`}
                  id={`pill-cat-${category.replace(/\s+/g, '-').toLowerCase()}`}
                >
                  {category} <strong className="text-[10px] bg-stone-100 text-stone-500 px-1.5 py-0.2 rounded-full ml-1 border border-stone-200/80">{count}</strong>
                </button>
              );
            })}
          </div>

          {/* Search Diagnostics and clear trigger code */}
          {searchQuery && (
            <div className="mb-6 p-4 bg-amber-50/60 border border-amber-250 rounded-xl text-xs text-amber-900 font-sans flex items-center justify-between" id="search-alert">
              <p>
                Showing outcomes for query: <strong>"{searchQuery}"</strong> inside <strong>"{selectedCategory}"</strong> category collection.
              </p>
              <button
                onClick={() => setSearchQuery('')}
                className="text-stone-500 underline text-xs font-semibold hover:text-amber-700 cursor-pointer"
                id="btn-clear-search-diagnostic"
              >
                Reset Search
              </button>
            </div>
          )}

          {/* ================= PRODUCTS CARBAL CARD GRID ================= */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-20 bg-white border border-stone-200/70 rounded-2xl p-6" id="products-blank-screen">
              <p className="font-serif text-lg text-stone-700 mb-2">No matching couture masterpieces found.</p>
              <p className="text-xs text-stone-500 max-w-sm mx-auto mb-6">
                Try revising your searching keywords or choose a different subcategory index from the filters options above.
              </p>
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="bg-stone-900 text-white font-serif text-xs uppercase tracking-widest py-3 px-6 rounded-lg font-semibold hover:bg-stone-800 transition-colors"
                id="btn-reset-shop"
              >
                Inspect All Collections
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8" id="products-main-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onViewDetails={handleViewProduct}
                  onInstantAddToCart={handleInstantAddToCart}
                  isWishlisted={wishlist.includes(product.id)}
                  onToggleWishlist={handleToggleWishlist}
                />
              ))}
            </div>
          )}

        </section>

        {/* ================= RECENTLY VIEWED PRODUCTS SECTION ================= */}
        {recentlyViewed.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-12 border-t border-stone-200" id="recently-viewed-section">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4" id="recently-viewed-header-block">
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-amber-500 font-semibold block mb-0.5">Your browsing history</span>
                <h3 className="font-serif text-xl lg:text-2xl font-bold uppercase tracking-widest text-stone-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-amber-600 animate-pulse" /> Recently Viewed
                </h3>
                <p className="text-xs text-stone-500 font-sans mt-1.5 leading-relaxed">
                  Your personal hand-picked curation from your last boutique click interactions.
                </p>
              </div>
              <button 
                onClick={() => {
                  setRecentlyViewed([]);
                  try {
                    localStorage.removeItem('zari_recently_viewed');
                  } catch {}
                }}
                className="text-[11px] font-serif tracking-widest uppercase text-stone-500 hover:text-red-500 hover:underline transition-colors flex items-center gap-1 cursor-pointer align-bottom self-start md:self-auto"
                id="btn-clear-recently-viewed"
              >
                Clear History
              </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8" id="recently-viewed-grid">
              {recentlyViewed.map((product) => (
                <ProductCard
                  key={`recent-${product.id}`}
                  product={product}
                  onViewDetails={handleViewProduct}
                  onInstantAddToCart={handleInstantAddToCart}
                  isWishlisted={wishlist.includes(product.id)}
                  onToggleWishlist={handleToggleWishlist}
                />
              ))}
            </div>
          </section>
        )}

      </main>

      {/* ================= BRAND EXQUISITE TRUST SEAL BADGES SECTION ================= */}
      <section className="bg-stone-900 py-16 text-center text-stone-150 border-t border-stone-850" id="trust-panel-scaffold">
        <div className="max-w-4xl mx-auto px-4 space-y-6">
          <span className="p-3 bg-stone-950 inline-block text-amber-500 border border-stone-800 rounded-full">
            <ShieldCheck className="w-8 h-8 animate-pulse" />
          </span>
          <h3 className="font-serif text-xl sm:text-2xl font-bold uppercase tracking-widest leading-relaxed">
            Meticulously Certified & Inspected
          </h3>
          <p className="text-xs text-stone-400 font-sans leading-relaxed max-w-xl mx-auto">
            Every bridal set, handloom saree, and artisan sherwani undergo twice-folding micro-inspection for fabric density, zari gold purity alignment, and embroidery durability before premium velvet casing.
          </p>
          <div className="flex flex-wrap gap-4 items-center justify-center font-serif text-[10px] text-stone-500 tracking-wider pt-2 uppercase" id="trust-labels-group">
            <span className="bg-stone-950 p-2 border border-stone-850 rounded">✓ 100% Cotton Muslin wrap Storage</span>
            <span className="bg-stone-950 p-2 border border-stone-850 rounded">✓ Pure Silk-Mark Foundation accredited</span>
            <span className="bg-stone-950 p-2 border border-stone-850 rounded">✓ Secure payment sandbox vault</span>
          </div>
        </div>
      </section>

      {/* ================= MODAL: SECURE FITTING CONSLUTATION DIALOG ================= */}
      {isConsultationOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" id="consultation-modal">
          <div className="relative w-full max-w-lg bg-stone-900 border border-stone-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-5 text-stone-105" id="consultation-inner-glass">
            
            <button
              onClick={() => setIsConsultationOpen(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-white bg-stone-950/50 p-1.5 rounded-full border border-stone-800 cursor-pointer"
              id="btn-close-consultation"
            >
              <Trash2 className="w-4 h-4" /> {/* Close text */}
            </button>

            {!isConsultationSubmitted ? (
              <form onSubmit={handleConsultationSubmit} className="space-y-4 font-sans animate-fade-in" id="form-consultation">
                <div className="text-center" id="consultation-header">
                  <span className="inline-block p-2.5 bg-amber-900/35 text-amber-500 rounded-xl mb-2.5">
                    <Ruler className="w-6 h-6 animate-spin text-amber-500" />
                  </span>
                  <h3 className="font-serif text-md lg:text-lg font-bold text-stone-50 uppercase tracking-widest">
                    Bespoke Fitting & Tailoring Desk
                  </h3>
                  <p className="text-[11px] text-stone-400 max-w-xs mx-auto leading-relaxed mt-1">
                    Provide your approximate measurements parameters, and our design consultants will reach you over secure callback.
                  </p>
                </div>

                <div className="space-y-3" id="consultation-inputs">
                  <div className="flex flex-col">
                    <label className="text-[10px] uppercase tracking-widest text-stone-400 mb-1">Your Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Princess Diya"
                      value={consultationName}
                      onChange={(e) => setConsultationName(e.target.value)}
                      className="bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-lg p-3 text-sm text-stone-100 placeholder-stone-700 focus:outline-none"
                      id="consult-name"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label className="text-[10px] uppercase tracking-widest text-stone-400 mb-1">Secure Contact Number</label>
                    <input
                      type="text"
                      required
                      placeholder="+1 (917) 500-2211"
                      value={consultationPhone}
                      onChange={(e) => setConsultationPhone(e.target.value)}
                      className="bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-lg p-3 text-sm text-stone-100 placeholder-stone-700 focus:outline-none"
                      id="consult-phone"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="flex flex-col">
                      <label className="text-[10px] uppercase tracking-widest text-stone-400 mb-1">Couture Cut</label>
                      <select
                        value={consultationApparelType}
                        onChange={(e) => setConsultationApparelType(e.target.value)}
                        className="bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-lg p-3 text-xs text-amber-400 focus:outline-none"
                        id="consult-apparel"
                      >
                        <option value="Bridal Lehenga">Bridal Lehenga</option>
                        <option value="Designer Saree Blouse">Saree Blouse</option>
                        <option value="Bandhgala Sherwani">Sherwani</option>
                        <option value="Suits & Kurtas">Suits & Kurtas</option>
                      </select>
                    </div>

                    <div className="flex flex-col">
                      <label className="text-[10px] uppercase tracking-widest text-stone-400 mb-1">Height (inches)</label>
                      <input
                        type="number"
                        placeholder="64"
                        value={consultationHeight}
                        onChange={(e) => setConsultationHeight(e.target.value)}
                        className="bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-lg p-3 text-sm text-stone-100 focus:outline-none"
                        id="consult-height"
                      />
                    </div>

                    <div className="flex flex-col">
                      <label className="text-[10px] uppercase tracking-widest text-stone-400 mb-1">Waist (inches)</label>
                      <input
                        type="number"
                        placeholder="28"
                        value={consultationWaist}
                        onChange={(e) => setConsultationWaist(e.target.value)}
                        className="bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-lg p-3 text-sm text-stone-100 focus:outline-none"
                        id="consult-waist"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-3" id="consult-submit-wrapper">
                  <button
                    type="submit"
                    className="w-full bg-amber-600 hover:bg-amber-700 text-stone-50 py-3 rounded-lg font-serif text-xs uppercase tracking-widest font-semibold transition-colors cursor-pointer"
                    id="btn-consult-submit"
                  >
                    Confirm Concierge Styling Slot
                  </button>
                </div>
              </form>
            ) : (
              /* Success Consultation state display */
              <div className="text-center py-10 flex flex-col items-center justify-center space-y-4 animate-fade-in" id="consultation-success-state">
                <span className="p-3 bg-emerald-950/40 text-emerald-400 border border-emerald-900/50 rounded-full">
                  <CheckCircle className="w-8 h-8" />
                </span>
                <h4 className="font-serif text-md uppercase tracking-wider text-stone-50">
                  Concierge Service Slot Reserved!
                </h4>
                <p className="text-xs text-stone-400 font-sans max-w-xs mx-auto leading-relaxed">
                  Bespoke fitter is assigned to your query. A design consultant will phone you in 2 hours to walk through custom drapes & fabric patterns on video consultation.
                </p>
                <span className="text-[10px] bg-stone-950 p-2 text-amber-500 border border-stone-850 rounded">
                  Secure Consultation Reference ID: CS-X8729
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= MONOLITHIC COUTURE MODALS DRAWERS ================= */}
      
      {/* Product Information detailed Peeker Drawer */}
      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          isWishlisted={wishlist.includes(selectedProduct.id)}
          onToggleWishlist={handleToggleWishlist}
        />
      )}

      {/* Slide-over shopping Cart list drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={() => {
          setIsCartOpen(false); // Close cart slider
          setIsCheckoutOpen(true); // Open payment gateway overlay
        }}
      />

      {/* Slide-over wishlist drawer */}
      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlistedIds={wishlist}
        onToggleWishlist={handleToggleWishlist}
        onInstantAddToCart={handleInstantAddToCart}
      />

      {/* Step-by-Step Security Cryptographic Checkout gateway portal overlay */}
      {isCheckoutOpen && (
        <SecureCheckout
          cartItems={cartItems}
          subtotal={subtotal}
          deliveryFee={deliveryFee}
          total={totalAmount}
          onClose={() => setIsCheckoutOpen(false)}
          onOrderCompleted={handleOrderCompleted}
          currentUser={currentUser}
        />
      )}

      {/* Patron Authentication Login & Registration modal portal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Footer Brand Seal information */}
      <Footer />

    </div>
  );
}
