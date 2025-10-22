import React, { useState } from 'react';
import { View, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Text, Appbar } from 'react-native-paper';
import apiClient from '../apiConfig';

export default function SignupScreen({ navigation }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSignup = async () => {
        if (!name || !email || !password) {
            Alert.alert('Error', 'Please fill in all fields.');
            return;
        }
        setLoading(true);
        try {
            await apiClient.post('/auth/signup', { name, email, password });
            Alert.alert('Success', 'Account created! Please log in.');
            navigation.navigate('Login');
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'An error occurred during signup.';
            Alert.alert('Signup Failed', errorMessage);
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
                <Appbar.BackAction onPress={() => navigation.goBack()} />
                <Appbar.Content title="Create Account" />
            </Appbar.Header>
            <View style={styles.container}>
                <TextInput
                    label="Name"
                    value={name}
                    onChangeText={setName}
                    style={styles.input}
                    left={<TextInput.Icon icon="account" />}
                />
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
                    onPress={handleSignup}
                    style={styles.button}
                    contentStyle={styles.buttonContent}
                    loading={loading}
                    disabled={loading}
                >
                    Sign Up
                </Button>
                <Button
                    onPress={() => navigation.navigate('Login')}
                    style={styles.textButton}
                    disabled={loading}
                >
                    Already have an account? Login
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