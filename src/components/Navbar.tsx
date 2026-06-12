import React, { useState } from 'react';
import { ShoppingBag, Search, Sparkles, Menu, X, Landmark, Heart, User, LogOut, ChevronDown, MapPin } from 'lucide-react';
import { CATEGORIES } from '../data';
import { UserProfile } from '../types';

interface NavbarProps {
  selectedCategory: string;
  onSelectCategory: (category: any) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenConsultation: () => void;
  wishlistCount: number;
  onOpenWishlist: () => void;
  currentUser: UserProfile | null;
  onOpenLogin: () => void;
  onLogout: () => void;
}

export default function Navbar({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  cartCount,
  onOpenCart,
  onOpenConsultation,
  wishlistCount,
  onOpenWishlist,
  currentUser,
  onOpenLogin,
  onLogout,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);


  return (
    <header className="sticky top-0 z-40 w-full bg-stone-900 border-b border-stone-800 text-stone-100 shadow-xl" id="nav-container">
      {/* Dynamic Luxurious Promotion Ticker */}
      <div className="bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 text-center py-2 px-4 shadow-sm" id="nav-ticker">
        <p className="text-xs tracking-[0.15em] font-serif text-amber-50 font-medium flex items-center justify-center gap-2">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          FREE EXPRESS COUTURE SHIPPING WORLDWIDE ON ORDERS ABOVE $150
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="nav-main-wrapper">
        <div className="flex items-center justify-between h-20">
          
          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden" id="nav-mobile-toggle">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-stone-400 hover:text-amber-400 Transition-all"
              id="mobile-menu-btn"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Logo Brand Brand Identity */}
          <div className="flex flex-col text-center md:text-left cursor-pointer" onClick={() => onSelectCategory('All')} id="nav-brand">
            <span className="font-serif text-xl sm:text-2xl font-bold uppercase tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-r from-stone-100 via-amber-200 to-stone-100">
              Zari Royale
            </span>
            <span className="text-[9px] tracking-[0.35em] uppercase font-sans text-amber-500 font-medium -mt-1">
              Premium Ethnic Couture
            </span>
          </div>

          {/* Desktop Search Capability */}
          <div className="hidden lg:flex flex-1 max-w-sm mx-8 relative" id="nav-search-wrapper">
            <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-stone-500" />
            <input
              type="text"
              placeholder="Search Royal Silks, Lehengas..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-stone-950 border border-stone-800 rounded-full pl-10 pr-4 py-1.5 text-sm text-stone-200 placeholder-stone-500 focus:outline-none focus:border-amber-500 transition-all focus:ring-1 focus:ring-amber-500"
              id="nav-search-input"
            />
          </div>

          {/* User Accessories & Custom Styling Request */}
          <div className="flex items-center gap-2 sm:gap-6" id="nav-actions">
            
            <button
              onClick={onOpenConsultation}
              className="hidden sm:flex items-center gap-1.5 text-xs tracking-widest uppercase font-serif text-amber-500 hover:text-amber-400 transition-all border border-amber-900 px-3 py-1.5 rounded-md hover:bg-stone-950"
              id="btn-custom-consult"
            >
              <Landmark className="w-3.5 h-3.5" />
              Tailoring & Styling
            </button>

            {/* Wishlist Button */}
            <button
              onClick={onOpenWishlist}
              className="relative p-2.5 bg-stone-950 text-stone-200 hover:text-amber-400 rounded-full border border-stone-800 hover:border-amber-500/50 transition-all cursor-pointer flex items-center justify-center font-sans"
              title="View Wishlist"
              id="nav-wishlist-btn"
            >
              <Heart className={`w-5 h-5 ${wishlistCount > 0 ? 'fill-amber-500/20 text-amber-500' : ''}`} />
              {wishlistCount > 0 && (
                <span 
                  id="nav-wishlist-badge"
                  className="absolute -top-1 -right-1 bg-amber-600 text-stone-100 text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-stone-900"
                >
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Shopping Cart Button */}
            <button
              onClick={onOpenCart}
              className="relative p-2.5 bg-stone-950 text-stone-200 hover:text-amber-400 rounded-full border border-stone-800 hover:border-amber-500/50 transition-all cursor-pointer flex items-center justify-center"
              id="nav-cart-btn"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span 
                  id="nav-cart-badge"
                  className="absolute -top-1 -right-1 bg-amber-600 text-stone-100 text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-stone-900 animate-bounce"
                >
                  {cartCount}
                </span>
              )}
            </button>

            {/* Patron Profile / Login Button */}
            <div className="relative" id="nav-profile-container">
              {currentUser ? (
                <>
                  <button
                    onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-950 text-stone-200 border border-stone-800 hover:border-amber-500/50 hover:text-amber-400 rounded-full transition-all cursor-pointer text-xs font-serif tracking-wide select-none"
                    id="btn-profile-dropdown"
                  >
                    <div className="w-5 h-5 rounded-full bg-gradient-to-r from-amber-600 to-amber-700 text-[10px] font-sans font-bold flex items-center justify-center text-white shrink-0">
                      {currentUser.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                    </div>
                    <span className="hidden lg:block truncate max-w-[90px]">{currentUser.fullName}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-stone-500" />
                  </button>

                  {profileMenuOpen && (
                    <>
                      {/* Dropdown background shroud wrapper to dismiss */}
                      <div 
                        className="fixed inset-0 z-10 cursor-default" 
                        onClick={() => setProfileMenuOpen(false)} 
                      />
                      <div 
                        className="absolute right-0 mt-2.5 w-64 bg-stone-950 border border-stone-800 rounded-xl shadow-2xl z-20 p-4 divide-y divide-stone-900 animate-slide-in"
                        id="profile-dropdown-panel"
                      >
                        {/* Profile Header */}
                        <div className="pb-3 select-none">
                          <p className="text-[10px] text-amber-500 uppercase font-sans tracking-widest font-semibold">Logged in as Patron</p>
                          <p className="text-sm text-stone-100 font-serif font-semibold mt-0.5">{currentUser.fullName}</p>
                          <p className="text-xs text-stone-400 font-sans truncate">{currentUser.email}</p>
                          
                          {/* Rich Royalty points indicator */}
                          <div className="mt-2 flex items-center gap-1.5 bg-amber-950/40 border border-amber-500/20 px-2.5 py-1.5 rounded-lg" id="nav-loyalty-pts-badge">
                            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 animate-pulse" />
                            <div className="text-[10px] font-sans">
                              <span className="text-stone-300 font-medium">Royalty Balance:</span>{" "}
                              <strong className="text-amber-400 font-serif font-bold text-xs">{currentUser.loyaltyPoints ?? 0} pts</strong>
                            </div>
                          </div>
                        </div>

                        {/* Profile Details (Address etc) */}
                        <div className="py-3 space-y-2 text-stone-400 text-[11px] font-sans leading-relaxed">
                          {currentUser.phone && (
                            <p className="flex items-center gap-1.5">
                              <span className="font-semibold text-stone-300">Phone:</span> {currentUser.phone}
                            </p>
                          )}
                          {currentUser.street ? (
                            <div className="flex items-start gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-amber-500/70 shrink-0 mt-0.5" />
                              <div>
                                <p className="font-semibold text-stone-300">Saved Address:</p>
                                <p className="line-clamp-2 text-stone-400">
                                  {currentUser.street}, {currentUser.city}, {currentUser.state} {currentUser.zipCode}
                                </p>
                              </div>
                            </div>
                          ) : (
                            <p className="text-stone-500 italic">No delivery address saved in profile.</p>
                          )}
                        </div>

                        {/* Sign out click action */}
                        <div className="pt-2 select-none">
                          <button
                            onClick={() => {
                              onLogout();
                              setProfileMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-2 text-left text-xs text-red-400 hover:text-red-300 hover:bg-stone-900 px-2 py-1.5 rounded transition-all cursor-pointer font-sans"
                            id="btn-logout-click"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            Sign Out Patron
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <button
                  onClick={onOpenLogin}
                  className="flex items-center gap-1.5 px-4 py-1.5 bg-stone-950 text-stone-200 border border-stone-800 hover:border-amber-500/50 hover:text-amber-400 rounded-full transition-all cursor-pointer text-xs font-serif tracking-widest uppercase"
                  id="btn-navbar-login-trigger"
                >
                  <User className="w-3.5 h-3.5" />
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Desktop Product Category Navigation */}
        <nav className="hidden md:flex items-center justify-center space-x-1 lg:space-x-4 border-t border-stone-800/50 py-3" id="nav-categories">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              id={`nav-cat-${category.replace(/\s+/g, '-').toLowerCase()}`}
              onClick={() => onSelectCategory(category)}
              className={`px-3 py-1 text-xs uppercase tracking-widest font-serif transition-all duration-300 ${
                selectedCategory === category
                  ? 'text-amber-400 border-b-2 border-amber-500 font-semibold'
                  : 'text-stone-400 hover:text-stone-100'
              }`}
            >
              {category}
            </button>
          ))}
        </nav>
      </div>

      {/* Mobile Responsive Navigation Drawers */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-stone-950 border-t border-stone-800 py-4 px-6 animate-fade-in" id="nav-mobile-dropdown">
          {/* Mobile Profile Area */}
          <div className="mb-4 pb-4 border-b border-stone-850" id="mobile-profile-area">
            {currentUser ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-amber-600 to-amber-700 text-xs font-sans font-bold flex items-center justify-center text-white">
                    {currentUser.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-xs text-stone-200 font-semibold">{currentUser.fullName}</p>
                    <p className="text-[10px] text-stone-500 font-mono truncate max-w-[170px]">{currentUser.email}</p>
                    <p className="text-[10px] text-amber-400 font-sans font-medium mt-0.5 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-400" /> {currentUser.loyaltyPoints ?? 0} Royalty Points
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    onLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-sans font-medium text-red-400 border border-red-950 hover:bg-stone-900 rounded cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <p className="text-xs text-stone-400 font-sans">Access personalized order tracking</p>
                <button
                  onClick={() => {
                    onOpenLogin();
                    setMobileMenuOpen(false);
                  }}
                  className="px-3.5 py-1.5 text-xs uppercase tracking-wider font-serif bg-amber-500 text-stone-950 rounded font-semibold hover:bg-amber-400 cursor-pointer"
                >
                  Sign In
                </button>
              </div>
            )}
          </div>

          <div className="mb-4 relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-stone-500" />
            <input
              type="text"
              placeholder="Search apparel..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-stone-900 border border-stone-800 rounded-lg pl-10 pr-4 py-2 text-sm text-stone-200 placeholder-stone-500 focus:outline-none focus:border-amber-500"
              id="nav-mobile-search"
            />
          </div>

          <div className="flex flex-col space-y-2 mb-4" id="nav-mobile-categories">
            <p className="text-[10px] tracking-widest text-stone-500 uppercase font-sans mb-1">Categories</p>
            {CATEGORIES.map((category) => (
              <button
                key={category}
                id={`nav-mob-cat-${category.replace(/\s+/g, '-').toLowerCase()}`}
                onClick={() => {
                  onSelectCategory(category);
                  setMobileMenuOpen(false);
                }}
                className={`text-left py-2 text-sm font-serif uppercase tracking-wider ${
                  selectedCategory === category ? 'text-amber-400 font-medium' : 'text-stone-300'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              onOpenConsultation();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center justify-center gap-2 text-center text-xs tracking-widest uppercase font-serif text-amber-500 border border-amber-900 py-3 bg-stone-900 transition-all rounded"
            id="nav-mobile-consult"
          >
            <Landmark className="w-4 h-4" />
            Tailoring & Styling Service
          </button>
        </div>
      )}
    </header>
  );
}
