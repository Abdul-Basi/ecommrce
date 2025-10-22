import React, { createContext, useState, useContext } from 'react';
import apiClient from '../apiConfig';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [wishlist, setWishlist] = useState([]);

    const login = (userData) => {
        setUser(userData);
    };

    const logout = () => {
        setUser(null);
        setWishlist([]);
    };

    const handleToggleWishlist = async (productId) => {
        if (!user) return;
        const isWishlisted = wishlist.includes(productId);
        try {
            if (isWishlisted) {
                setWishlist(prev => prev.filter(id => id !== productId));
                await apiClient.delete('/wishlist', { data: { user_id: user.id, product_id: productId } });
            } else {
                setWishlist(prev => [...prev, productId]);
                await apiClient.post('/wishlist', { user_id: user.id, product_id: productId });
            }
        } catch (error) {
            console.error("Wishlist toggle error from context:", error);
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, wishlist, setWishlist, handleToggleWishlist }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};