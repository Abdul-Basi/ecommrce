// frontend/screens/WishlistScreen.js
import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, ActivityIndicator, TouchableOpacity, RefreshControl, Dimensions } from 'react-native';
import { Card, Title, Paragraph, Appbar, Text, IconButton, Searchbar } from 'react-native-paper';
import apiClient from '../apiConfig';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay } from 'react-native-reanimated';

// Re-using the same card component from HomeScreen
const AnimatedProductCard = ({ item, index }) => {
    const navigation = useNavigation();
    const { wishlist, handleToggleWishlist } = useAuth();
    const isWishlisted = wishlist.includes(item._id);

    // Animation logic
    const opacity = useSharedValue(0);
    const translateY = useSharedValue(20);
    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ translateY: translateY.value }],
    }));
    useEffect(() => {
        opacity.value = withDelay(index * 100, withTiming(1, { duration: 400 }));
        translateY.value = withDelay(index * 100, withTiming(0, { duration: 400 }));
    }, []);

    return (
        <Animated.View style={[styles.cardContainer, animatedStyle]}>
            <Card style={styles.card}>
                <TouchableOpacity onPress={() => navigation.navigate('HomeTab', { screen: 'ProductDetail', params: { productId: item._id } })}>
                    <Card.Cover source={{ uri: item.image_urls?.[0] || item.image_url || 'https://via.placeholder.com/400' }} />
                    <Card.Content style={styles.cardContent}>
                        <Title style={styles.cardTitle} numberOfLines={2}>{item.name}</Title>
                        <Paragraph style={styles.cardPrice}>${(item.price || 0).toFixed(2)}</Paragraph>
                        <View style={styles.ratingContainer}>
                            <Text style={styles.starIcon}>★</Text>
                            <Text style={styles.ratingText}>
                                {(item.average_rating || 0).toFixed(1)} ({item.review_count || 0})
                            </Text>
                        </View>
                    </Card.Content>
                </TouchableOpacity>
                <IconButton
                    icon={isWishlisted ? "heart" : "heart-outline"}
                    iconColor={isWishlisted ? "#E91E63" : "gray"}
                    size={24}
                    onPress={() => handleToggleWishlist(item._id)}
                    style={styles.wishlistIcon}
                />
            </Card>
        </Animated.View>
    );
};

export default function WishlistScreen() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [wishlistProducts, setWishlistProducts] = useState([]);
    const isFocused = useIsFocused();
    const navigation = useNavigation();

    const fetchWishlist = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const response = await apiClient.get(`/wishlist/${user.id}`);
            // The API returns the full wishlist objects, we just need the product data
            const products = response.data.map(item => item.product_id);
            setWishlistProducts(products);
        } catch (err) {
            console.error("Failed to fetch wishlist:", err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Use isFocused to refetch when the user navigates back to this screen
    useEffect(() => {
        if (isFocused && user) {
            fetchWishlist();
        }
    }, [user, isFocused]);

    if (loading) {
        return (
            <View style={styles.flexContainer}>
                <Appbar.Header elevated>
                    <Appbar.BackAction onPress={() => navigation.goBack()} />
                    <Appbar.Content title="My Wishlist" />
                </Appbar.Header>
                <View style={styles.centered}><ActivityIndicator size="large" /></View>
            </View>
        );
    }

    return (
        <View style={styles.flexContainer}>
            <Appbar.Header elevated>
                <Appbar.BackAction onPress={() => navigation.goBack()} />
                <Appbar.Content title="My Wishlist" />
            </Appbar.Header>
            <ScrollView
                contentContainerStyle={styles.container}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchWishlist} />}
            >
                {wishlistProducts.length === 0 ? (
                    <View style={styles.centeredEmpty}>
                        <Title>Your wishlist is empty</Title>
                        <Paragraph>Tap the heart on a product to save it here.</Paragraph>
                    </View>
                ) : (
                    <View style={styles.grid}>
                        {wishlistProducts.map((item, index) => (
                            <AnimatedProductCard key={item._id} item={item} index={index} />
                        ))}
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

// Re-using the same styles from HomeScreen
const styles = StyleSheet.create({
    flexContainer: { flex: 1, backgroundColor: '#f5f5f5' },
    container: { paddingBottom: 10 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    centeredEmpty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 150 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: 12, paddingTop: 12 },
    cardContainer: { width: '48.5%', marginBottom: 15 },
    card: { elevation: 3, position: 'relative', borderRadius: 8 },
    cardContent: { paddingVertical: 12, paddingHorizontal: 8 },
    cardTitle: { fontSize: 14, lineHeight: 20, marginBottom: 4 },
    cardPrice: { fontSize: 16, fontWeight: 'bold', color: '#333' },
    wishlistIcon: { position: 'absolute', top: 0, right: 0, backgroundColor: 'rgba(255, 255, 255, 0.8)', borderRadius: 15 },
    ratingContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    starIcon: { color: '#FFD700', fontSize: 14 },
    ratingText: { fontSize: 12, color: 'gray', marginLeft: 4 },
});