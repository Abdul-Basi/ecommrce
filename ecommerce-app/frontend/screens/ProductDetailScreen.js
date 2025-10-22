import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
    Alert,
    FlatList,
    Dimensions,
    Image,
    TouchableOpacity
} from 'react-native';
import {
    Text,
    Button,
    Title,
    Paragraph,
    Appbar,
    Modal,
    TextInput,
    Portal,
    Provider,
    Divider,
    Menu,
    IconButton
} from 'react-native-paper';
import apiClient from '../apiConfig';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

// --- Re-usable Star Rating Component ---
const StarRating = ({ rating, size = 18 }) => (
    <View style={styles.starContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
            <MaterialCommunityIcons
                key={star}
                name={star <= rating ? 'star' : 'star-outline'}
                color={star <= rating ? '#FFC107' : '#E0E0E0'}
                size={size}
            />
        ))}
    </View>
);

export default function ProductDetailScreen({ route }) {
    const navigation = useNavigation();
    const { user, handleToggleWishlist, wishlist } = useAuth();
    const { productId } = route.params;

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [reviews, setReviews] = useState([]);

    // State for new UI elements
    const [quantity, setQuantity] = useState(1);
    const [selectedColor, setSelectedColor] = useState('Storm Gray');
    const [selectedSize, setSelectedSize] = useState('S');
    const [colorMenuVisible, setColorMenuVisible] = useState(false);
    const [sizeMenuVisible, setSizeMenuVisible] = useState(false);

    // State for image gallery pagination
    const [activeIndex, setActiveIndex] = useState(0);
    const flatListRef = useRef(null);

    const fetchData = async () => {
        try {
            const [productResponse, reviewsResponse] = await Promise.all([
                apiClient.get(`/products/${productId}`),
                apiClient.get(`/reviews/product/${productId}`)
            ]);
            setProduct(productResponse.data);
            setReviews(reviewsResponse.data);
        } catch (error) {
            console.error("Failed to fetch product details:", error);
            Alert.alert('Error', 'Could not fetch product data.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [productId]);

    // Update Add to Cart to use the new quantity state
    const handleAddToCart = async () => {
        if (!user) {
            Alert.alert('Error', 'You must be logged in to add items.');
            return;
        }
        try {
            await apiClient.post('/cart', {
                user_id: user.id,
                product_id: productId,
                quantity: quantity, // Use the state variable
            });
            Alert.alert('Success', `${product.name} (x${quantity}) has been added to your cart.`);
        } catch (error) {
            Alert.alert('Error', 'Could not add item to cart.');
        }
    };

    // --- (handleSubmitReview function remains the same) ---

    // Handler for gallery dot pagination
    const onScroll = (event) => {
        const slideSize = event.nativeEvent.layoutMeasurement.width;
        const index = event.nativeEvent.contentOffset.x / slideSize;
        setActiveIndex(Math.round(index));
    };

    if (loading) {
        return <View style={styles.centered}><ActivityIndicator size="large" /></View>;
    }

    if (!product) {
        return <View style={styles.centered}><Text>Product not found.</Text></View>;
    }

    const isWishlisted = wishlist.includes(product._id);
    const images = product.image_urls && product.image_urls.length > 0
        ? product.image_urls
        : [product.image_url];

    // --- Placeholders for dropdowns ---
    const availableColors = ['Storm Gray', 'Black', 'Sand'];
    const availableSizes = ['S', 'M', 'L', 'XL'];

    return (
        <Provider>
            <View style={styles.flexContainer}>
                <Appbar.Header style={styles.appbar}>
                    <Appbar.BackAction onPress={() => navigation.goBack()} />
                    <Appbar.Content title="" />
                    <Appbar.Action
                        icon={isWishlisted ? "heart" : "heart-outline"}
                        color={isWishlisted ? "#E91E63" : "#333"}
                        onPress={() => handleToggleWishlist(product._id)}
                    />
                </Appbar.Header>

                <ScrollView style={styles.container}>
                    {/* --- Image Gallery --- */}
                    <FlatList
                        ref={flatListRef}
                        data={images}
                        keyExtractor={(item) => item}
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        onScroll={onScroll}
                        renderItem={({ item }) => (
                            <Image source={{ uri: item || 'https://via.placeholder.com/400' }} style={styles.galleryImage} />
                        )}
                    />
                    {/* --- Pagination Dots --- */}
                    <View style={styles.dotContainer}>
                        {images.map((_, i) => (
                            <View key={i} style={[styles.dot, { opacity: i === activeIndex ? 1 : 0.3 }]} />
                        ))}
                    </View>

                    {/* --- Product Info --- */}
                    <View style={styles.content}>
                        <View style={styles.titleRow}>
                            <Title style={styles.title}>{product.name}</Title>
                            <Title style={styles.price}>${(product.price || 0).toFixed(2)}</Title>
                        </View>
                        <Text style={styles.brand}>by Modern Apparel</Text>
                        <View style={styles.ratingContainer}>
                            <StarRating rating={product.average_rating} />
                            <Text style={styles.reviewCount}>({reviews.length} reviews)</Text>
                        </View>
                        <Paragraph style={styles.description}>{product.description}</Paragraph>

                        <Divider style={styles.divider} />

                        {/* --- Options (Color/Size) --- */}
                        <View style={styles.optionsRow}>
                            <View style={styles.optionContainer}>
                                <Text style={styles.optionLabel}>Color</Text>
                                <Menu
                                    visible={colorMenuVisible}
                                    onDismiss={() => setColorMenuVisible(false)}
                                    anchor={
                                        <Button mode="outlined" onPress={() => setColorMenuVisible(true)} style={styles.dropdown} contentStyle={styles.dropdownContent}>
                                            {selectedColor}
                                        </Button>
                                    }>
                                    {availableColors.map(color => (
                                        <Menu.Item key={color} onPress={() => { setSelectedColor(color); setColorMenuVisible(false); }} title={color} />
                                    ))}
                                </Menu>
                            </View>
                            <View style={styles.optionContainer}>
                                <Text style={styles.optionLabel}>Size</Text>
                                <Menu
                                    visible={sizeMenuVisible}
                                    onDismiss={() => setSizeMenuVisible(false)}
                                    anchor={
                                        <Button mode="outlined" onPress={() => setSizeMenuVisible(true)} style={styles.dropdown} contentStyle={styles.dropdownContent}>
                                            {selectedSize}
                                        </Button>
                                    }>
                                    {availableSizes.map(size => (
                                        <Menu.Item key={size} onPress={() => { setSelectedSize(size); setSizeMenuVisible(false); }} title={size} />
                                    ))}
                                </Menu>
                            </View>
                        </View>

                        {/* --- Quantity Selector --- */}
                        <View style={styles.quantityRow}>
                            <Text style={styles.optionLabel}>Quantity</Text>
                            <View style={styles.quantitySelector}>
                                <IconButton icon="minus" style={styles.quantityButton} size={20} onPress={() => setQuantity(q => Math.max(1, q - 1))} />
                                <Text style={styles.quantityText}>{quantity}</Text>
                                <IconButton icon="plus" style={styles.quantityButton} size={20} onPress={() => setQuantity(q => q + 1)} />
                            </View>
                        </View>
                    </View>
                    <View style={{ height: 120 }} /> {/* Spacer for bottom button */}
                </ScrollView>

                {/* --- Sticky Add to Cart Button --- */}
                <View style={styles.bottomBar}>
                    <Button
                        mode="contained"
                        onPress={handleAddToCart}
                        style={styles.button}
                        contentStyle={styles.buttonContent}
                        icon="cart-plus"
                    >
                        Add to Cart
                    </Button>
                </View>

                {/* --- (Review Submission Modal stays the same) --- */}
                <Portal>
                    {/* ... Modal JSX ... */}
                </Portal>
            </View>
        </Provider>
    );
}

const styles = StyleSheet.create({
    flexContainer: { flex: 1, backgroundColor: '#fff' },
    appbar: { backgroundColor: '#fff', elevation: 0 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    container: { flex: 1 },
    galleryImage: {
        width: width,
        height: width * 1.1, // Taller image
    },
    dotContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        bottom: 20,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#333',
        marginHorizontal: 4,
    },
    content: {
        paddingHorizontal: 20,
        paddingTop: 0, // Dots handle top spacing
    },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    title: {
        fontSize: 26,
        fontWeight: 'bold',
        flex: 1, // Allow title to wrap
    },
    price: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#6200ee',
        marginLeft: 10,
    },
    brand: {
        fontSize: 16,
        color: 'gray',
        marginBottom: 8,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    starContainer: { flexDirection: 'row' },
    reviewCount: {
        marginLeft: 8,
        color: 'gray',
        fontSize: 14,
    },
    description: {
        fontSize: 16,
        lineHeight: 24,
        color: '#424242',
    },
    divider: {
        marginVertical: 24,
    },
    optionsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    optionContainer: {
        flex: 1,
        marginHorizontal: 5,
    },
    optionLabel: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
    },
    dropdown: {
        backgroundColor: '#f5f5f5',
        borderColor: '#e0e0e0',
    },
    dropdownContent: {
        justifyContent: 'space-between',
        flexDirection: 'row-reverse',
    },
    quantityRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    quantitySelector: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderRadius: 20,
    },
    quantityButton: {
        margin: 0,
    },
    quantityText: {
        fontSize: 18,
        fontWeight: 'bold',
        paddingHorizontal: 15,
    },
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 16,
        paddingBottom: 24, // Extra padding for home bar
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderColor: '#e0e0e0',
    },
    button: {
        borderRadius: 30,
        backgroundColor: '#6200ee',
    },
    buttonContent: {
        paddingVertical: 10,
    },
    // --- (Modal styles remain the same) ---
    modal: { /* ... */ },
    starInputContainer: { /* ... */ },
});