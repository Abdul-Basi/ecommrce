const mongoose = require('mongoose');

// --- FIX: Add this line to define Schema ---
const Schema = mongoose.Schema;

const productSchema = new Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    image_urls: [{ type: String }], // Changed to image_urls (plural) and an array
    category: { type: String, required: true },
    stock: { type: Number, required: true },
    average_rating: { type: Number, default: 0 },
    review_count: { type: Number, default: 0 }
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;