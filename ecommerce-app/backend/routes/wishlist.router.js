const express = require('express');
const router = express.Router();
const WishlistItem = require('../models/wishlist.model');

// Get all wishlist items for a user
router.get('/:userId', async (req, res) => {
    try {
        const items = await WishlistItem.find({ user_id: req.params.userId }).populate('product_id');
        res.json(items);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Add an item to the wishlist
router.post('/', async (req, res) => {
    const { user_id, product_id } = req.body;
    const newItem = new WishlistItem({ user_id, product_id });
    try {
        const savedItem = await newItem.save();
        res.status(201).json(savedItem);
    } catch (err) {
        // If the item already exists (due to our unique index), send a different status
        if (err.code === 11000) {
            return res.status(409).json({ message: 'Item already in wishlist.' });
        }
        res.status(400).json({ message: err.message });
    }
});

// Remove an item from the wishlist
router.delete('/', async (req, res) => {
    const { user_id, product_id } = req.body;
    try {
        await WishlistItem.findOneAndDelete({ user_id, product_id });
        res.json({ message: 'Item removed from wishlist' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;