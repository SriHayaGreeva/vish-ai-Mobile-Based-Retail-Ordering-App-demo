// Compressed, fast-loading grocery product images.
// Uses Unsplash CDN with WebP format, small dimensions, and quality compression
// for sharp images that load fast in the APK. Only ~13 unique images are used
// across 800+ items (cycled deterministically per product), so the browser
// caches them heavily — minimal data usage, instant render after first load.

const Q = 'w=400&h=300&fit=crop&q=70&fm=webp';

const img = (id) => `https://images.unsplash.com/photo-${id}?${Q}`;

// Only confirmed Unsplash photo IDs are used — no broken images.
const VEG = [
  img('1542838132-92c53300491e'), // bunch of vegetables
  img('1588964895597-cfccd6e2dbf9'), // apples and bananas
  img('1550989460-0adf9ea622e2'), // vegetable stand
  img('1579113800032-c38bd7635818'), // pile of vegetables
];
const MEAT = [
  img('1611038333075-2efd28705f42'), // raw meat in plastic pack
  img('1589372545389-bb4d9d138bdb'), // raw meat on steel tray
  img('1621437047187-c460f8ccf70e'), // raw meat on display counter
];
const PANTRY = [
  img('1645567454567-901dc409551b'), // jars of food
  img('1645355666875-4f675dacd648'), // shelf of food items
  img('1738618140037-09e11c8e644a'), // cans of food
];

const CATEGORY_IMAGES = {
  fruits_vegetables: VEG,
  fruits_veg: VEG,
  dairy_eggs: PANTRY,
  meat_poultry: MEAT,
  seafood: MEAT,
  bakery: [img('1484723091739-30a097e8f929')], // toast bread
  beverages: [img('1615887065541-3a97fda351c4')], // drink can
  snacks: [img('1612773843298-44dcdd45d865')], // chips on plate
  pantry: PANTRY,
  frozen: PANTRY,
  household: PANTRY,
  personal_care: PANTRY,
  baby: PANTRY,
  pharma: PANTRY,
};

const FALLBACK = VEG;

// Deterministic hash so the same product always gets the same image,
// while different products in the same category get variety.
function hashSeed(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

export function getProductImage(product) {
  if (product?.image_url) return product.image_url;
  const cat = product?.category || 'fruits_vegetables';
  const imgs = CATEGORY_IMAGES[cat] || FALLBACK;
  const seed = hashSeed(product?.barcode || product?.name || cat);
  return imgs[seed % imgs.length];
}

export { CATEGORY_IMAGES };