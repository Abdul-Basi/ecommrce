import React, { useState } from 'react';
import { View, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
// --- FIX: "Paragraph" has been added to this line ---
import { TextInput, Button, Text, Appbar, Paragraph } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import apiClient from '../apiConfig';

export default function LoginScreen({ navigation }) {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        setLoading(true);
        try {
            const response = await apiClient.post('/auth/login', { email, password });
            login(response.data.user);
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'An error occurred. Please try again.';
            Alert.alert('Login Failed', errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.flexContainer}
        >
            <Appbar.Header>
                <Appbar.Content title="Welcome to E-Store" />
            </Appbar.Header>
            <View style={styles.container}>
                <Text variant="headlineMedium" style={styles.title}>Sign In</Text>
                <Paragraph style={styles.subtitle}>Please sign in to continue.</Paragraph>

                <TextInput
                    label="Email"
                    value={email}
                    onChangeText={setEmail}
                    style={styles.input}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    left={<TextInput.Icon icon="email" />}
                />
                <TextInput
                    label="Password"
                    value={password}
                    onChangeText={setPassword}
                    style={styles.input}
                    secureTextEntry
                    left={<TextInput.Icon icon="lock" />}
                />

                <Button
                    mode="contained"
                    onPress={handleLogin}
                    style={styles.button}
                    contentStyle={styles.buttonContent}
                    loading={loading}
                    disabled={loading}
                >
                    Login
                </Button>

                <Button
                    onPress={() => navigation.navigate('Signup')}
                    style={styles.textButton}
                    disabled={loading}
                >
                    Don't have an account? Sign Up
                </Button>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    flexContainer: {
        flex: 1,
        backgroundColor: '#fff',
    },
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 20,
    },
    title: {
        textAlign: 'center',
        fontWeight: 'bold',
    },
    subtitle: {
        textAlign: 'center',
        marginBottom: 30,
        color: 'gray',
    },
    input: {
        marginBottom: 16,
    },
    button: {
        marginTop: 10,
        borderRadius: 30,
    },
    buttonContent: {
        paddingVertical: 8,
    },
    textButton: {
        marginTop: 15,
    }
});