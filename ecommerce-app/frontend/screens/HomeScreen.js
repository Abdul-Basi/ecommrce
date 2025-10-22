import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, ActivityIndicator, TouchableOpacity, RefreshControl, Image, Dimensions } from 'react-native';
import { Appbar, Text, IconButton, Searchbar, Button } from 'react-native-paper';
import apiClient from '../apiConfig';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

// --- NEW Product Card Component to match the design ---
const ProductCard = ({ item, index }) => {
    const navigation = useNavigation();
    const { handleToggleWishlist, wishlist } = useAuth();
    const isWishlisted = wishlist.includes(item._id);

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

    const handleAddToCart = () => {
        // We will add this functionality next
        console.log("Add to cart pressed for:", item.name);
    };

    return (
        <Animated.View style={[styles.cardContainer, animatedStyle]}>
            <View style={styles.card}>
                <TouchableOpacity onPress={() => navigation.navigate('ProductDetail', { productId: item._id })}>
                    <Image
                        source={{ uri: item.image_urls?.[0] || item.image_url || 'https://via.placeholder.com/400' }}
                        style={styles.cardImage}
                    />
                    <IconButton
                        icon={isWishlisted ? "heart" : "heart-outline"}
                        iconColor={isWishlisted ? "#E91E63" : "#555"}
                        size={20}
                        onPress={() => handleToggleWishlist(item._id)}
                        style={styles.wishlistIcon}
                    />
                </TouchableOpacity>
                <View style={styles.cardContent}>
                    <Text style={styles.cardTitle} numberOfLines={2}>{item.name}</Text>
                    <Text style={styles.cardPrice}>${(item.price || 0).toFixed(2)}</Text>
                    <View style={styles.ratingContainer}>
                        <MaterialCommunityIcons name="star" color="#FFC107" size={16} />
                        <Text style={styles.ratingText}>
                            {(item.average_rating || 0).toFixed(1)}
                        </Text>
                    </View>
                    <Button
                        mode="contained"
                        style={styles.addButton}
                        onPress={handleAddToCart}
                    >
                        Add to Cart
                    </Button>
                </View>
            </View>
        </Animated.View>
    );
};

// --- Main Catalog Screen ---
export default function HomeScreen() {
    const { user, setWishlist } = useAuth();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const navigation = useNavigation();

    const fetchProductsAndWishlist = async () => { /* ... (This function is the same) ... */ };
    useEffect(() => { fetchProductsAndWishlist(); }, [user]);

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderLoading = () => (
        <View style={styles.flexContainer}>
            <Appbar.Header style={styles.appbar} elevated>
                <Appbar.Action icon="menu" onPress={() => { }} />
                <Appbar.Content title="Catalog" titleStyle={styles.appbarTitle} />
                <Appbar.Action icon="magnify" onPress={() => { }} />
            </Appbar.Header>
            <View style={styles.filterBar}>
                <Button icon="filter-variant" mode="outlined" style={styles.filterButton} onPress={() => { }}>Filters</Button>
                <Button icon="swap-vertical" mode="outlined" style={styles.filterButton} onPress={() => { }}>Sort by: Popularity</Button>
            </View>
            <View style={styles.centered}><ActivityIndicator size="large" /></View>
        </View>
    );

    if (loading) {
        return renderLoading();
    }

    return (
        <View style={styles.flexContainer}>
            <Appbar.Header style={styles.appbar} elevated>
                <Appbar.Action icon="menu" onPress={() => navigation.openDrawer ? navigation.openDrawer() : {}} />
                <Appbar.Content title="Catalog" titleStyle={styles.appbarTitle} />
                <Appbar.Action icon="magnify" onPress={() => { }} />
            </Appbar.Header>

            <View style={styles.filterBar}>
                <Button icon="filter-variant" mode="outlined" style={styles.filterButton} onPress={() => { }}>Filters</Button>
                <Button icon="swap-vertical" mode="outlined" style={styles.filterButton} onPress={() => { }}>Sort by: Popularity</Button>
            </View>

            <ScrollView
                contentContainerStyle={styles.container}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchProductsAndWishlist} />}
            >
                <View style={styles.grid}>
                    {filteredProducts.map((item, index) => (
                        <ProductCard key={item._id} item={item} index={index} />
                    ))}
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    flexContainer: { flex: 1, backgroundColor: '#fff' },
    appbar: { backgroundColor: '#fff' },
    appbarTitle: { fontWeight: 'bold' },
    filterBar: {
        flexDirection: 'row',
        paddingHorizontal: 12,
        paddingTop: 12,
        backgroundColor: '#fff',
    },
    filterButton: {
        marginRight: 8,
        borderRadius: 20,
        borderColor: '#ddd'
    },
    container: { paddingBottom: 10, backgroundColor: '#fff' },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingTop: 12,
    },
    cardContainer: {
        width: '48.5%',
        marginBottom: 15,
    },
    card: {
        elevation: 3,
        borderRadius: 12,
        backgroundColor: '#fff',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2, },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
    },
    cardImage: {
        width: '100%',
        height: 180,
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
    },
    wishlistIcon: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: 15,
    },
    cardContent: {
        padding: 12,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '600',
        lineHeight: 22,
        marginBottom: 4,
    },
    cardPrice: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 6,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    ratingText: {
        fontSize: 14,
        color: 'gray',
        marginLeft: 4,
    },
    addButton: {
        borderRadius: 20,
    }
});