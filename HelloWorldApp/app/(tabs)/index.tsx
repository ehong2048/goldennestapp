import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet } from 'react-native';

export default function App() {
  const [name, setName] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!submitted) {
    // First screen: Ask for name
    return (
      <View style={styles.container}>
        <Text style={styles.label}>Hello, World! First: what's your name?</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your name: "
          value={name}
          onChangeText={text => setName(text)}
        />
        <Button
          title="Submit"
          onPress={() => {
            if (name.trim() !== '') {
              setSubmitted(true);
            }
          }}
        />
      </View>
    );
  }

  // Second screen: Greet user + Back button
  return (
    <View style={styles.container}>
      <Text style={styles.text}>👋 Welcome, {name}!</Text>
      <Button title="Back" onPress={() => setSubmitted(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  label: {
    fontSize: 20,
    marginBottom: 10,
  },
  input: {
    height: 40,
    width: '100%',
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  text: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
});