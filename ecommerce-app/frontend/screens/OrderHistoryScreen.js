import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { Text, Title, Card, Paragraph, Divider } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import apiClient from '../apiConfig';
import { useIsFocused } from '@react-navigation/native';

export default function OrderHistoryScreen() {
    const { user } = useAuth(); // Use context
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const isFocused = useIsFocused();

    useEffect(() => {
        const fetchOrders = async () => {
            if (!user) return;
            setLoading(true);
            try {
                const response = await apiClient.get(`/orders/${user.id}`);
                setOrders(response.data);
            } catch (error) {
                console.error("Failed to fetch order history:", error);
            } finally {
                setLoading(false);
            }
        };
        if (isFocused && user) {
            fetchOrders();
        }
    }, [user, isFocused]);

    if (loading) {
        return <View style={styles.centered}><ActivityIndicator size="large" /></View>;
    }

    return (
        <View style={styles.container}>
            {orders.length === 0 ? (
                <View style={styles.centered}>
                    <Title>No past orders found.</Title>
                </View>
            ) : (
                <FlatList
                    data={orders}
                    keyExtractor={(item) => item._id}
                    renderItem={({ item }) => (
                        <Card style={styles.card}>
                            <Card.Content>
                                <Title>Order on {new Date(item.order_date).toLocaleDateString()}</Title>
                                <Paragraph>Total: ${(item.total_amount || 0).toFixed(2)}</Paragraph>
                                <Paragraph>Status: {item.status}</Paragraph>
                                <Divider style={{ marginVertical: 8 }} />
                                <Text>Items:</Text>
                                {item.items.map(product => (
                                    <Text key={product._id}>- {product.product_id?.name || 'Item unavailable'} (x{product.quantity})</Text>
                                ))}
                            </Card.Content>
                        </Card>
                    )}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5', padding: 10 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    card: { marginVertical: 8 },
});