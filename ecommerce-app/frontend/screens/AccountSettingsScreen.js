// frontend/screens/AccountSettingsScreen.js
import React, { useState } from 'react';
import { View, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Appbar, HelperText } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import apiClient from '../apiConfig';
import { useNavigation } from '@react-navigation/native';

export default function AccountSettingsScreen() {
    const navigation = useNavigation();
    const { user, login } = useAuth(); // Get user and the login function to update context

    const [name, setName] = useState(user.name);
    const [loading, setLoading] = useState(false);

    const handleUpdate = async () => {
        if (name.trim() === '') {
            Alert.alert('Error', 'Name cannot be empty.');
            return;
        }

        setLoading(true);
        try {
            const response = await apiClient.put(`/auth/update/${user.id}`, { name });

            // Update the user in our global context with the new user object
            login(response.data.user);

            Alert.alert('Success', 'Your name has been updated.');
            navigation.goBack();

        } catch (error) {
            console.error("Failed to update user:", error);
            Alert.alert('Error', 'Failed to update name. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.flexContainer}
        >
            <Appbar.Header elevated>
                <Appbar.BackAction onPress={() => navigation.goBack()} />
                <Appbar.Content title="Account Settings" />
            </Appbar.Header>
            <View style={styles.container}>
                <TextInput
                    label="Name"
                    value={name}
                    onChangeText={setName}
                    style={styles.input}
                    left={<TextInput.Icon icon="account" />}
                />
                <HelperText>
                    This is the name that will be displayed on your reviews.
                </HelperText>

                <Button
                    mode="contained"
                    onPress={handleUpdate}
                    style={styles.button}
                    contentStyle={styles.buttonContent}
                    loading={loading}
                    disabled={loading}
                >
                    Save Changes
                </Button>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    flexContainer: { flex: 1, backgroundColor: '#f5f5f5' },
    container: { flex: 1, padding: 20 },
    input: { marginBottom: 8 },
    button: { marginTop: 20, borderRadius: 30 },
    buttonContent: { paddingVertical: 8 },
});