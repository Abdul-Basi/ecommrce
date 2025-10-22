const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const port = 3000;

// --- Middleware ---
app.use(cors());
app.use(express.json());

// --- MongoDB Connection ---
const mongoURI = process.env.MONGO_URI;
mongoose.connect(mongoURI)
    .then(() => console.log('Successfully connected to MongoDB! 👍'))
    .catch(err => console.error('MongoDB connection error:', err));

// --- Routes ---
const productsRouter = require('./routes/products.router');
const authRouter = require('./routes/auth.router');
const cartRouter = require('./routes/cart.router'); // Import cart router
const ordersRouter = require('./routes/orders.router'); // Import orders router
const wishlistRouter = require('./routes/wishlist.router'); // Import wishlist router
const reviewsRouter = require('./routes/reviews.router'); // Import reviews router

app.use('/api/products', productsRouter);
app.use('/api/auth', authRouter);
app.use('/api/cart', cartRouter); // Use cart router
app.use('/api/orders', ordersRouter); // Use orders router
app.use('/api/wishlist', wishlistRouter); // Must be 'wishlist'
app.use('/api/reviews', reviewsRouter); // Use reviews router

// --- Test Route ---
app.get('/', (req, res) => {
    res.send('Hello, the E-commerce server is running!');
});

// --- Start Server ---
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});