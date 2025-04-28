// Log in page!

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@react-navigation/elements';

type UserType = 'caretaker' | 'senior' | null;

export function Login({ navigation }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [userType, setUserType] = useState<UserType>(null);
  const [isLoading, setIsLoading] = useState(false);

  // For initial user type selection
  if (!userType) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.inner}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>GoldenNest</Text>
          </View>
          
          <Text style={styles.welcomeText}>Welcome</Text>
          <Text style={styles.subtitle}>I am a...</Text>
          
          <TouchableOpacity
            style={styles.roleButton}
            onPress={() => setUserType('caretaker')}
          >
            <Text style={styles.roleButtonText}>Caretaker</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.roleButton}
            onPress={() => setUserType('senior')}
          >
            <Text style={styles.roleButtonText}>Senior</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Login form after user type is selected
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.inner}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoText}>GoldenNest</Text>
            </View>

            <View style={styles.userTypeContainer}>
              <Text style={styles.userTypeText}>Logging in as a {userType}</Text>
              <TouchableOpacity onPress={() => setUserType(null)}>
                <Text style={styles.changeRoleText}>Change</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Username</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your username"
                placeholderTextColor="#999"
                autoCapitalize="none"
                value={username}
                onChangeText={setUsername}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor="#999"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>

            {/* Login button using navigation Button component */}
            <View style={styles.loginButtonContainer}>
              {userType === 'caretaker' ? (
                <Button
                  screen="CaretakerLanding"
                  disabled={isLoading || !username.trim() || !password.trim()}
                >
                  {isLoading ? 'Signing in...' : 'Sign In'}
                </Button>
              ) : (
                <Button
                  screen="SeniorLanding"
                  disabled={isLoading || !username.trim() || !password.trim()}
                >
                  {isLoading ? 'Signing in...' : 'Sign In'}
                </Button>
              )}
            </View>

            <View style={styles.signupContainer}>
              <Text style={styles.signupText}>Don't have an account? </Text>
              <Button screen="Signup">Sign Up</Button>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  keyboardAvoid: {
    flex: 1,
  },
  inner: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#21B6A8',
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 20,
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
  },
  roleButton: {
    backgroundColor: '#21B6A8',
    borderRadius: 10,
    padding: 18,
    alignItems: 'center',
    marginVertical: 10,
  },
  roleButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  userTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  userTypeText: {
    fontSize: 18,
    color: '#333',
  },
  changeRoleText: {
    fontSize: 16,
    color: '#21B6A8',
    fontWeight: '600',
    marginLeft: 10,
    textDecorationLine: 'underline',
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  loginButtonContainer: {
    marginTop: 24,
    backgroundColor: '#21B6A8',
    borderRadius: 10,
    overflow: 'hidden',
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 40,
  },
  signupText: {
    fontSize: 16,
    color: '#666',
  }
});