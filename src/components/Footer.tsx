import React, { useState } from 'react';
import { Send, MapPin, Mail, Phone, Heart, Sparkles, AlertCircle, CheckCircle, ShieldAlert } from 'lucide-react';

export default function Footer() {
  const [emailInput, setEmailInput] = useState('');
  const [newsletterSubbed, setNewsletterSubbed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setNewsletterSubbed(true);
      setTimeout(() => {
        setEmailInput('');
        setNewsletterSubbed(false);
      }, 5000);
    }
  };

  return (
    <footer className="bg-stone-950 border-t border-stone-900 text-stone-400 font-sans" id="footer-scaffold">
      
      {/* Top Heritage Guarantee Badges Grid */}
      <div className="border-b border-stone-900 py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" id="footer-trust-grid">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-start gap-4" id="footer-badge-1">
            <span className="p-3 bg-stone-900 text-amber-500 rounded-xl border border-stone-850 shrink-0">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h4 className="font-serif text-sm font-semibold tracking-wide text-stone-200 uppercase mb-1">
                Artisan Hand-woven Luxury
              </h4>
              <p className="text-xs text-stone-500 leading-relaxed">
                We work directly with third-generation master weavers in Kanchipuram, Banaras, and Lucknow to preserve pure textile craft techniques.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4" id="footer-badge-2">
            <span className="p-3 bg-stone-900 text-amber-500 rounded-xl border border-stone-850 shrink-0">
              <Phone className="w-5 h-5" />
            </span>
            <div>
              <h4 className="font-serif text-sm font-semibold tracking-wide text-stone-200 uppercase mb-1">
                Personal Styling Desk
              </h4>
              <p className="text-xs text-stone-500 leading-relaxed">
                Need tailoring revisions? Connect directly with our on-call design consultants who will curate exact measurement forms for blouses and vests.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4" id="footer-badge-3">
            <span className="p-3 bg-stone-900 text-amber-500 rounded-xl border border-stone-850 shrink-0">
              <Mail className="w-5 h-5" />
            </span>
            <div>
              <h4 className="font-serif text-sm font-semibold tracking-wide text-stone-200 uppercase mb-1">
                Couture Priority Delivery
              </h4>
              <p className="text-xs text-stone-500 leading-relaxed">
                Every single garment is individually wrapped in pure cotton muslin storage wraps and dispatched in protective moisture-proof premium casing.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Newsletter Segment */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10" id="footer-links-layout">
        
        {/* Brand details Column */}
        <div className="space-y-4" id="footer-brand-col">
          <div className="flex flex-col">
            <span className="font-serif text-lg font-bold uppercase tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-r from-stone-100 via-amber-200 to-stone-100">
              Zari Royale
            </span>
            <span className="text-[8px] tracking-[0.35em] uppercase text-amber-500 font-medium">
              Premium Ethnic Couture
            </span>
          </div>
          <p className="text-xs text-stone-500 leading-relaxed">
            Crafting premium classical silhouettes. Combining magnificent Banarasi gold threads with modern luxury shopping security protocols.
          </p>

          <div className="space-y-2.5 text-xs text-stone-500 font-serif pt-2" id="boutique-contact">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-600" />
              <span>Chauras Plaza, Imperial Row, NY</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-amber-600" />
              <span>+1 (917) 809-7700</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-amber-600" />
              <span>concierge@zariroyale.com</span>
            </div>
          </div>
        </div>

        {/* Collections links */}
        <div id="footer-collections-col">
          <h4 className="font-serif text-xs uppercase tracking-widest text-stone-200 font-semibold mb-4">
            Collections
          </h4>
          <ul className="space-y-2.5 text-xs text-stone-500" id="list-collection-links">
            <li><a href="#" className="hover:text-amber-400 transition-colors">Royal Banarasi Sarees</a></li>
            <li><a href="#" className="hover:text-amber-400 transition-colors">Heirloom Bridal Lehengas</a></li>
            <li><a href="#" className="hover:text-amber-400 transition-colors">Bandhgala Men’s Sherwanis</a></li>
            <li><a href="#" className="hover:text-amber-400 transition-colors">Silk Anarkali Ensembles</a></li>
            <li><a href="#" className="hover:text-amber-400 transition-colors">Nizam-Inspired Gold Kundan</a></li>
          </ul>
        </div>

        {/* Guest Services links */}
        <div id="footer-services-col">
          <h4 className="font-serif text-xs uppercase tracking-widest text-stone-200 font-semibold mb-4">
            Guest Services
          </h4>
          <ul className="space-y-2.5 text-xs text-stone-500" id="list-services-links">
            <li><a href="#" className="hover:text-amber-400 transition-colors">Bespoke Custom Fitting</a></li>
            <li><a href="#" className="hover:text-amber-400 transition-colors">Worldwide Shipping Rates</a></li>
            <li><a href="#" className="hover:text-amber-400 transition-colors">Returns & Heritage Swap</a></li>
            <li><a href="#" className="hover:text-amber-400 transition-colors">Certificate of Authentic Raw threads</a></li>
            <li><a href="#" className="hover:text-amber-400 transition-colors">Boutique Appointments</a></li>
          </ul>
        </div>

        {/* Newsletter dynamic subscribe form */}
        <div className="space-y-4" id="footer-newsletter-col">
          <h4 className="font-serif text-xs uppercase tracking-widest text-stone-200 font-semibold">
            Royale Circle Updates
          </h4>
          <p className="text-xs text-stone-500 leading-relaxed">
            Subscribe to receive private invitations to seasonal handloom showcases, designer drops, and private sales.
          </p>

          <form onSubmit={handleSubscribe} className="space-y-2" id="form-newsletter">
            <div className="flex relative" id="newsletter-input-group">
              <input
                type="email"
                required
                placeholder="signature@email.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full bg-stone-900 border border-stone-850 rounded-lg p-3 text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:border-amber-600"
                id="newsletter-email"
              />
              <button
                type="submit"
                className="absolute right-2 top-2 bg-amber-600 hover:bg-amber-700 text-stone-100 p-1.5 rounded-md cursor-pointer transition-colors"
                id="btn-newsletter-send"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            {newsletterSubbed && (
              <p className="text-xs text-emerald-450 font-sans flex items-center gap-1 mt-2 font-medium" id="newsletter-happy-status">
                <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                Invitation sent. Welcome to Royale Circle.
              </p>
            )}
          </form>

          <div className="flex gap-2.5 pt-4 text-stone-600" id="footer-secure-logos">
            <span className="text-[10px] uppercase font-sans tracking-widest border border-stone-900 px-2 py-1 rounded">SSL Secure Verified</span>
            <span className="text-[10px] uppercase font-sans tracking-widest border border-stone-900 px-2 py-1 rounded">PCI-DSS Cert</span>
          </div>
        </div>

      </div>

      {/* Bottom Copyright & Disclaimer */}
      <div className="border-t border-stone-910/50 py-6 px-4 bg-stone-990" id="footer-copyright-strip">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between text-[11px] text-stone-600 font-sans gap-4">
          <p>&copy; {new Date().getFullYear()} Zari Royale Private Limited. All artisan designs reserved.</p>
          <p className="flex items-center gap-1">
            Made with meticulous pride for <Heart className="w-3.5 h-3.5 text-amber-600" /> Indian Handloom Craft.
          </p>
        </div>
      </div>

    </footer>
  );
}
