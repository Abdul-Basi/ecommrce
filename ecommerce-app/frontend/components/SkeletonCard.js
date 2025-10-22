import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.48 - 10; // Corresponds to '48%' width in HomeScreen
const CARD_HEIGHT = CARD_WIDTH * 1.5;

const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

export default function SkeletonCard() {
    const x = useSharedValue(-CARD_WIDTH);

    useEffect(() => {
        x.value = withRepeat(
            withTiming(CARD_WIDTH, { duration: 1000, easing: Easing.linear }),
            -1
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => {
        return { transform: [{ translateX: x.value }] };
    });

    return (
        <View style={styles.cardContainer}>
            <View style={styles.card}>
                <View style={styles.imagePlaceholder} />
                <View style={styles.textPlaceholder} />
                <View style={styles.textPlaceholderShort} />
                <AnimatedLinearGradient
                    style={[StyleSheet.absoluteFill, animatedStyle]}
                    colors={['transparent', 'rgba(0,0,0,0.05)', 'transparent']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    cardContainer: {
        width: '48%',
        marginBottom: 10,
    },
    card: {
        height: CARD_HEIGHT,
        backgroundColor: '#e0e0e0',
        borderRadius: 8,
        overflow: 'hidden',
        padding: 10,
    },
    imagePlaceholder: {
        height: '60%',
        backgroundColor: '#bdbdbd',
        borderRadius: 4,
    },
    textPlaceholder: {
        height: 20,
        backgroundColor: '#bdbdbd',
        borderRadius: 4,
        marginTop: 10,
        width: '80%',
    },
    textPlaceholderShort: {
        height: 20,
        backgroundColor: '#bdbdbd',
        borderRadius: 4,
        marginTop: 6,
        width: '50%',
    },
});