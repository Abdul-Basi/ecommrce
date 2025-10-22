import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider as PaperProvider } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

// Import all screens
import { AuthProvider, useAuth } from './context/AuthContext';
import HomeScreen from './screens/HomeScreen';
import CartScreen from './screens/CartScreen';
import ProfileScreen from './screens/ProfileScreen';
import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';
import ProductDetailScreen from './screens/ProductDetailScreen';
import ShippingScreen from './screens/ShippingScreen';
import OrderSummaryScreen from './screens/OrderSummaryScreen';
import OrderHistoryScreen from './screens/OrderHistoryScreen';
import WishlistScreen from './screens/WishlistScreen';
import AccountSettingsScreen from './screens/AccountSettingsScreen';
import { Text, View } from 'react-native';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const HomeStackNav = createNativeStackNavigator();
const CartStackNav = createNativeStackNavigator();
const ProfileStackNav = createNativeStackNavigator();

// --- Placeholder Screens for new tabs ---
function RealHomeScreen() {
    return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><Text>Home Screen</Text></View>;
}
function FavoritesScreen() {
    return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><Text>Favorites Screen</Text></View>;
}
// ----------------------------------------


// This stack is for the "Catalog" tab (what we used to call Home)
function CatalogStack() {
    return (
        <HomeStackNav.Navigator>
            <HomeStackNav.Screen name="ProductList" component={HomeScreen} options={{ headerShown: false }} />
            <HomeStackNav.Screen name="ProductDetail" component={ProductDetailScreen} options={{ headerShown: false }} />
        </HomeStackNav.Navigator>
    );
}

function CartStack() {
    return (
        <CartStackNav.Navigator screenOptions={{ headerShown: false }}>
            <CartStackNav.Screen name="Cart" component={CartScreen} />
            <CartStackNav.Screen name="Shipping" component={ShippingScreen} />
            <CartStackNav.Screen name="OrderSummary" component={OrderSummaryScreen} />
        </CartStackNav.Navigator>
    );
}

function ProfileStack() {
    return (
        <ProfileStackNav.Navigator screenOptions={{ headerShown: false }}>
            <ProfileStackNav.Screen name="Profile" component={ProfileScreen} />
            <ProfileStackNav.Screen name="OrderHistory" component={OrderHistoryScreen} />
            <ProfileStackNav.Screen name="Wishlist" component={WishlistScreen} />
            <ProfileStackNav.Screen name="AccountSettings" component={AccountSettingsScreen} />
        </ProfileStackNav.Navigator>
    );
}

// --- NEW 5-TAB NAVIGATOR ---
function MainAppTabs() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarActiveTintColor: '#007bff',
                tabBarInactiveTintColor: 'gray',
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName;

                    if (route.name === 'Home') {
                        iconName = focused ? 'home' : 'home-outline';
                    } else if (route.name === 'Catalog') {
                        iconName = focused ? 'format-list-bulleted' : 'format-list-bulleted-type';
                    } else if (route.name === 'Cart') {
                        iconName = focused ? 'cart' : 'cart-outline';
                    } else if (route.name === 'Favorites') {
                        iconName = focused ? 'heart' : 'heart-outline';
                    } else if (route.name === 'Profile') {
                        iconName = focused ? 'account-circle' : 'account-circle-outline';
                    }

                    return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
                },
            })}
        >
            <Tab.Screen name="Home" component={RealHomeScreen} />
            <Tab.Screen name="Catalog" component={CatalogStack} />
            <Tab.Screen name="Cart" component={CartStack} />
            <Tab.Screen name="Favorites" component={FavoritesScreen} />
            <Tab.Screen name="Profile" component={ProfileStack} />
        </Tab.Navigator>
    );
}

function AppNavigator() {
    const { user } = useAuth();
    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {user ? (
                    <Stack.Screen name="MainApp" component={MainAppTabs} />
                ) : (
                    <>
                        <Stack.Screen name="Login" component={LoginScreen} />
                        <Stack.Screen name="Signup" component={SignupScreen} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <PaperProvider>
                <AppNavigator />
            </PaperProvider>
        </AuthProvider>
    );
}