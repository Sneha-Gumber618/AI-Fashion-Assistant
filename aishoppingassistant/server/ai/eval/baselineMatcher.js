import { INITIAL_PRODUCTS } from '../../../src/data/products.js';

/**
 * Legacy regex matcher copied from src/pages/AiAssistantPage.jsx (parseQueryAndMatch)
 * as a pure function over INITIAL_PRODUCTS for retrieval benchmarking.
 */
export function baselineMatch(userText, products = INITIAL_PRODUCTS) {
  const text = String(userText || '').toLowerCase().trim();
  let maxPrice = null;
  let minRating = null;
  let targetCategory = null;
  let keyword = null;

  const priceMatch = text.match(/(?:under|below|less than|<|₹|rs\.?)\s*(\d+)/i);
  if (priceMatch && priceMatch[1]) {
    maxPrice = parseInt(priceMatch[1], 10);
  }

  if (text.includes('top rated') || text.includes('highly rated') || text.includes('best rating')) {
    minRating = 4.5;
  }

  if (
    text.includes('sunscreen') ||
    text.includes('sunshield') ||
    text.includes('spf') ||
    text.includes('skincare') ||
    text.includes('face wash') ||
    text.includes('skin')
  ) {
    targetCategory = 'Skincare';
    if (text.includes('sunscreen') || text.includes('spf')) keyword = 'sun';
    if (text.includes('face wash') || text.includes('cleanser') || text.includes('wash')) keyword = 'wash';
  } else if (
    text.includes('headphone') ||
    text.includes('keyboard') ||
    text.includes('monitor') ||
    text.includes('electronic') ||
    text.includes('gadget') ||
    text.includes('audio')
  ) {
    targetCategory = 'Electronics';
    if (text.includes('headphone') || text.includes('audio')) keyword = 'headphone';
    if (text.includes('keyboard')) keyword = 'keyboard';
    if (text.includes('monitor') || text.includes('screen') || text.includes('display')) keyword = 'monitor';
  } else if (
    text.includes('sneaker') ||
    text.includes('shoe') ||
    text.includes('fashion') ||
    text.includes('shirt') ||
    text.includes('backpack') ||
    text.includes('bag')
  ) {
    targetCategory = 'Fashion';
    if (text.includes('sneaker') || text.includes('shoe')) keyword = 'sneaker';
    if (text.includes('shirt')) keyword = 'shirt';
    if (text.includes('backpack') || text.includes('bag')) keyword = 'backpack';
  } else if (
    text.includes('home') ||
    text.includes('coffee') ||
    text.includes('lamp') ||
    text.includes('purifier') ||
    text.includes('desk') ||
    text.includes('light')
  ) {
    targetCategory = 'Home';
    if (text.includes('coffee')) keyword = 'coffee';
    if (text.includes('purifier') || text.includes('air')) keyword = 'purifier';
    if (text.includes('lamp') || text.includes('light')) keyword = 'lamp';
  }

  let results = products.filter((p) => {
    let match = true;
    if (targetCategory && p.category.toLowerCase() !== targetCategory.toLowerCase()) match = false;
    if (keyword && !p.name.toLowerCase().includes(keyword) && !p.description.toLowerCase().includes(keyword)) match = false;
    if (maxPrice !== null && p.price > maxPrice) match = false;
    if (minRating !== null && p.rating < minRating) match = false;
    return match;
  });

  if (results.length === 0 && !targetCategory && maxPrice === null) {
    results = products.filter(
      (p) =>
        text.includes(p.name.toLowerCase()) ||
        p.name.toLowerCase().includes(text) ||
        p.features.some((f) => text.includes(f.toLowerCase()))
    );
  }

  results.sort((a, b) => b.rating - a.rating);
  return results;
}
