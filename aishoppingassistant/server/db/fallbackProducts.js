import { INITIAL_PRODUCTS } from '../../src/data/products.js';

// Shared in-memory catalog used by product and review routes when MongoDB is offline
export const fallbackProducts = INITIAL_PRODUCTS.map((p) => ({
  ...p,
  reviews: Array.isArray(p.reviews) ? [...p.reviews] : [],
}));
