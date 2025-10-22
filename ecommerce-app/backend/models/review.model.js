const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const reviewSchema = new Schema({
    product_id: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    user_name: { type: String, required: true }, // Store user's name for easy display
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

// To prevent a user from reviewing the same product multiple times
reviewSchema.index({ product_id: 1, user_id: 1 }, { unique: true });

const Review = mongoose.model('Review', reviewSchema);
module.exports = Review;