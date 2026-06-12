import { Product, Review } from './types';

export const CATEGORIES = [
  'All',
  'Sarees',
  'Lehengas',
  "Men's Couture",
  'Kurtas & Suits',
  'Jewelry',
  'Accessories'
] as const;

export const PRODUCTS: Product[] = [
  {
    id: 'prod-01',
    name: 'Royal Kanchipuram Silk Saree',
    price: 280,
    category: 'Sarees',
    description: 'An absolute heirloom piece. Hand-loomed with heavy premium mulberry silk, featuring opulent 22k pure gold Zari thread work, traditional checks pattern, and detailed pallu narrating mythological motifs.',
    imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
    rating: 4.9,
    reviewsCount: 42,
    sizes: ['Standard (5.5m + 0.8m Blouse)'],
    fabric: '100% Hand-woven Kanchipuram Mulberry Silk',
    care: 'Dry Clean Only. Storage under pure cotton muslin wrap.',
    details: 'Woven by master artisans in Kanchipuram over 24 days. Renowned for its rich luster, heavy drape, and signature gold-dipped border work.'
  },
  {
    id: 'prod-02',
    name: 'Midnight Banarasi Georgette Saree',
    price: 210,
    category: 'Sarees',
    description: 'Elegantly flowing deep blue Banarasi georgette saree, embellished with spectacular silver shadow-zari cutwork floral bootis and finished with delicate scalloped selvedge borders.',
    imageUrl: 'https://images.unsplash.com/photo-1610030469668-93535c17b6b3?auto=format&fit=crop&w=800&q=80',
    rating: 4.8,
    reviewsCount: 18,
    sizes: ['Standard (5.5m + 0.8m Blouse)'],
    fabric: 'Pure Georgette with Silver Tested Zari threads',
    care: 'Dry Clean Only. Roll press recommended.',
    details: 'Features water-woven floral designs (jaal pattern) which give a light, sheer feel while keeping the regal heritage styling intact.'
  },
  {
    id: 'prod-03',
    name: 'Crimson Velvet Bridal Lehenga',
    price: 650,
    category: 'Lehengas',
    description: 'A masterpiece crafted for lifetime celebrations. Deep vermilion micro-velvet skirt heavily adorned with hand-placed dabka, zardosi metallic threads, fine sequins, and micro-pearl lines. Matching sweet-neck blouse and dual transparent organza veils.',
    imageUrl: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80',
    rating: 5.0,
    reviewsCount: 14,
    sizes: ['S', 'M', 'L', 'Custom Sizing Available'],
    fabric: 'Premium 9000 Micro-Velvet, Pure Organza Veil drapes',
    care: 'Professional Dry Clean. Do not fold tightly; store flat in a muslin clothing box.',
    details: 'Constructed with double layers of internal premium stiff can-can for a structured royal flair. Golden dori-ties with handmade mirror tassels.'
  },
  {
    id: 'prod-04',
    name: 'Pastel Mint Organza Lehenga',
    price: 420,
    category: 'Lehengas',
    description: 'Ethereal afternoon elegance. Crafted in semi-transparent light mint Italian organza fabric, showcasing intricate cut-glass mirror work and pastel resham thread embroidery. Accompanied by a matching ready-to-wear hand-pleated choli.',
    imageUrl: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
    rating: 4.7,
    reviewsCount: 24,
    sizes: ['S', 'M', 'L'],
    fabric: 'Pure Italian Organza over Butter Silk inner lining',
    care: 'Dry Clean Only. Keep away from direct high heat.',
    details: 'Mirror panels are hand-embroidered with protective thread loops. Perfect choice for Mehendi, Haldi, or luxury resort weddings.'
  },
  {
    id: 'prod-05',
    name: 'Sovereign Cream Jacquard Sherwani',
    price: 320,
    category: "Men's Couture",
    description: 'A stately ivory-cream bandhgala structured jacket woven with intricate golden jacquard fleur-de-lys motifs. Accented with velvet mandarin collar trims, regal metallic buttons, and matching pleated silk churidar trousers.',
    imageUrl: 'https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&w=800&q=80',
    rating: 4.9,
    reviewsCount: 31,
    sizes: ['38 (S)', '40 (M)', '42 (L)', '44 (XL)'],
    fabric: 'Banarasi Jacquard Art Silk, Silk-Satin trousers',
    care: 'Dry Clean Only. Store on wooden coat hangers with dust bag.',
    details: 'Structured with bespoke shoulder padding and soft internal lining for absolute sweat-free luxury comfort.'
  },
  {
    id: 'prod-06',
    name: 'Emerald Silk Anarkali Suit',
    price: 180,
    category: 'Kurtas & Suits',
    description: 'Captivating deep emerald green silk suit featuring a glorious twenty-four kali flare. Decorated with traditional gold Gota-Patti border lace on sleeves and Hem, paired with modern lycra leg slips and heavy bandhani gold-dust printed dupatta.',
    imageUrl: 'https://images.unsplash.com/photo-1605784401368-5af1d9d6c4dc?auto=format&fit=crop&w=800&q=80',
    rating: 4.8,
    reviewsCount: 53,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    fabric: 'Lustrous Raw Silk Kurta, Premium Chiffon Dupatta',
    care: 'Dry Clean only. Warm iron on reverse only.',
    details: 'Full circular flare sweep of over 4 meters. Exclusively tailored to look majestic during festive gatherings and light receptions.'
  },
  {
    id: 'prod-07',
    name: 'Kundan & Pearl Nizam Choker Set',
    price: 140,
    category: 'Jewelry',
    description: 'A royal heirloom reproduction. Multi-strand hand-woven river pearls supporting heavy gold-plated plaques encrusted with premium glass Kundan stones, surrounding artificial central emerald drops. Includes matching hanging jhumka earrings.',
    imageUrl: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
    rating: 4.9,
    reviewsCount: 67,
    sizes: ['Adjustable Drawstring'],
    fabric: 'Eco-brass Base, 2x Micron Gold-dipping, Natural River Pearls',
    care: 'Wipe with cotton after use. Strictly store in airtight padded luxury suede boxes. Keep far from perfume.',
    details: 'Features an adjustable cotton thread dori neck adjuster to sit perfectly on different collar shapes.'
  },
  {
    id: 'prod-08',
    name: 'Heritage Floral Velvet Juttis',
    price: 65,
    category: 'Accessories',
    description: 'Masterfully stitched traditional slip-on footwear. Premium deep burgundy velvet upper layer hand-embroidered with classic gold Salma-Dabka wire leaf patterns. Built on double-cushioned genuine hide leather soles.',
    imageUrl: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80',
    rating: 4.6,
    reviewsCount: 12,
    sizes: ['US 6', 'US 7', 'US 8', 'US 9'],
    fabric: 'Genuine Lambskin Leather base, Premium Rayon Velvet upper',
    care: 'Do not expose to rain or mud. Protect in storage bags provided.',
    details: 'Features orthotic double foam support inside the sole guaranteeing seamless walk-and-stand comfort during long ceremonies.'
  }
];

