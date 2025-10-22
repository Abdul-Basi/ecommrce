import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { Text, Title, Button, Card, Paragraph, Divider } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import apiClient from '../apiConfig';

export default function OrderSummaryScreen({ route, navigation }) {
    const { shippingAddress } = route.params; // Get the address passed from the previous screen
    const { user } = useAuth();
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [orderPlaced, setOrderPlaced] = useState(false); // State to show success message

    useEffect(() => {
        const fetchCartItems = async () => {
            if (!user) return;
            try {
                const response = await apiClient.get(`/cart/${user.id}`);
                setCartItems(response.data);
            } catch (error) {
                console.error("Failed to fetch cart items:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCartItems();
    }, [user]);

    const handlePlaceOrder = async () => {
        const orderData = {
            user_id: user.id,
            items: cartItems.map(item => ({
                product_id: item.product_id._id,
                quantity: item.quantity,
                price: item.product_id.price
            })),
            total_amount: total,
            shipping_address: shippingAddress
        };

        try {
            await apiClient.post('/orders', orderData);
            setOrderPlaced(true); // Show the success view
        } catch (error) {
            Alert.alert('Error', 'Could not place your order. Please try again.');
            console.error('Place order error:', error);
        }
    };

    if (loading) {
        return <View style={styles.centered}><ActivityIndicator size="large" /></View>;
    }

    // View to show AFTER the order is successfully placed
    if (orderPlaced) {
        return (
            <View style={styles.centered}>
                <Title style={styles.successTitle}>🎉 Order Placed Successfully! 🎉</Title>
                <Paragraph>Thank you for your purchase.</Paragraph>
                <Button style={styles.button} mode="contained" onPress={() => navigation.popToTop() && navigation.navigate('HomeTab')}>
                    Continue Shopping
                </Button>
            </View>
        );
    }

    const total = cartItems.reduce((sum, item) => sum + item.product_id.price * item.quantity, 0);

    return (
        <ScrollView style={styles.container}>
            <Card style={styles.card}>
                <Card.Content>
                    <Title>Shipping To:</Title>
                    <Paragraph>{shippingAddress.street}</Paragraph>
                    <Paragraph>{shippingAddress.city}, {shippingAddress.postal_code}</Paragraph>
                    <Paragraph>{shippingAddress.country}</Paragraph>
                </Card.Content>
            </Card>

            <Card style={styles.card}>
                <Card.Content>
                    <Title>Items:</Title>
                    {cartItems.map(item => (
                        <View key={item._id} style={styles.item}>
                            <Text style={styles.itemName}>{item.product_id.name} (x{item.quantity})</Text>
                            <Text>${(item.product_id.price * item.quantity).toFixed(2)}</Text>
                        </View>
                    ))}
                    <Divider style={styles.divider} />
                    <Title>Total: ${total.toFixed(2)}</Title>
                </Card.Content>
            </Card>

            <Button mode="contained" onPress={handlePlaceOrder} style={styles.button}>
                Place Order
            </Button>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5', padding: 10 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    card: { marginBottom: 10 },
    item: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
    itemName: { flex: 1 },
    divider: { marginVertical: 10 },
    button: { marginTop: 20, paddingVertical: 8, marginHorizontal: 10 },
    successTitle: { marginBottom: 20, textAlign: 'center' },
});