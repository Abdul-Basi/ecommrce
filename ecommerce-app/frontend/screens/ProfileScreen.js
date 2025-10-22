import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Avatar, Title, Text, Button, Appbar } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';

export default function ProfileScreen() {
    const navigation = useNavigation();
    const { user, logout } = useAuth();

    return (
        <View style={styles.flexContainer}>
            <Appbar.Header>
                <Appbar.Content title="My Profile" />
            </Appbar.Header>
            <View style={styles.container}>
                {!user ? (
                    <Text>You are not logged in.</Text>
                ) : (
                    <>
                        <Avatar.Text
                            size={100}
                            label={user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                            style={styles.avatar}
                        />
                        <Title style={styles.title}>{user.name}</Title>
                        <Text style={styles.email}>{user.email}</Text>
                        <Button
                            mode="outlined"
                            onPress={() => navigation.navigate('OrderHistory')}
                            style={styles.orderButton}
                            icon="history"
                        >
                            My Orders
                        </Button>
                        <Button
                            mode="contained"
                            onPress={logout}
                            style={styles.button}
                            icon="logout"
                        >
                            Logout
                        </Button>
                    </>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    flexContainer: { flex: 1, backgroundColor: '#fff' },
    container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: '#f5f5f5' },
    avatar: { marginBottom: 20, backgroundColor: '#6200ee' },
    title: { fontSize: 24, fontWeight: 'bold' },
    email: { fontSize: 16, color: 'gray', marginBottom: 40 },
    orderButton: { width: '80%', marginBottom: 10, paddingVertical: 4 },
    button: { width: '80%', paddingVertical: 8 },
});