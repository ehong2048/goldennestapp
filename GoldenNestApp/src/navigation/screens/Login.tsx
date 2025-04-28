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
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Import the logo
import logo from '../../../assets/icon.png';

type UserType = 'caretaker' | 'senior' | null;

export function Login({ navigation }: { navigation: any }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [userType, setUserType] = useState<UserType>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Mock authentication - replace with your actual auth logic
  const handleLogin = async () => {
    // Basic validation
    if (!username.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter both username and password');
      return;
    }

    if (!userType) {
      Alert.alert('Error', 'Please select if you are a caretaker or senior');
      return;
    }

    setIsLoading(true);
    
    try {
      // Mock login - replace with actual API call
      // For demo, we'll validate with simple rules:
      // Username must contain "user" and password must be longer than 3 chars
      const validCredentials = username.includes('user') && password.length > 3;
      
      setTimeout(() => {
        setIsLoading(false);
        
        if (validCredentials) {
          // Navigate based on user type
          if (userType === 'caretaker') {
            navigation.reset({
              index: 0,
              routes: [{ name: 'CaretakerLandingPage' }],
            });
          } else {
            navigation.reset({
              index: 0,
              routes: [{ name: 'SeniorLanding' }],
            });
          }
        } else {
          // Invalid credentials
          navigation.navigate('NotFound');
        }
      }, 1000);
      
    } catch (error) {
      setIsLoading(false);
      Alert.alert('Login Failed', 'An error occurred during login');
    }
  };

  const handleSignUp = () => {
    navigation.navigate('Signup');
  };

  // For initial user type selection
  if (!userType) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.inner}>
          <View style={styles.logoContainer}>
            <Image source={logo} style={styles.logo} resizeMode="contain" />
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
              <Image source={logo} style={styles.logo} resizeMode="contain" />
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

            <TouchableOpacity
              style={styles.loginButton}
              onPress={handleLogin}
              disabled={isLoading}
            >
              <Text style={styles.loginButtonText}>
                {isLoading ? 'Signing in...' : 'Sign In'}
              </Text>
            </TouchableOpacity>

            <View style={styles.signupContainer}>
              <Text style={styles.signupText}>Don't have an account? </Text>
              <TouchableOpacity onPress={handleSignUp}>
                <Text style={styles.signupLink}>Sign Up</Text>
              </TouchableOpacity>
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
  logo: {
    width: 120,
    height: 120,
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
  loginButton: {
    backgroundColor: '#21B6A8',
    borderRadius: 10,
    padding: 18,
    alignItems: 'center',
    marginTop: 24,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  signupText: {
    fontSize: 16,
    color: '#666',
  },
  signupLink: {
    fontSize: 16,
    color: '#21B6A8',
    fontWeight: '600',
  },
});