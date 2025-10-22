const express = require('express');
const router = express.Router();
const Review = require('../models/review.model');
const Product = require('../models/product.model');

// ROUTE 1: Get all reviews for a specific product
router.get('/product/:productId', async (req, res) => {
    try {
        const reviews = await Review.find({ product_id: req.params.productId }).sort({ createdAt: -1 });
        res.json(reviews);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ROUTE 2: Post a new review for a product
router.post('/', async (req, res) => {
    const { product_id, user_id, user_name, rating, comment } = req.body;
    const review = new Review({ product_id, user_id, user_name, rating, comment });

    try {
        // Step 1: Save the new review
        await review.save();

        // Step 2: Recalculate the average rating for the product
        const stats = await Review.aggregate([
            { $match: { product_id: new mongoose.Types.ObjectId(product_id) } },
            {
                $group: {
                    _id: '$product_id',
                    avgRating: { $avg: '$rating' },
                    count: { $sum: 1 }
                }
            }
        ]);

        // Step 3: Update the product with the new average rating and review count
        if (stats.length > 0) {
            await Product.findByIdAndUpdate(product_id, {
                average_rating: stats[0].avgRating,
                review_count: stats[0].count
            });
        }

        res.status(201).json(review);
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: 'You have already reviewed this product.' });
        }
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;