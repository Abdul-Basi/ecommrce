import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, Title } from 'react-native-paper';

export default function ShippingScreen({ navigation }) {
    const [street, setStreet] = useState('');
    const [city, setCity] = useState('');
    const [postalCode, setPostalCode] = useState('');
    const [country, setCountry] = useState('');

    const handleContinue = () => {
        if (!street || !city || !postalCode || !country) {
            Alert.alert('Error', 'Please fill in all address fields.');
            return;
        }

        const address = { street, city, postal_code: postalCode, country };
        // Navigate to the next screen, passing the address data
        navigation.navigate('OrderSummary', { shippingAddress: address });
    };

    return (
        <View style={styles.container}>
            <Title style={styles.title}>Shipping Address</Title>
            <TextInput label="Street Address" value={street} onChangeText={setStreet} style={styles.input} />
            <TextInput label="City" value={city} onChangeText={setCity} style={styles.input} />
            <TextInput label="Postal Code" value={postalCode} onChangeText={setPostalCode} style={styles.input} keyboardType="numeric" />
            <TextInput label="Country" value={country} onChangeText={setCountry} style={styles.input} />
            <Button mode="contained" onPress={handleContinue} style={styles.button}>
                Continue to Summary
            </Button>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: '#fff' },
    title: { marginBottom: 20, textAlign: 'center' },
    input: { marginBottom: 15 },
    button: { marginTop: 20, paddingVertical: 8 },
});