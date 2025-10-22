import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator, ScrollView } from 'react-native';
import { Text, Title, Button, Card, Appbar, Avatar, Paragraph, IconButton } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import apiClient from '../apiConfig';
import { useIsFocused, useNavigation } from '@react-navigation/native';

export default function CartScreen() {
    const navigation = useNavigation();
    const { user } = useAuth();
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const isFocused = useIsFocused();

    const fetchCartItems = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const response = await apiClient.get(`/cart/${user.id}`);
            setCartItems(response.data);
        } catch (error) {
            console.error("Failed to fetch cart items:", error);
        } finally {
            setLoading(false);
        }
    };

    // This function is new - it will handle item deletion
    const handleRemoveItem = async (itemId) => {
        try {
            // Optimistic update: remove item from UI immediately
            setCartItems(prevItems => prevItems.filter(item => item._id !== itemId));
            // Make API call to delete from backend
            await apiClient.delete(`/cart/${user.id}/item/${itemId}`);
        } catch (err) {
            console.error("Failed to remove item:", err);
            // If API call fails, refresh cart to get correct state
            fetchCartItems();
        }
    };

    useEffect(() => {
        if (isFocused && user) {
            fetchCartItems();
        }
    }, [isFocused, user]);

    if (loading) {
        return (
            <View style={styles.flexContainer}>
                <Appbar.Header elevated>
                    <Appbar.Content title="My Cart" />
                </Appbar.Header>
                <View style={styles.centered}><ActivityIndicator size="large" /></View>
            </View>
        );
    }

    const total = cartItems.reduce((sum, item) => sum + (item.product_id?.price || 0) * item.quantity, 0);

    return (
        <View style={styles.flexContainer}>
            <Appbar.Header elevated>
                <Appbar.Content title="My Cart" />
            </Appbar.Header>

            {cartItems.length === 0 ? (
                <View style={styles.centered}>
                    <Title>Your cart is empty</Title>
                    <Paragraph>Items you add to your cart will appear here.</Paragraph>
                </View>
            ) : (
                <>
                    <ScrollView contentContainerStyle={styles.scrollContainer}>
                        {cartItems.map(item => (
                            <Card key={item._id} style={styles.card}>
                                <View style={styles.cardLayout}>
                                    <Avatar.Image
                                        size={64}
                                        source={{ uri: item.product_id?.image_urls?.[0] || item.product_id?.image_url }}
                                        style={styles.avatar}
                                    />
                                    <View style={styles.cardText}>
                                        <Title style={styles.itemTitle} numberOfLines={1}>{item.product_id?.name || 'Product'}</Title>
                                        <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
                                        <Paragraph style={styles.itemPrice}>
                                            ${(item.product_id?.price || 0).toFixed(2)}
                                        </Paragraph>
                                    </View>
                                    <IconButton
                                        icon="close"
                                        size={20}
                                        onPress={() => handleRemoveItem(item._id)}
                                        style={styles.deleteIcon}
                                    />
                                </View>
                            </Card>
                        ))}
                    </ScrollView>

                    <View style={styles.summaryContainer}>
                        <View style={styles.totalRow}>
                            <Paragraph style={styles.totalText}>Total</Paragraph>
                            <Title style={styles.totalAmount}>${total.toFixed(2)}</Title>
                        </View>
                        <Button
                            mode="contained"
                            contentStyle={styles.buttonContent}
                            style={styles.button}
                            onPress={() => navigation.navigate('Shipping')}
                        >
                            Proceed to Checkout
                        </Button>
                    </View>
                </>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    flexContainer: { flex: 1, backgroundColor: '#f5f5f5' },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    scrollContainer: { padding: 12 },
    card: { marginBottom: 12, elevation: 2, borderRadius: 12 },
    cardLayout: { flexDirection: 'row', alignItems: 'center', padding: 12 },
    avatar: { marginRight: 12 },
    cardText: { flex: 1 },
    itemTitle: { fontSize: 16, fontWeight: 'bold' },
    itemQuantity: { fontSize: 14, color: 'gray' },
    itemPrice: { fontSize: 16, fontWeight: 'bold', marginTop: 4 },
    deleteIcon: { margin: 0 },
    summaryContainer: {
        padding: 16,
        paddingBottom: 24,
        borderTopWidth: 1,
        borderColor: '#e0e0e0',
        backgroundColor: '#fff',
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    totalText: { fontSize: 18, color: 'gray' },
    totalAmount: { fontSize: 22, fontWeight: 'bold' },
    button: { borderRadius: 30 },
    buttonContent: { paddingVertical: 10 },
});