const express = require('express');
const router = express.Router();
const Order = require('../models/order.model');
const CartItem = require('../models/cart.model');

// ROUTE 1: Get user's order history (Upgraded)
router.get('/:userId', async (req, res) => {
    try {
        const orders = await Order.find({ user_id: req.params.userId })
            .populate('items.product_id', 'name image_url') // Populate product name and image
            .sort({ order_date: -1 }); // Show the most recent orders first
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


// ROUTE 2: Create a new order (Upgraded)
router.post('/', async (req, res) => {
    // Get all required data from the request body
    const { user_id, items, total_amount, shipping_address } = req.body;

    const newOrder = new Order({
        user_id,
        items,
        total_amount,
        shipping_address
    });

    try {
        // Step 1: Save the new order to the database
        const savedOrder = await newOrder.save();

        // Step 2: Clear all items from the user's cart
        await CartItem.deleteMany({ user_id: user_id });

        // Step 3: Send the successful response
        res.status(201).json(savedOrder);

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});
module.exports = router;