const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const orderSchema = new Schema({
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
        {
            product_id: { type: Schema.Types.ObjectId, ref: 'Product' },
            quantity: { type: Number },
            price: { type: Number }
        }
    ],
    total_amount: { type: Number, required: true },

    // --- NEW: Add shipping address details ---
    shipping_address: {
        street: { type: String, required: true },
        city: { type: String, required: true },
        postal_code: { type: String, required: true },
        country: { type: String, required: true }
    },

    status: { type: String, default: 'Pending' },
    order_date: { type: Date, default: Date.now }
});

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;