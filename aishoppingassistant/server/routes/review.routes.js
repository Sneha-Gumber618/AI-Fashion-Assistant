/**
 * Review Routes — Express Router
 * POST /api/products/:id/reviews — Add a customer review (JWT protected)
 */

import express from 'express';
import Product from '../models/Product.js';
import { verifyToken } from '../middleware/auth.middleware.js';
import { isDatabaseConnected } from '../config/database.js';
import { fallbackProducts } from '../db/fallbackProducts.js';

const router = express.Router();

// ─── POST /api/products/:id/reviews ───────────────────────────────────────────
router.post('/:id/reviews', verifyToken, async (req, res) => {
  try {
    const productId = Number(req.params.id);
    if (!Number.isFinite(productId)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID.' });
    }

    const rating = Number(req.body.rating);
    const comment = String(req.body.comment || '').trim();
    const user =
      String(req.body.user || '').trim() || req.user?.name || 'Atelier Member';

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be a number between 1 and 5.',
      });
    }

    if (!comment) {
      return res.status(400).json({
        success: false,
        message: 'Review comment is required.',
      });
    }

    const newReview = {
      id: Date.now(),
      user,
      rating,
      date: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      comment,
    };

    if (isDatabaseConnected()) {
      const product = await Product.findOne({ id: productId });
      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found.' });
      }

      product.reviews.unshift(newReview);
      const count = product.reviews.length;
      const avg =
        count > 0
          ? product.reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / count
          : 0;

      product.reviewsCount = count;
      product.rating = Number(avg.toFixed(1));
      await product.save();

      try {
        const retriever = await import('../ai/retriever.js');
        if (typeof retriever?.reindexProduct === 'function') {
          await retriever.reindexProduct(productId);
        }
      } catch {
        // Optional AI reindex hook
      }

      return res.status(201).json({
        success: true,
        message: 'Review published and product rating updated.',
        data: {
          review: newReview,
          rating: product.rating,
          reviewsCount: product.reviewsCount,
          reviews: product.reviews,
        },
      });
    }

    const product = fallbackProducts.find((p) => Number(p.id) === productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    if (!Array.isArray(product.reviews)) {
      product.reviews = [];
    }
    product.reviews.unshift(newReview);
    const count = product.reviews.length;
    const avg =
      count > 0
        ? product.reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / count
        : 0;
    product.reviewsCount = count;
    product.rating = Number(avg.toFixed(1));

    try {
      const retriever = await import('../ai/retriever.js');
      if (typeof retriever?.reindexProduct === 'function') {
        await retriever.reindexProduct(productId);
      }
    } catch {
      // Optional AI reindex hook
    }

    return res.status(201).json({
      success: true,
      message: 'Review recorded in offline mode.',
      source: 'fallback_store',
      data: {
        review: newReview,
        rating: product.rating,
        reviewsCount: product.reviewsCount,
        reviews: product.reviews,
      },
    });
  } catch (error) {
    console.error('[Reviews] Create error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error publishing review.',
    });
  }
});

export default router;
