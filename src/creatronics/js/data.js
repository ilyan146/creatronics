/* creatronics — Products */
const PRODUCTS = [
  {
    id: "aura-pro",
    name: "Aura Pro",
    fullName: "Aura Pro Wireless Earbuds",
    tagline: "Studio-tuned sound. Adaptive silence. All-day clarity.",
    price: 249,
    compareAt: 279,
    description: "Adaptive noise cancellation, spatial audio, and 32-hour battery in a refined design.",
    longDescription: "Aura Pro is designed for people who care about how their audio feels as much as how it sounds. Adaptive noise cancellation adjusts to your environment. Spatial audio with head tracking creates a more natural listening experience. The wireless charging case gives you 32 hours total battery life. Soft-touch finish, precise fit, and materials that age well.",
    features: ["Adaptive ANC", "Spatial Audio", "32-hour battery", "IPX5 rating"],
    colors: [
      { id: "midnight", name: "Midnight", hex: "#1c1c1e" },
      { id: "porcelain", name: "Porcelain", hex: "#f5f0e8" },
      { id: "sage", name: "Sage", hex: "#8a9a7b" }
    ],
    sizes: ["One Size"],
    images: [
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=1200&q=85",
      "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=1200&q=85"
    ],
    rating: 4.9,
    reviewCount: 512,
    badge: "Best Seller"
  },
  {
    id: "apex-case",
    name: "Apex MagSafe Case",
    fullName: "Apex Titanium MagSafe Case",
    tagline: "Precision-milled titanium protection that feels substantial.",
    price: 69,
    compareAt: 89,
    description: "Aerospace-grade titanium frame with aramid fiber back. MagSafe aligned, drop-tested to 3m.",
    longDescription: "The Apex case is milled from aerospace-grade titanium and paired with an aramid fiber back. It protects without adding bulk. MagSafe magnets are precisely aligned. Raised camera bezel and precise button covers. Available for the latest iPhone models.",
    features: ["Titanium frame", "Aramid fiber", "MagSafe magnets", "3m drop protection"],
    colors: [
      { id: "titanium", name: "Natural Titanium", hex: "#8a8680" },
      { id: "black", name: "Space Black", hex: "#1c1c1e" },
      { id: "champagne", name: "Champagne", hex: "#c5b8a5" }
    ],
    sizes: ["iPhone 16 Pro", "iPhone 16 Pro Max", "iPhone 15 Pro", "iPhone 15 Pro Max"],
    images: [
      "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=1200&q=85",
      "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=1200&q=85"
    ],
    rating: 4.8,
    reviewCount: 248,
    badge: "New"
  }
];

function formatPrice(n) {
  return "$" + Number(n).toFixed(0);
}

function stars(rating) {
  const full = Math.floor(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function getProduct(id) {
  return PRODUCTS.find(p => p.id === id);
}
