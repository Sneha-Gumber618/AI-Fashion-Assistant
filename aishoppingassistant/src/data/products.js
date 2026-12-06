/**
 * ShopAI Master Product Catalog
 * Includes high-res local assets and remote URLs, rich specifications, inventory and reviews.
 */

export const INITIAL_PRODUCTS = [
  {
    id: 1,
    name: "SunShield SPF 50",
    category: "Skincare",
    price: 449,
    originalPrice: 649,
    rating: 4.6,
    reviewsCount: 128,
    icon: "☀️",
    badge: "Bestseller",
    inStock: true,
    stockCount: 45,
    image: "/images/sunshield.jpg",
    gallery: [
      "/images/sunshield.jpg",
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Lightweight, non-greasy broad-spectrum sunscreen engineered for daily protection. Leaves zero white cast and keeps skin hydrated with botanical goodness.",
    features: [
      "SPF 50+ PA++++ Broad Spectrum Protection",
      "Non-comedogenic & 100% Oil-free formula",
      "Enriched with Niacinamide & Centella Asiatica",
      "Dermatologically tested for oily & sensitive skin"
    ],
    specs: {
      "Volume": "50 ml",
      "Skin Type": "All skin types",
      "Sun Protection": "SPF 50 PA++++",
      "Country of Origin": "India"
    },
    reviews: [
      { id: 101, user: "Priya S.", rating: 5, date: "2 days ago", comment: "Zero white cast! Completely absorbed in seconds on my oily skin." },
      { id: 102, user: "Rahul M.", rating: 4, date: "1 week ago", comment: "Great protection during outdoor cycling. Highly recommend." }
    ]
  },
  {
    id: 2,
    name: "DermaGuard SPF 50",
    category: "Skincare",
    price: 399,
    originalPrice: 599,
    rating: 4.4,
    reviewsCount: 95,
    icon: "🧴",
    badge: "Budget Choice",
    inStock: true,
    stockCount: 28,
    image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80",
      "/images/sunshield.jpg"
    ],
    description: "Soothing mineral sunscreen formulated with soothing aloe vera extracts and zinc oxide. Ideal for reactive, calm-seeking sensitive skin.",
    features: [
      "100% Zinc Oxide gentle mineral UV filter",
      "Ultra-gentle formulation for sensitive & acne-prone skin",
      "Velvet matte finish with up to 8-hour longevity",
      "Hypoallergenic, fragrance-free & paraben-free"
    ],
    specs: {
      "Volume": "60 ml",
      "Skin Type": "Sensitive / Acne-prone",
      "Sun Protection": "SPF 50 PA+++",
      "Country of Origin": "India"
    },
    reviews: [
      { id: 201, user: "Ananya K.", rating: 5, date: "3 days ago", comment: "Doesn't sting my eyes at all. Very mild formula." }
    ]
  },
  {
    id: 3,
    name: "GlowClean Face Wash",
    category: "Skincare",
    price: 299,
    originalPrice: 449,
    rating: 4.7,
    reviewsCount: 210,
    icon: "🧼",
    badge: "Top Rated",
    inStock: true,
    stockCount: 62,
    image: "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Deep cleansing facial foam infused with 2% Salicylic Acid and Vitamin C to unclog stubborn pores and naturally brighten dull skin tones.",
    features: [
      "2% Active Salicylic Acid for deep pore decongestion",
      "Natural botanical Kakadu Plum Vitamin C complex",
      "Maintains skin's natural moisture mantle pH 5.5",
      "Free from sulfates, parabens, and micro-plastics"
    ],
    specs: {
      "Volume": "100 ml",
      "Skin Type": "Combination to Oily",
      "Scent": "Subtle Citrus",
      "Country of Origin": "India"
    },
    reviews: [
      { id: 301, user: "Vikram R.", rating: 5, date: "Yesterday", comment: "Cleared up my blackheads in 2 weeks. Very fresh feeling." }
    ]
  },
  {
    id: 4,
    name: "AeroBeat Headphones",
    category: "Electronics",
    price: 2499,
    originalPrice: 4999,
    rating: 4.8,
    reviewsCount: 340,
    icon: "🎧",
    badge: "Trending",
    inStock: true,
    stockCount: 15,
    image: "/images/aerobeat.jpg",
    gallery: [
      "/images/aerobeat.jpg",
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Immersive over-ear wireless headphones featuring Hybrid Active Noise Cancellation, high-fidelity 40mm drivers, and an astonishing 40-hour battery life.",
    features: [
      "Hybrid ANC reduces ambient noise by up to 35dB",
      "40-hour continuous playback with Type-C quick charge",
      "Protein leather memory-foam ear cups for all-day comfort",
      "Bluetooth 5.3 with ultra-low latency gaming mode"
    ],
    specs: {
      "Driver Size": "40mm Dynamic Neodymium",
      "Battery Life": "40 Hours (ANC Off) / 28 Hours (ANC On)",
      "Charging Time": "10 min charge gives 4 hours",
      "Weight": "240g"
    },
    reviews: [
      { id: 401, user: "Arjun D.", rating: 5, date: "4 days ago", comment: "Bass is punchy without overpowering the vocals. Best ANC in this budget." }
    ]
  },
  {
    id: 5,
    name: "CodePro Keyboard",
    category: "Electronics",
    price: 3899,
    originalPrice: 5999,
    rating: 4.9,
    reviewsCount: 512,
    icon: "⌨️",
    badge: "Editor's Choice",
    inStock: true,
    stockCount: 19,
    image: "/images/codepro.jpg",
    gallery: [
      "/images/codepro.jpg",
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Tactile mechanical keyboard engineered for programmers and typists. Featuring hot-swappable tactile switches, double-shot PBT keycaps, and dual-mode wireless connectivity.",
    features: [
      "Hot-swappable tactile brown switches (5-pin compatible)",
      "Per-key customizable RGB illumination with 18 animations",
      "Triple Connectivity: Bluetooth 5.0, 2.4GHz wireless & USB-C",
      "Oil-resistant PBT double-shot keycaps for lifetime longevity"
    ],
    specs: {
      "Layout": "75% Compact (84 keys)",
      "Switch Type": "Gateron Brown Tactile",
      "Battery": "4000mAh rechargeable",
      "Compatibility": "Windows, macOS, Linux, iOS, Android"
    },
    reviews: [
      { id: 501, user: "Sneha G.", rating: 5, date: "5 days ago", comment: "Typing feel is incredible. The thock sound is so satisfying!" }
    ]
  },
  {
    id: 6,
    name: "PixelView 27 Monitor",
    category: "Electronics",
    price: 14999,
    originalPrice: 19999,
    rating: 4.7,
    reviewsCount: 88,
    icon: "🖥️",
    badge: "High Performance",
    inStock: true,
    stockCount: 8,
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Crisp 27-inch Quad HD IPS monitor boasting a silky 165Hz refresh rate, 99% sRGB color accuracy, and ultra-slim bezel architecture.",
    features: [
      "27-inch QHD (2560 x 1440) IPS Panel with wide viewing angles",
      "165Hz refresh rate & 1ms MPRT response time",
      "HDR10 support with Flicker-Free and Low Blue Light filters",
      "Dual HDMI 2.0, DisplayPort 1.4 & integrated audio jack"
    ],
    specs: {
      "Resolution": "2560 x 1440 (2K QHD)",
      "Panel": "IPS (In-Plane Switching)",
      "Refresh Rate": "165 Hz",
      "Color Gamut": "99% sRGB"
    },
    reviews: [
      { id: 601, user: "Rohan V.", rating: 5, date: "1 week ago", comment: "Perfect for code editor and casual gaming. Zero dead pixels." }
    ]
  },
  {
    id: 7,
    name: "UrbanStep Sneakers",
    category: "Fashion",
    price: 1899,
    originalPrice: 2999,
    rating: 4.5,
    reviewsCount: 176,
    icon: "👟",
    badge: "Popular",
    inStock: true,
    stockCount: 34,
    image: "/images/urbanstep.jpg",
    gallery: [
      "/images/urbanstep.jpg",
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Aesthetic lifestyle sneakers crafted with breathable knit mesh uppers and cloud-cushioned EVA outsoles for responsive comfort.",
    features: [
      "High-elasticity breathable knit mesh fabric",
      "Ultra-lightweight shock-absorbing EVA foam sole",
      "High-grip slip-resistant textured rubber treads",
      "Versatile modern streetwear aesthetic"
    ],
    specs: {
      "Closure": "Lace-Up",
      "Upper Material": "Flyknit Fabric",
      "Sole Material": "EVA & Rubber",
      "Sizes Available": "UK 6, 7, 8, 9, 10, 11"
    },
    reviews: [
      { id: 701, user: "Karan P.", rating: 4, date: "3 days ago", comment: "So lightweight! Feels like walking on pillows all day." }
    ]
  },
  {
    id: 8,
    name: "Classic Overshirt",
    category: "Fashion",
    price: 1299,
    originalPrice: 2199,
    rating: 4.3,
    reviewsCount: 64,
    icon: "👔",
    badge: "New Arrival",
    inStock: true,
    stockCount: 22,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Versatile heavy-cotton utility overshirt featuring dual flap chest pockets and a structured relaxed silhouette ideal for layered styling.",
    features: [
      "100% Premium Combed Twill Cotton (280 GSM)",
      "Dual functional chest utility pockets with button closure",
      "Pre-shrunk vintage enzyme wash finish",
      "Relaxed regular fit designed for easy layering"
    ],
    specs: {
      "Material": "100% Twill Cotton",
      "Fit": "Relaxed Overfit",
      "Pattern": "Solid Olive / Navy",
      "Care": "Machine wash cold"
    },
    reviews: [
      { id: 801, user: "Tanmay B.", rating: 5, date: "2 weeks ago", comment: "Heavyweight cotton feels super durable and premium." }
    ]
  },
  {
    id: 9,
    name: "Flex Backpack",
    category: "Fashion",
    price: 999,
    originalPrice: 1799,
    rating: 4.6,
    reviewsCount: 142,
    icon: "🎒",
    badge: "Best Value",
    inStock: true,
    stockCount: 40,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Water-resistant commuter backpack with a dedicated 15.6-inch padded laptop compartment, anti-theft hidden pocket, and integrated USB charging port.",
    features: [
      "Dedicated 15.6-inch high-density padded laptop sleeve",
      "Water-repellent 600D ballistic polyester fabric",
      "Integrated external USB port with internal powerbank pocket",
      "Ergonomic padded shoulder straps and breathable honeycomb back panel"
    ],
    specs: {
      "Capacity": "24 Litres",
      "Laptop Size": "Up to 15.6 inch",
      "Water Resistant": "Yes (Splash-proof)",
      "Weight": "580g"
    },
    reviews: [
      { id: 901, user: "Divya N.", rating: 5, date: "1 week ago", comment: "Survived heavy rain without a single drop getting inside. Huge capacity!" }
    ]
  },
  {
    id: 10,
    name: "BrewMate Coffee Maker",
    category: "Home",
    price: 2799,
    originalPrice: 3999,
    rating: 4.8,
    reviewsCount: 230,
    icon: "☕",
    badge: "Top Seller",
    inStock: true,
    stockCount: 17,
    image: "/images/brewmate.jpg",
    gallery: [
      "/images/brewmate.jpg",
      "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Smart programmable drip coffee maker with high-temperature extraction, non-stick warming plate, and reusable stainless micro-mesh filter.",
    features: [
      "1.2L Capacity (serves up to 10 fresh cups)",
      "Digital 24-hour programmable timer with auto-pause drip stop",
      "Eco-friendly permanent washable stainless mesh filter",
      "2-hour automatic keep-warm hotplate with auto shutoff"
    ],
    specs: {
      "Power": "900 Watts",
      "Capacity": "10 Cups / 1.2 Litres",
      "Carafe Material": "Borosilicate Heat-resistant Glass",
      "Warranty": "1 Year Replacement Warranty"
    },
    reviews: [
      { id: 1001, user: "Suresh C.", rating: 5, date: "3 days ago", comment: "Waking up to freshly brewed hot coffee automatically is a blessing." }
    ]
  },
  {
    id: 11,
    name: "AirPure Mini Purifier",
    category: "Home",
    price: 1599,
    originalPrice: 2499,
    rating: 4.4,
    reviewsCount: 89,
    icon: "🍃",
    badge: "Essential",
    inStock: true,
    stockCount: 25,
    image: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Compact True HEPA desktop air purifier designed to trap 99.97% of airborne dust, smoke, pet dander, and allergens in bedrooms or study desks.",
    features: [
      "True HEPA H13 filtration removes particles down to 0.3 microns",
      "Whisper-quiet sleep mode operates at only 24dB",
      "Aromatherapy sponge slot for adding essential oils",
      "Energy efficient 10W DC motor with USB power compatibility"
    ],
    specs: {
      "Coverage Area": "Up to 150 sq. ft.",
      "Noise Level": "24 - 42 dB",
      "Filter Life": "6 months",
      "Power Source": "USB Type-C (5V/2A)"
    },
    reviews: [
      { id: 1101, user: "Meera T.", rating: 4, date: "4 days ago", comment: "Significant difference in room air quality and reduced morning sneezing." }
    ]
  },
  {
    id: 12,
    name: "GlowDesk LED Lamp",
    category: "Home",
    price: 849,
    originalPrice: 1499,
    rating: 4.6,
    reviewsCount: 115,
    icon: "💡",
    badge: "Smart Light",
    inStock: true,
    stockCount: 31,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Eye-caring touch LED desk lamp with 5 color temperatures, smooth dimming, flexible dual-axis folding arm, and an integrated 10W wireless charging base.",
    features: [
      "5 Color Temperatures (Warm to Cool White) & 10 Brightness Levels",
      "Integrated 10W Qi Wireless Fast Charging base for smartphones",
      "45-minute intelligent auto-shutoff timer for bedtime reading",
      "Flicker-free anti-glare light guide panel protecting eyesight"
    ],
    specs: {
      "Brightness": "500 Lumens",
      "LED Lifetime": "50,000 Hours",
      "Wireless Output": "10W Qi Standard",
      "Adjustability": "180° head fold + 90° base swivel"
    },
    reviews: [
      { id: 1201, user: "Deepak S.", rating: 5, date: "1 week ago", comment: "The wireless phone charger on the lamp base frees up my desk cables. Awesome gadget." }
    ]
  },
  {
    id: 13,
    name: "HydraBarrier Gel Moisturizer",
    category: "Skincare",
    price: 599,
    originalPrice: 849,
    rating: 4.7,
    reviewsCount: 154,
    icon: "💧",
    badge: "Hydration",
    inStock: true,
    stockCount: 38,
    image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Featherlight oil-free water-gel moisturizer formulated with 5 essential ceramides and multi-molecular hyaluronic acid for plumper, calm skin.",
    features: [
      "72-hour oil-free hydration without clogging pores",
      "5-Ceramide complex strengthens damaged skin barrier",
      "Cooling gel texture tailored for oily & combination skin",
      "Fragrance-free, non-comedogenic & silicone-free"
    ],
    specs: {
      "Volume": "50 g",
      "Skin Type": "Oily to Combination",
      "Key Actives": "Hyaluronic Acid, Ceramides",
      "Country of Origin": "India"
    },
    reviews: [
      { id: 1301, user: "Nisha M.", rating: 5, date: "2 days ago", comment: "Sinks right into my oily T-zone without feeling sticky in humid weather." },
      { id: 1302, user: "Riya K.", rating: 4, date: "1 week ago", comment: "Calmed my flaky patches after actives in just three nights." }
    ]
  },
  {
    id: 14,
    name: "NiaGlow 10% Niacinamide Serum",
    category: "Skincare",
    price: 649,
    originalPrice: 899,
    rating: 4.6,
    reviewsCount: 198,
    icon: "✨",
    badge: "Pore Care",
    inStock: true,
    stockCount: 44,
    image: "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Clarifying daily face serum with 10% pharmaceutical-grade Niacinamide and 1% Zinc PCA to balance excess sebum and fade post-acne marks.",
    features: [
      "10% Niacinamide visibly refines enlarged pores",
      "1% Zinc PCA controls midday shine and breakouts",
      "Brightens uneven tone and stubborn blemishes",
      "Lightweight watery drop formula layers cleanly under SPF"
    ],
    specs: {
      "Volume": "30 ml",
      "Skin Type": "Oily / Blemish-prone",
      "pH Level": "5.5 - 6.0",
      "Country of Origin": "India"
    },
    reviews: [
      { id: 1401, user: "Aarav T.", rating: 5, date: "4 days ago", comment: "Reduced my forehead oiliness noticeably within ten days." },
      { id: 1402, user: "Sana P.", rating: 4, date: "2 weeks ago", comment: "No pilling under sunscreen and faded old acne spots gradually." }
    ]
  },
  {
    id: 15,
    name: "NightRepair Retinol Cream",
    category: "Skincare",
    price: 899,
    originalPrice: 1299,
    rating: 4.8,
    reviewsCount: 112,
    icon: "🌙",
    badge: "Night Care",
    inStock: true,
    stockCount: 21,
    image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Slow-release encapsulated 0.3% retinol night cream cushioned with plant squalane and peptides to smooth fine lines overnight without irritation.",
    features: [
      "Encapsulated 0.3% Retinol for beginner-friendly renewal",
      "Olive squalane prevents dryness and peeling",
      "Supports firmer texture and overnight radiance",
      "Airless pump jar keeps active ingredients potent"
    ],
    specs: {
      "Volume": "50 ml",
      "Skin Type": "Normal to Dry / Mature",
      "Usage": "PM Only",
      "Country of Origin": "India"
    },
    reviews: [
      { id: 1501, user: "Kavita D.", rating: 5, date: "5 days ago", comment: "Zero purging or flaking, and my skin looks noticeably smoother." },
      { id: 1502, user: "Meenakshi R.", rating: 5, date: "2 weeks ago", comment: "Rich yet breathable texture. Great starter retinol." }
    ]
  },
  {
    id: 16,
    name: "VelvetLip SPF 30 Balm",
    category: "Skincare",
    price: 349,
    originalPrice: 499,
    rating: 4.5,
    reviewsCount: 86,
    icon: "💋",
    badge: "Daily Must",
    inStock: true,
    stockCount: 53,
    image: "/images/sunshield.jpg",
    gallery: [
      "/images/sunshield.jpg"
    ],
    description: "Sheer rose-tinted nourishing lip balm infused with shea butter, Vitamin E, and broad-spectrum SPF 30 to prevent sun-induced lip pigmentation.",
    features: [
      "Broad-spectrum SPF 30 PA++ UV lip protection",
      "Shea butter & jojoba oil heal chapped lips",
      "Subtle sheer berry tint with satin finish",
      "Zero bitter sunscreen aftertaste"
    ],
    specs: {
      "Weight": "10 g",
      "Shade": "Sheer Rose",
      "Sun Protection": "SPF 30",
      "Country of Origin": "India"
    },
    reviews: [
      { id: 1601, user: "Tanya V.", rating: 5, date: "3 days ago", comment: "Finally an SPF lip balm that doesn't taste like chemicals!" },
      { id: 1602, user: "Isha G.", rating: 4, date: "1 week ago", comment: "Pretty natural tint and keeps lips soft all afternoon." }
    ]
  },
  {
    id: 17,
    name: "CalmCica Toner Mist",
    category: "Skincare",
    price: 499,
    originalPrice: 699,
    rating: 4.3,
    reviewsCount: 54,
    icon: "🌿",
    badge: "Soothing",
    inStock: false,
    stockCount: 0,
    image: "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Micro-fine facial mist powered by 78% Centella Asiatica extract and panthenol to instantly cool redness and replenish post-cleanse hydration.",
    features: [
      "78% Pure Centella Asiatica calming botanical water",
      "2% Panthenol (B5) soothes sensitivity and sun exposure",
      "Ultra-fine mist nozzle works over makeup or bare skin",
      "Alcohol-free, essential-oil-free & vegan"
    ],
    specs: {
      "Volume": "100 ml",
      "Skin Type": "Sensitive / Redness-prone",
      "Key Actives": "Cica, Panthenol",
      "Country of Origin": "India"
    },
    reviews: [
      { id: 1701, user: "Shruti L.", rating: 4, date: "6 days ago", comment: "Very refreshing after gym workouts, calms flushed cheeks fast." },
      { id: 1702, user: "Pooja N.", rating: 5, date: "2 weeks ago", comment: "Gentle mist spray, never leaves water droplets on my face." }
    ]
  },
  {
    id: 18,
    name: "PulseBuds Pro TWS",
    category: "Electronics",
    price: 1799,
    originalPrice: 3499,
    rating: 4.6,
    reviewsCount: 285,
    icon: "🎵",
    badge: "Bestseller",
    inStock: true,
    stockCount: 41,
    image: "/images/aerobeat.jpg",
    gallery: [
      "/images/aerobeat.jpg",
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80"
    ],
    description: "True wireless in-ear earbuds delivering crisp 13mm bass drivers, quad-mic environmental noise cancellation for calls, and 36-hour pocket case battery.",
    features: [
      "Quad-mic ENC isolates voice clearly on metro & traffic calls",
      "36-hour total playtime with USB-C fast charging",
      "IPX5 sweat and rain resistance for workouts",
      "50ms low-latency mode & instant Bluetooth 5.3 pairing"
    ],
    specs: {
      "Driver": "13mm Dynamic",
      "Battery": "36 Hours Total",
      "Water Resistance": "IPX5",
      "Charging": "USB Type-C"
    },
    reviews: [
      { id: 1801, user: "Rishabh S.", rating: 5, date: "2 days ago", comment: "Call clarity outdoors is surprisingly sharp for this price." },
      { id: 1802, user: "Neha J.", rating: 4, date: "1 week ago", comment: "Snug fit during runs and easily lasts a full work week on one charge." }
    ]
  },
  {
    id: 19,
    name: "VoltCharge 65W GaN Adapter",
    category: "Electronics",
    price: 1499,
    originalPrice: 2499,
    rating: 4.8,
    reviewsCount: 173,
    icon: "⚡",
    badge: "Fast Charge",
    inStock: true,
    stockCount: 29,
    image: "/images/codepro.jpg",
    gallery: [
      "/images/codepro.jpg"
    ],
    description: "Pocket-sized 65W Gallium Nitride (GaN) fast wall charger with dual USB-C PD ports and one USB-A port to power laptops, tablets, and phones simultaneously.",
    features: [
      "65W USB-C Power Delivery charges MacBooks & ultrabooks",
      "3-in-1 output (2x USB-C + 1x USB-A) replaces bulky bricks",
      "Cool-running GaN chip with surge and thermal protection",
      "BIS-certified Indian 2-pin travel-friendly plug"
    ],
    specs: {
      "Max Output": "65W PD 3.0 / PPS",
      "Ports": "2x USB-C, 1x USB-A",
      "Technology": "GaN II",
      "Weight": "115g"
    },
    reviews: [
      { id: 1901, user: "Siddharth K.", rating: 5, date: "3 days ago", comment: "Charges my ThinkPad and phone together without getting hot." },
      { id: 1902, user: "Aditi M.", rating: 5, date: "10 days ago", comment: "So compact in my backpack—dumped my heavy laptop brick." }
    ]
  },
  {
    id: 20,
    name: "GlidePro Wireless Mouse",
    category: "Electronics",
    price: 1299,
    originalPrice: 1999,
    rating: 4.5,
    reviewsCount: 134,
    icon: "🖱️",
    badge: "Ergonomic",
    inStock: true,
    stockCount: 33,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Sculpted silent-click wireless mouse with precision 4000 DPI optical sensor, magnetic scroll wheel, and tri-device Bluetooth + 2.4GHz switching.",
    features: [
      "Whisper-quiet micro-switches ideal for libraries & calls",
      "Switch across 3 devices (laptop, tablet, PC) in one click",
      "Adjustable 800 to 4000 DPI precision tracking",
      "Rechargeable USB-C battery lasts up to 60 days"
    ],
    specs: {
      "DPI Range": "800 - 4000 DPI",
      "Connectivity": "Bluetooth 5.1 + 2.4GHz Dongle",
      "Buttons": "6 Programmable",
      "Weight": "92g"
    },
    reviews: [
      { id: 2001, user: "Varun A.", rating: 5, date: "4 days ago", comment: "Zero click noise during Zoom meetings and very comfortable palm rest." },
      { id: 2002, user: "Komal B.", rating: 4, date: "2 weeks ago", comment: "Multi-device toggle between Mac and Windows works instantly." }
    ]
  },
  {
    id: 21,
    name: "SnapPod 20000mAh Powerbank",
    category: "Electronics",
    price: 1999,
    originalPrice: 2999,
    rating: 4.7,
    reviewsCount: 221,
    icon: "🔋",
    badge: "Travel Pick",
    inStock: true,
    stockCount: 24,
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80"
    ],
    description: "High-capacity 20000mAh lithium-polymer powerbank featuring 22.5W two-way fast charging, digital LED percentage display, and flight-safe casing.",
    features: [
      "20000mAh capacity delivers 4 full smartphone charges",
      "22.5W Quick Charge & USB-C PD two-way fast refill",
      "Crisp LED percentage readout (no guessing dots)",
      "Low-current mode for earbuds & smartwatches"
    ],
    specs: {
      "Capacity": "20000 mAh / 74Wh",
      "Max Output": "22.5W",
      "Ports": "1x USB-C, 2x USB-A",
      "Flight Approved": "Yes"
    },
    reviews: [
      { id: 2101, user: "Harsh V.", rating: 5, date: "5 days ago", comment: "Carried it on a 4-day trek and kept two phones alive easily." },
      { id: 2102, user: "Simran C.", rating: 4, date: "1 week ago", comment: "Exact battery percentage display is super helpful." }
    ]
  },
  {
    id: 22,
    name: "EchoBar Mini Soundbar",
    category: "Electronics",
    price: 2999,
    originalPrice: 4499,
    rating: 4.4,
    reviewsCount: 69,
    icon: "🔊",
    badge: "Desk Audio",
    inStock: false,
    stockCount: 0,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Compact 24W desktop Bluetooth soundbar with dual passive bass radiators, woven fabric grille, and USB/AUX inputs built to tuck under monitors.",
    features: [
      "24W RMS stereo drivers with passive bass radiators",
      "Slim 40cm profile fits cleanly below monitor stands",
      "Bluetooth 5.2, 3.5mm AUX & USB-C audio support",
      "Tactile rotary volume knob on the side"
    ],
    specs: {
      "Output Power": "24W RMS",
      "Dimensions": "40 x 7.5 x 6.8 cm",
      "Inputs": "Bluetooth 5.2, AUX, USB-C",
      "Weight": "780g"
    },
    reviews: [
      { id: 2201, user: "Nikhil P.", rating: 4, date: "6 days ago", comment: "Massive upgrade over built-in monitor speakers and looks clean." },
      { id: 2202, user: "Gaurav R.", rating: 5, date: "3 weeks ago", comment: "Great vocal clarity for movies and lo-fi music while coding." }
    ]
  },
  {
    id: 23,
    name: "NordicLinen Cushion Set",
    category: "Home",
    price: 1199,
    originalPrice: 1899,
    rating: 4.7,
    reviewsCount: 94,
    icon: "🛋️",
    badge: "Decor",
    inStock: true,
    stockCount: 27,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Set of 4 textured slub-linen square cushion covers in warm terracotta, oatmeal, and sage tones with concealed brass zippers for living rooms.",
    features: [
      "Breathable natural cotton-linen slub weave",
      "Curated 4-piece earth-tone palette (terracotta, cream, sage)",
      "Hidden invisible zipper with reinforced double-stitched seams",
      "Machine washable and pre-softened"
    ],
    specs: {
      "Size": "16 x 16 inches (Set of 4)",
      "Fabric": "60% Linen, 40% Cotton",
      "Closure": "Concealed Zipper",
      "Note": "Covers only"
    },
    reviews: [
      { id: 2301, user: "Shreya B.", rating: 5, date: "3 days ago", comment: "Elevated our beige sofa instantly. Fabric feels thick and organic." },
      { id: 2302, user: "Ankur J.", rating: 4, date: "2 weeks ago", comment: "Accurate muted colours and sturdy zippers." }
    ]
  },
  {
    id: 24,
    name: "AromaMist Ultrasonic Diffuser",
    category: "Home",
    price: 1399,
    originalPrice: 2199,
    rating: 4.6,
    reviewsCount: 127,
    icon: "🕯️",
    badge: "Wellness",
    inStock: true,
    stockCount: 19,
    image: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&auto=format&fit=crop&q=80"
    ],
    description: "300ml ultrasonic essential-oil aroma diffuser and cool-mist humidifier featuring walnut wood-grain finish, whisper-quiet operation, and warm ambient glow.",
    features: [
      "Ultrasonic cool mist preserves essential oil potency",
      "Up to 10 hours continuous mist with auto waterless shutoff",
      "7 dimmable warm & pastel mood light modes",
      "Whisper-quiet 22dB motor for bedrooms & yoga spaces"
    ],
    specs: {
      "Tank Capacity": "300 ml",
      "Timer Modes": "1H / 3H / 6H / Continuous",
      "Material": "BPA-Free PP (Walnut Finish)",
      "Power": "12W DC Adapter Included"
    },
    reviews: [
      { id: 2401, user: "Pallavi S.", rating: 5, date: "2 days ago", comment: "Runs all night silently with lavender oil. Super calming warm light." },
      { id: 2402, user: "Devika N.", rating: 4, date: "1 week ago", comment: "Easy to clean and fills my bedroom with scent in 5 minutes." }
    ]
  },
  {
    id: 25,
    name: "ThermoSteel French Press",
    category: "Home",
    price: 1699,
    originalPrice: 2499,
    rating: 4.8,
    reviewsCount: 162,
    icon: "🫖",
    badge: "Barista",
    inStock: true,
    stockCount: 22,
    image: "/images/brewmate.jpg",
    gallery: [
      "/images/brewmate.jpg",
      "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Double-walled 304 stainless steel French press coffee and loose-leaf tea maker engineered to keep brews piping hot for 2 hours with zero glass breakage.",
    features: [
      "Shatterproof double-wall vacuum insulated stainless steel",
      "Dual-stage ultra-fine mesh plunger traps coffee grounds",
      "800ml capacity brews 4 generous mugs at once",
      "Cool-touch ergonomic handle and drip-free spout"
    ],
    specs: {
      "Capacity": "800 ml",
      "Material": "304 Food-Grade Stainless Steel",
      "Heat Retention": "Up to 2 Hours",
      "Dishwasher Safe": "Yes"
    },
    reviews: [
      { id: 2501, user: "Kunal T.", rating: 5, date: "4 days ago", comment: "Already broke two glass presses before this—this steel one is indestructible." },
      { id: 2502, user: "Radhika V.", rating: 5, date: "2 weeks ago", comment: "Zero silt in the cup and stays hot through morning meetings." }
    ]
  },
  {
    id: 26,
    name: "CloudWeave Cotton Throw",
    category: "Home",
    price: 1499,
    originalPrice: 2299,
    rating: 4.5,
    reviewsCount: 78,
    icon: "🧶",
    badge: "Cozy",
    inStock: true,
    stockCount: 16,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Handloomed 100% organic cotton waffle-weave throw blanket in soothing sage green with knotted tassel fringes for AC rooms and sofa lounging.",
    features: [
      "100% Combed organic cotton honeycomb waffle texture",
      "Lightweight year-round warmth ideal for AC bedrooms",
      "Hand-knotted artisan fringes in sage green",
      "Pre-washed for extra softness from day one"
    ],
    specs: {
      "Dimensions": "150 x 200 cm",
      "Material": "100% Organic Cotton",
      "Colour": "Sage Green",
      "Care": "Gentle cold machine wash"
    },
    reviews: [
      { id: 2601, user: "Nandini K.", rating: 5, date: "5 days ago", comment: "So airy yet cozy under the AC! Lovely muted sage colour." },
      { id: 2602, user: "Samarth P.", rating: 4, date: "3 weeks ago", comment: "Looks great draped across our armchair." }
    ]
  },
  {
    id: 27,
    name: "TerraPlanter Ceramic Trio",
    category: "Home",
    price: 999,
    originalPrice: 1599,
    rating: 4.6,
    reviewsCount: 61,
    icon: "🪴",
    badge: "Artisan",
    inStock: false,
    stockCount: 0,
    image: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Set of 3 minimalist matte stoneware tabletop plant pots in chalk white and sand with drainage holes and matching bamboo catch trays.",
    features: [
      "Graduated sizes (4, 5, and 6 inch) for succulents & pothos",
      "Built-in drainage hole prevents root rot",
      "Includes water-resistant natural bamboo saucers",
      "Kiln-fired matte ceramic resists fading and stains"
    ],
    specs: {
      "Set Contents": "3 Pots + 3 Bamboo Trays",
      "Diameters": "10 cm, 12.5 cm, 15 cm",
      "Material": "Matte Stoneware Ceramic",
      "Colour": "Chalk White & Sand"
    },
    reviews: [
      { id: 2701, user: "Mira L.", rating: 5, date: "1 week ago", comment: "The bamboo trays protect my wooden desk nicely. Very chic." },
      { id: 2702, user: "Yash D.", rating: 4, date: "2 weeks ago", comment: "Packed safely with zero chips, great sizes for desk plants." }
    ]
  },
  {
    id: 28,
    name: "BreezyLinen Mandarin Shirt",
    category: "Fashion",
    price: 1399,
    originalPrice: 2299,
    rating: 4.7,
    reviewsCount: 118,
    icon: "👕",
    badge: "Summer Edit",
    inStock: true,
    stockCount: 28,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Breathable pure linen mandarin-collar shirt in crisp ivory white with a relaxed tailored fit, ideal for warm-weather office days, resort vacations, and weekend brunches.",
    features: [
      "100% Pure European Flax Linen fabric keeps you cool",
      "Crisp ivory white hue with mother-of-pearl buttons",
      "Relaxed tailored fit with curved hem and roll-up tabs",
      "Versatile styling for office Fridays, beach trips & brunch"
    ],
    specs: {
      "Fabric": "100% Linen",
      "Fit": "Relaxed Tailored Fit",
      "Colour": "Ivory White",
      "Occasion": "Office / Casual / Brunch"
    },
    reviews: [
      { id: 2801, user: "Kabir H.", rating: 5, date: "3 days ago", comment: "Super airy in Mumbai humidity and looks sharp tucked or untucked." },
      { id: 2802, user: "Rohan S.", rating: 4, date: "1 week ago", comment: "True to size, clean mandarin collar holds its shape well." }
    ]
  },
  {
    id: 29,
    name: "SatinDrape Cowl Blouse",
    category: "Fashion",
    price: 1199,
    originalPrice: 1999,
    rating: 4.6,
    reviewsCount: 84,
    icon: "👚",
    badge: "Evening Chic",
    inStock: true,
    stockCount: 19,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Lustrous emerald green liquid-satin cowl-neck blouse cut in a flattering bias-draped slim fit for cocktail parties, date nights, and festive dinners.",
    features: [
      "Silky fluid poly-satin fabric with soft matte-lustre drape",
      "Rich emerald green shade with adjustable spaghetti straps",
      "Bias-cut slim fit skims effortlessly without clinging",
      "Designed for cocktail parties, dinner dates & layering under blazers"
    ],
    specs: {
      "Fabric": "Fluid Satin",
      "Fit": "Bias-Cut Slim Fit",
      "Colour": "Emerald Green",
      "Occasion": "Party / Date Night"
    },
    reviews: [
      { id: 2901, user: "Aisha M.", rating: 5, date: "2 days ago", comment: "The emerald colour looks expensive under warm restaurant lighting!" },
      { id: 2902, user: "Zoya F.", rating: 4, date: "1 week ago", comment: "Beautiful drape, paired it with cream trousers for a party." }
    ]
  },
  {
    id: 30,
    name: "StreetDrop Oversized Tee",
    category: "Fashion",
    price: 699,
    originalPrice: 1199,
    rating: 4.5,
    reviewsCount: 205,
    icon: "🖤",
    badge: "Streetwear",
    inStock: true,
    stockCount: 50,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Heavyweight 240 GSM combed cotton drop-shoulder t-shirt in washed charcoal black with an oversized boxy fit made for college, travel, and casual streetwear.",
    features: [
      "240 GSM thick breathable 100% combed cotton jersey",
      "Faded charcoal black garment-wash finish",
      "Drop-shoulder boxy oversized fit with thick ribbed crew neck",
      "Built for daily casual wear, campus & weekend travel"
    ],
    specs: {
      "Fabric": "100% Combed Cotton (240 GSM)",
      "Fit": "Oversized Boxy Fit",
      "Colour": "Charcoal Black",
      "Occasion": "Casual / Streetwear"
    },
    reviews: [
      { id: 3001, user: "Armaan K.", rating: 5, date: "Yesterday", comment: "Collar doesn't bacon even after five washes. Perfect boxy silhouette." },
      { id: 3002, user: "Pranav G.", rating: 4, date: "10 days ago", comment: "Thick cotton feels great, definitely size down if you want less baggy." }
    ]
  },
  {
    id: 31,
    name: "RibKnit Mockneck Top",
    category: "Fashion",
    price: 899,
    originalPrice: 1499,
    rating: 4.4,
    reviewsCount: 73,
    icon: "👚",
    badge: "Essential",
    inStock: true,
    stockCount: 31,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Soft stretch-ribbed modal cotton mockneck top in muted blush pink with a sleek contoured slim fit suited for smart-casual office outfits and coffee dates.",
    features: [
      "Ultra-soft modal-cotton ribbed knit with 4-way stretch",
      "Muted blush pink hue that pairs easily with denim or skirts",
      "Contoured slim fit with breathable half-sleeves",
      "Effortless desk-to-dinner and smart-casual staple"
    ],
    specs: {
      "Fabric": "Modal Cotton Rib Knit",
      "Fit": "Contoured Slim Fit",
      "Colour": "Blush Pink",
      "Occasion": "Office / Casual"
    },
    reviews: [
      { id: 3101, user: "Dia R.", rating: 5, date: "4 days ago", comment: "Super soft against the skin and not see-through at all." },
      { id: 3102, user: "Sanya W.", rating: 4, date: "2 weeks ago", comment: "Great under a blazer for work, flattering neckline." }
    ]
  },
  {
    id: 32,
    name: "IndigoWash Cropped Denim Jacket",
    category: "Fashion",
    price: 2299,
    originalPrice: 3499,
    rating: 4.7,
    reviewsCount: 109,
    icon: "🧥",
    badge: "Layering",
    inStock: true,
    stockCount: 17,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Structured midnight-indigo washed cotton denim jacket featuring antique brass hardware and a cropped boxy fit for concerts, road trips, and casual layering.",
    features: [
      "12 oz rigid 100% cotton denim with vintage enzyme fade",
      "Deep midnight indigo blue colour with contrast tobacco stitching",
      "Relaxed cropped fit sits cleanly at the high waist",
      "Ideal outerwear for travel, concerts & breezy evenings"
    ],
    specs: {
      "Fabric": "100% Cotton Denim (12 oz)",
      "Fit": "Relaxed Cropped Fit",
      "Colour": "Midnight Indigo",
      "Occasion": "Casual / Travel"
    },
    reviews: [
      { id: 3201, user: "Tara M.", rating: 5, date: "5 days ago", comment: "Perfect cropped length over maxi dresses and high-waist jeans." },
      { id: 3202, user: "Mansi P.", rating: 4, date: "2 weeks ago", comment: "Sturdy denim, zero chemical smell, pockets are nicely deep." }
    ]
  },
  {
    id: 33,
    name: "ZariChanderi Silk Kurta Set",
    category: "Fashion",
    price: 3499,
    originalPrice: 5499,
    rating: 4.9,
    reviewsCount: 146,
    icon: "🪷",
    badge: "Wedding Edit",
    inStock: true,
    stockCount: 14,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Regal royal-maroon Chanderi silk-blend straight-fit kurta paired with wide-leg palazzos and a gold-zari scalloped organza dupatta crafted for weddings, sangeet nights, and Diwali.",
    features: [
      "Lustrous Chanderi silk-blend fabric with breathable cotton lining",
      "Deep royal maroon & antique gold zari handloom border",
      "Flattering straight regular fit with comfortable elasticated palazzo",
      "Statement ethnic ensemble for weddings, mehendi & festive occasions"
    ],
    specs: {
      "Fabric": "Chanderi Silk Blend (Cotton Lined)",
      "Fit": "Regular Straight Fit",
      "Colour": "Royal Maroon & Gold",
      "Occasion": "Wedding / Festive"
    },
    reviews: [
      { id: 3301, user: "Anjali S.", rating: 5, date: "2 days ago", comment: "Wore this to my cousin's mehendi—lightweight yet looks rich and festive." },
      { id: 3302, user: "Niharika B.", rating: 5, date: "1 week ago", comment: "The organza dupatta elevates the whole outfit. Very comfortable lining." }
    ]
  },
  {
    id: 34,
    name: "Lucknowi Chikankari Cotton Kurti",
    category: "Fashion",
    price: 1499,
    originalPrice: 2399,
    rating: 4.7,
    reviewsCount: 164,
    icon: "🌸",
    badge: "Handcrafted",
    inStock: true,
    stockCount: 26,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Authentic hand-embroidered Lucknowi Chikankari kurti in breathable pastel sage mulmul cotton with an airy A-line fit for office ethnic days, pujas, and daytime celebrations.",
    features: [
      "Featherlight 100% pure mulmul cotton with tonal inner slip",
      "Soothing pastel sage green with ivory floral shadow embroidery",
      "Breezy A-line relaxed fit with three-quarter sleeves",
      "Versatile ethnic wear for work, family pujas & summer outings"
    ],
    specs: {
      "Fabric": "100% Mulmul Cotton",
      "Fit": "Airy A-Line Fit",
      "Colour": "Pastel Sage Green",
      "Occasion": "Office / Puja / Daytime Festive"
    },
    reviews: [
      { id: 3401, user: "Vaishali K.", rating: 5, date: "3 days ago", comment: "Delicate embroidery and comes with a matching cotton slip—zero transparency." },
      { id: 3402, user: "Garima T.", rating: 4, date: "2 weeks ago", comment: "Coolest kurti in my wardrobe for hot summer office days." }
    ]
  },
  {
    id: 35,
    name: "Banarasi Jacquard Nehru Jacket",
    category: "Fashion",
    price: 2499,
    originalPrice: 3999,
    rating: 4.8,
    reviewsCount: 92,
    icon: "✨",
    badge: "Festive",
    inStock: true,
    stockCount: 15,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Woven Banarasi silk-jacquard bandhgala waistcoat in champagne gold and ivory featuring antique brass buttons and a sharp tailored fit for wedding receptions and festive evenings.",
    features: [
      "Rich Banarasi woven silk-jacquard fabric with satin lining",
      "Regal champagne gold geometric motif on ivory base",
      "Structured tailored slim-regular fit with welt pocket",
      "Pairs effortlessly over kurtas or crisp shirts for weddings & Diwali"
    ],
    specs: {
      "Fabric": "Banarasi Silk Jacquard",
      "Fit": "Tailored Regular Fit",
      "Colour": "Champagne Gold",
      "Occasion": "Wedding / Reception / Festive"
    },
    reviews: [
      { id: 3501, user: "Aditya M.", rating: 5, date: "4 days ago", comment: "Wore it over a black kurta for a wedding reception—got tons of compliments." },
      { id: 3502, user: "Vivek N.", rating: 5, date: "2 weeks ago", comment: "Shoulder cut is crisp and doesn't crease in a suitcase." }
    ]
  },
  {
    id: 36,
    name: "Aurelia Anarkali Festive Gown",
    category: "Fashion",
    price: 4999,
    originalPrice: 7499,
    rating: 4.9,
    reviewsCount: 77,
    icon: "👗",
    badge: "Bridal Guest",
    inStock: true,
    stockCount: 9,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Floor-length mustard-gold georgette Anarkali ethnic gown embellished with hand-beaded zari yoke and full crepe silk lining in a dramatic flared fit for wedding sangeets and receptions.",
    features: [
      "Flowy 24-kali pleated georgette fabric with soft crepe lining",
      "Vibrant haldi-mustard gold shade with sequin & zari bodice",
      "Princess-cut fitted waist opening into a grand flared fit",
      "Showstopper silhouette for haldi, sangeet & wedding receptions"
    ],
    specs: {
      "Fabric": "Georgette with Crepe Lining",
      "Fit": "Fit-and-Flare Anarkali",
      "Colour": "Mustard Gold",
      "Occasion": "Wedding / Sangeet / Haldi"
    },
    reviews: [
      { id: 3601, user: "Srishti A.", rating: 5, date: "3 days ago", comment: "The twirl on this Anarkali is unreal! Wore it for a friend's haldi & sangeet." },
      { id: 3602, user: "Roshni G.", rating: 5, date: "1 week ago", comment: "Rich mustard hue and zero itchy sequins because of the soft inner lining." }
    ]
  },
  {
    id: 37,
    name: "KoraSilk Embroidered Kurta",
    category: "Fashion",
    price: 2199,
    originalPrice: 3299,
    rating: 4.6,
    reviewsCount: 58,
    icon: "🪷",
    badge: "Heritage",
    inStock: false,
    stockCount: 0,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Refined men's tussar-silk blend long kurta in warm ivory cream accented with tonal resham placket embroidery in a comfortable straight regular fit for weddings and pujas.",
    features: [
      "Textured tussar-silk & cotton blend fabric for all-day comfort",
      "Warm ivory cream tone with subtle tonal thread embroidery",
      "Classic straight regular fit with side slits and pockets",
      "Tailored for wedding rituals, engagement ceremonies & festivals"
    ],
    specs: {
      "Fabric": "Tussar Silk Cotton Blend",
      "Fit": "Regular Straight Fit",
      "Colour": "Ivory Cream",
      "Occasion": "Wedding / Festive / Puja"
    },
    reviews: [
      { id: 3701, user: "Rajat B.", rating: 5, date: "6 days ago", comment: "Understated classy embroidery, breathes way better than polyester kurtas." },
      { id: 3702, user: "Manish S.", rating: 4, date: "3 weeks ago", comment: "Clean stitching and hidden side pockets are very handy." }
    ]
  },
  {
    id: 38,
    name: "SuedeLoaf Heritage Loafers",
    category: "Fashion",
    price: 2799,
    originalPrice: 4199,
    rating: 4.7,
    reviewsCount: 114,
    icon: "👞",
    badge: "Smart Casual",
    inStock: true,
    stockCount: 20,
    image: "/images/urbanstep.jpg",
    gallery: [
      "/images/urbanstep.jpg",
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Hand-stitched tan cognac vegan-suede penny loafers built on a memory-foam footbed and flexible rubber sole for a sleek slip-on fit at the office or formal dinners.",
    features: [
      "Velvety water-repellent micro-suede upper fabric",
      "Rich tan cognac brown shade matches chinos & tailored trousers",
      "Ergonomic regular slip-on fit with anti-blister heel collar",
      "Ideal footwear for office presentations, client lunches & weddings"
    ],
    specs: {
      "Material": "Vegan Micro-Suede & Rubber",
      "Fit": "Standard Slip-On Fit",
      "Colour": "Tan Cognac",
      "Occasion": "Office / Smart Casual / Formal"
    },
    reviews: [
      { id: 3801, user: "Mayank D.", rating: 5, date: "2 days ago", comment: "Zero break-in pain on day one and pairs great with navy trousers." },
      { id: 3802, user: "Farhan Z.", rating: 4, date: "1 week ago", comment: "Cushioned insole feels much softer than formal leather shoes." }
    ]
  },
  {
    id: 39,
    name: "GildedStrut Block Heels",
    category: "Fashion",
    price: 1899,
    originalPrice: 2899,
    rating: 4.6,
    reviewsCount: 97,
    icon: "👠",
    badge: "Party Ready",
    inStock: true,
    stockCount: 23,
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Elegant champagne-gold metallic vegan-leather strappy sandals with a stable 2.5-inch block heel and padded arch fit for dancing all night at weddings and cocktail parties.",
    features: [
      "Soft supple vegan-leather straps prevent ankle chafing",
      "Versatile champagne metallic gold complements sarees & gowns",
      "Balanced 2.5-inch block heel with cushioned arch fit",
      "Crafted for wedding receptions, sangeets & festive parties"
    ],
    specs: {
      "Material": "Metallic Vegan Leather",
      "Fit": "Adjustable Buckle Regular Fit",
      "Colour": "Champagne Gold",
      "Occasion": "Wedding / Party"
    },
    reviews: [
      { id: 3901, user: "Kritika J.", rating: 5, date: "3 days ago", comment: "Danced for four hours at a wedding without my feet hurting!" },
      { id: 3902, user: "Shalini R.", rating: 4, date: "2 weeks ago", comment: "Muted champagne tone goes with both ethnic and western dresses." }
    ]
  },
  {
    id: 40,
    name: "Artisan Kolhapuri Sandals",
    category: "Fashion",
    price: 999,
    originalPrice: 1599,
    rating: 4.5,
    reviewsCount: 132,
    icon: "🩴",
    badge: "Handcrafted",
    inStock: true,
    stockCount: 36,
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Braided terracotta-tan handcrafted flat sandals featuring soft cushioned insoles and anti-slip soles in an open-toe relaxed fit for ethnic kurtis and summer casuals.",
    features: [
      "Hand-braided cruelty-free leatherette upper",
      "Earthy terracotta brown colour with subtle gold piping",
      "Open-toe relaxed flat fit with extra-cushioned footbed",
      "Everyday footwear for ethnic wear, college & summer markets"
    ],
    specs: {
      "Material": "Cruelty-Free Leatherette",
      "Fit": "Open-Toe Relaxed Fit",
      "Colour": "Terracotta Tan",
      "Occasion": "Ethnic / Summer Casual"
    },
    reviews: [
      { id: 4001, user: "Bhavna P.", rating: 5, date: "5 days ago", comment: "Unlike stiff traditional kolhapuris, the padded sole is super comfy." },
      { id: 4002, user: "Snehal D.", rating: 4, date: "1 week ago", comment: "Lovely warm tan shade—wear it almost daily with kurtis and jeans." }
    ]
  },
  {
    id: 41,
    name: "TerraStride Trail Runners",
    category: "Fashion",
    price: 3299,
    originalPrice: 4999,
    rating: 4.8,
    reviewsCount: 151,
    icon: "🏃",
    badge: "Active",
    inStock: true,
    stockCount: 18,
    image: "/images/urbanstep.jpg",
    gallery: [
      "/images/urbanstep.jpg"
    ],
    description: "All-terrain athletic running sneakers built with breathable slate-grey ripstop mesh, mudguard overlays, and deep-lug rubber traction in a snug performance fit for gym and trails.",
    features: [
      "Abrasion-resistant ripstop mesh fabric with toe bumper",
      "Slate grey and neon coral colourway with reflective accents",
      "Locked-in athletic snug fit with dual-density EVA midsole",
      "Built for morning runs, gym training & weekend nature trails"
    ],
    specs: {
      "Material": "Ripstop Mesh & High-Grip Rubber",
      "Fit": "Snug Athletic Fit",
      "Colour": "Slate Grey / Coral",
      "Occasion": "Workout / Running / Travel"
    },
    reviews: [
      { id: 4101, user: "Aakash L.", rating: 5, date: "2 days ago", comment: "Grip on wet gravel paths is phenomenal and knees feel supported." },
      { id: 4102, user: "Varsha T.", rating: 5, date: "10 days ago", comment: "Breathable even on 8km humid morning runs." }
    ]
  },
  {
    id: 42,
    name: "Atelier Vegan Tote Bag",
    category: "Fashion",
    price: 1999,
    originalPrice: 3199,
    rating: 4.7,
    reviewsCount: 168,
    icon: "👜",
    badge: "Work Bag",
    inStock: true,
    stockCount: 25,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Structured espresso-brown pebbled vegan-leather tote bag featuring a padded 14-inch laptop divider, zippered top closure, and comfortable shoulder-fit straps for office commutes.",
    features: [
      "Scratch-resistant pebbled vegan leather with suede-touch lining",
      "Timeless espresso brown colour with brushed gold hardware",
      "Structured upright silhouette fits 14-inch laptops & notebooks",
      "Designed for daily office commute, university & business travel"
    ],
    specs: {
      "Material": "Pebbled Vegan Leather",
      "Fit / Capacity": "14-inch Laptop + Daily Essentials",
      "Colour": "Espresso Brown",
      "Occasion": "Office / Travel"
    },
    reviews: [
      { id: 4201, user: "Shweta K.", rating: 5, date: "Yesterday", comment: "Holds my MacBook Air, charger, tiffin, and bottle without slouching!" },
      { id: 4202, user: "Preeti M.", rating: 4, date: "1 week ago", comment: "Zipper closure keeps everything safe on the metro." }
    ]
  },
  {
    id: 43,
    name: "CloudQuilt Crossbody Sling",
    category: "Fashion",
    price: 1299,
    originalPrice: 2099,
    rating: 4.6,
    reviewsCount: 119,
    icon: "👛",
    badge: "Trending",
    inStock: true,
    stockCount: 30,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Plush quilted blush-cream faux-leather crossbody sling bag with an adjustable leather-and-chain strap designed for hands-free brunch outings, shopping, and dinner dates.",
    features: [
      "Pillow-soft quilted matte PU leather with satin interior",
      "Warm blush cream colourway with champagne-gold clasp",
      "Compact hands-free crossbody fit with inner card slots",
      "Perfect companion for weekend brunch, concerts & evening dates"
    ],
    specs: {
      "Material": "Quilted Vegan PU Leather",
      "Fit / Strap": "Adjustable Crossbody Strap",
      "Colour": "Blush Cream",
      "Occasion": "Brunch / Date Night / Party"
    },
    reviews: [
      { id: 4301, user: "Nupur S.", rating: 5, date: "4 days ago", comment: "Fits my large phone, lipstick, and sunglasses easily. So chic!" },
      { id: 4302, user: "Tripti V.", rating: 4, date: "2 weeks ago", comment: "Doesn't dig into the shoulder thanks to the leather shoulder pad." }
    ]
  },
  {
    id: 44,
    name: "Nomad Canvas Weekender Duffle",
    category: "Fashion",
    price: 2699,
    originalPrice: 4299,
    rating: 4.8,
    reviewsCount: 83,
    icon: "🧳",
    badge: "Weekender",
    inStock: true,
    stockCount: 13,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Rugged olive-green waxed cotton canvas weekender duffle bag trimmed with tan faux-leather accents and a separate ventilated shoe compartment for 3-day road trips and gym sessions.",
    features: [
      "Water-resistant 16 oz heavy waxed cotton canvas fabric",
      "Earthy olive green and tan cognac heritage styling",
      "Cabin-approved 38L relaxed capacity with separate shoe pocket",
      "Built for weekend getaways, flights & daily gym carry"
    ],
    specs: {
      "Material": "16 oz Waxed Canvas & Faux Leather",
      "Fit / Capacity": "38 Litres (Cabin-Friendly)",
      "Colour": "Olive Green",
      "Occasion": "Travel / Gym"
    },
    reviews: [
      { id: 4401, user: "Abhinav R.", rating: 5, date: "3 days ago", comment: "Separate shoe pocket keeps clean clothes fresh on Goa weekend trips." },
      { id: 4402, user: "Sahil K.", rating: 5, date: "2 weeks ago", comment: "Canvas feels rugged and fits easily in overhead flight bins." }
    ]
  },
  {
    id: 45,
    name: "ZariPotli Bridal Clutch",
    category: "Fashion",
    price: 899,
    originalPrice: 1499,
    rating: 4.7,
    reviewsCount: 104,
    icon: "🎀",
    badge: "Festive Bag",
    inStock: true,
    stockCount: 29,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Hand-embellished crimson-red raw silk potli clutch detailed with gold gotta-patti embroidery and a braided pearl wrist-fit handle for weddings, bridal trousseau, and festive gifting.",
    features: [
      "Rich raw-silk exterior fabric with smooth satin drawstring pouch",
      "Auspicious crimson red and antique gold gota-patti work",
      "Comfortable pearl wristlet fit holds phone, keys & makeup",
      "Classic ethnic accessory for weddings, karwa chauth & Diwali"
    ],
    specs: {
      "Material": "Raw Silk & Satin Lining",
      "Fit / Closure": "Pearl Handle Drawstring",
      "Colour": "Crimson Red & Gold",
      "Occasion": "Wedding / Festive"
    },
    reviews: [
      { id: 4501, user: "Pallavi M.", rating: 5, date: "2 days ago", comment: "Big enough for an iPhone Pro plus lipstick and looks gorgeous with my saree." },
      { id: 4502, user: "Aarti G.", rating: 4, date: "1 week ago", comment: "Pearl handle is sturdy and embroidery is neat with no loose threads." }
    ]
  },
  {
    id: 46,
    name: "Solstice Tortoise Sunglasses",
    category: "Fashion",
    price: 799,
    originalPrice: 1499,
    rating: 4.5,
    reviewsCount: 145,
    icon: "🕶️",
    badge: "UV400",
    inStock: true,
    stockCount: 42,
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Classic wayfarer sunglasses handcrafted in polished amber tortoise-shell acetate with glare-cutting polarized brown lenses in a universally flattering medium fit for sunny drives and holidays.",
    features: [
      "Hand-polished plant-based cellulose acetate frame",
      "Warm amber tortoise-shell colour with brown UV400 lenses",
      "Spring-hinge medium regular fit sits lightly on nose bridge",
      "Essential eyewear for beach vacations, driving & outdoor brunch"
    ],
    specs: {
      "Material": "Cellulose Acetate & TAC Polarized Lens",
      "Fit": "Medium Universal Fit (52mm)",
      "Colour": "Amber Tortoise",
      "Occasion": "Travel / Driving / Casual"
    },
    reviews: [
      { id: 4601, user: "Karanveer S.", rating: 5, date: "3 days ago", comment: "Polarized tint cuts afternoon highway glare brilliantly. Comes with hard case." },
      { id: 4602, user: "Rhea B.", rating: 4, date: "1 week ago", comment: "Super lightweight and the tortoise pattern looks classy." }
    ]
  },
  {
    id: 47,
    name: "ChronoMinimal Analog Watch",
    category: "Fashion",
    price: 3999,
    originalPrice: 5999,
    rating: 4.8,
    reviewsCount: 121,
    icon: "⌚",
    badge: "Gift Pick",
    inStock: true,
    stockCount: 12,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Ultra-slim 40mm minimalist analog timepiece pairing a brushed rose-gold stainless steel case and midnight-navy dial with a quick-release leather strap fit for boardrooms and weddings.",
    features: [
      "316L brushed stainless steel case with scratch-resistant mineral glass",
      "Midnight navy sunburst dial with rose-gold indices & tan strap",
      "Adjustable slim 40mm unisex wrist fit with 3ATM splash resistance",
      "Refined accessory for formal office wear, weddings & anniversary gifts"
    ],
    specs: {
      "Material": "Stainless Steel & Genuine Leather Strap",
      "Fit": "40mm Slim Case (Adjustable Strap)",
      "Colour": "Midnight Navy / Rose Gold",
      "Occasion": "Formal / Office / Wedding Gift"
    },
    reviews: [
      { id: 4701, user: "Siddharth N.", rating: 5, date: "4 days ago", comment: "Slides cleanly under dress shirt cuffs. Looks twice its price." },
      { id: 4702, user: "Ananya R.", rating: 5, date: "2 weeks ago", comment: "Gifted this to my brother for his graduation—presentation box is lovely." }
    ]
  },
  {
    id: 48,
    name: "SilkPaisley Mulberry Scarf",
    category: "Fashion",
    price: 649,
    originalPrice: 1099,
    rating: 4.6,
    reviewsCount: 67,
    icon: "🧣",
    badge: "Artisan Print",
    inStock: true,
    stockCount: 35,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80"
    ],
    description: "Feather-soft mulberry silk and modal blend rectangular stole printed with heritage paisley motifs in midnight blue and ivory for versatile draped styling at the office or on flights.",
    features: [
      "Silky 30% mulberry silk & 70% fine modal breathable fabric",
      "Classic midnight blue and ivory hand-drawn paisley print",
      "Generous 180 x 70 cm relaxed drape fit with eyelash fringes",
      "Elevates formal blazers, winter coats & ethnic kurtis effortlessly"
    ],
    specs: {
      "Fabric": "Mulberry Silk & Modal Blend",
      "Fit": "Free Size (180 x 70 cm)",
      "Colour": "Midnight Blue & Ivory",
      "Occasion": "Office / Travel / Casual"
    },
    reviews: [
      { id: 4801, user: "Meera C.", rating: 5, date: "5 days ago", comment: "So soft and warm on chilly flights without feeling bulky." },
      { id: 4802, user: "Divya K.", rating: 4, date: "2 weeks ago", comment: "Rich navy print goes with both white shirts and black kurtas." }
    ]
  }
];

export const CATEGORIES = [
  { id: "all", name: "All Categories", icon: "✨" },
  { id: "Skincare", name: "Skincare & Beauty", icon: "🧴" },
  { id: "Electronics", name: "Electronics & Tech", icon: "🎧" },
  { id: "Fashion", name: "Fashion & Lifestyle", icon: "👟" },
  { id: "Home", name: "Home & Living", icon: "☕" }
];