export const MOCK_REVIEWS: Record<string, Review[]> = {
  'prod-01': [
    { id: 'rev-1', author: 'Meera Krishnan', rating: 5, date: 'May 12, 2026', comment: 'Absolutely breathtaking! The Zari work feels heavy and pure. Reminded me of my grandmother’s heirloom sarees.', verified: true },
    { id: 'rev-2', author: 'Priyanka S.', rating: 4, date: 'April 28, 2026', comment: 'Gorgeous color shift in sunlight. The double thread tone looks divine. Delivery took 5 days instead of 3, but the quality made up for it.', verified: true }
  ],
  'prod-03': [
    { id: 'rev-3', author: 'Ananya Sharma', rating: 5, date: 'June 01, 2026', comment: 'Wore this for my wedding reception. It looked extraordinarily regal. The velvet quality feels so rich and heavy!', verified: true },
    { id: 'rev-4', author: 'Riddhima G.', rating: 5, date: 'May 15, 2026', comment: 'Incredible customer support. They emailed me to confirm custom blouse measurements and customized it perfectly!', verified: true }
  ],
  'prod-05': [
    { id: 'rev-5', author: 'Karan J.', rating: 5, date: 'June 10, 2026', comment: 'Outstanding fitting. The material feels very breathable even with all the heavy embroidery. Got so many compliments.', verified: true }
  ],
  'prod-07': [
    { id: 'rev-6', author: 'Sunita Mehra', rating: 5, date: 'June 08, 2026', comment: 'Looks exactly like real heritage gold. The pearl weaves are robust and heavy. Perfectly complemented my white Banarasi saree.', verified: true }
  ]
};
