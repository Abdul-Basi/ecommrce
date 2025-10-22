const express = require('express');
const router = express.Router();
const CartItem = require('../models/cart.model');

// ROUTE 1: Get user's cart
router.get('/:userId', async (req, res) => {
    try {
        const cartItems = await CartItem.find({ user_id: req.params.userId }).populate('product_id');
        res.json(cartItems);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ROUTE 2: Add item to cart
// ROUTE 2: Add item to cart
router.post('/', async (req, res) => {
    // Log 1: Confirm the backend route was reached
    console.log("--- Backend: Received request to add item to cart ---");

    // Log 2: Show the data that the frontend sent
    console.log("Backend: Request body received:", req.body);

    const { user_id, product_id, quantity } = req.body;
    const newItem = new CartItem({ user_id, product_id, quantity });

    try {
        // Log 3: Confirm we are about to save to the database
        console.log("Backend: Attempting to save new item to database...");

        const savedItem = await newItem.save();
        res.status(201).json(savedItem);
    } catch (err) {
        // Log 4: If the database save fails, this will tell us why
        console.error("--- Backend: ERROR saving to cart ---", err);
        res.status(400).json({ message: err.message });
    }
});
// ROUTE 3: Remove item from cart
router.delete('/:itemId', async (req, res) => {
    try {
        await CartItem.findByIdAndDelete(req.params.itemId);
        res.json({ message: 'Item removed from cart' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;