import React from 'react';
import { Text, Button } from '@react-navigation/elements';
import { StaticScreenProps } from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';

type Props = StaticScreenProps<{
  name: string;
}>;

export function CaregiverWelcome({ route }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.welcomeText}>Welcome {route.params.name}</Text>
      <Text style={styles.roleText}>Care Giver</Text>
      
      <View style={styles.buttonContainer}>
        <Button screen="Home" style={styles.button}>
          <Text style={styles.buttonText}>Continue to Dashboard</Text>
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    gap: 10,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  roleText: {
    fontSize: 20,
    color: '#666',
    marginBottom: 40,
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 20,
  },
  button: {
    width: '80%',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '500',
  }
});