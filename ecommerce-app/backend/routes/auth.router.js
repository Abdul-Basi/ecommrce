const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');

// ROUTE 1: Sign up a new user
// METHOD: POST /api/auth/signup
router.post('/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User with this email already exists.' });
        }

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create and save the new user
        const newUser = new User({ name, email, password: hashedPassword });
        await newUser.save();

        res.status(201).json({ message: 'User created successfully!' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ROUTE 2: Log in a user
// METHOD: POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials.' });
        }

        // Check if password is correct
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials.' });
        }

        res.status(200).json({
            message: 'Logged in successfully!',
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// --- NEW ROUTE 3: Update user details ---
// METHOD: PUT /api/auth/update/:userId
router.put('/update/:userId', async (req, res) => {
    try {
        const { name } = req.body;
        const { userId } = req.params;

        // Find the user by their ID and update their name
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { name: name },
            { new: true } // This option (new: true) tells Mongoose to send back the *updated* user
        ).select('-password'); // .select('-password') ensures the hashed password is not sent back

        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        // Send back a success message and the newly updated user object
        res.status(200).json({
            message: 'User updated successfully',
            user: {
                id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email
            }
        });

    } catch (error) {
        console.error('--- Backend: ERROR updating user details ---');
        console.error(error);
        res.status(500).json({ message: 'Server error while updating user' });
    }
});


// A helper route to get all users (for testing)
router.get('/users', async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;