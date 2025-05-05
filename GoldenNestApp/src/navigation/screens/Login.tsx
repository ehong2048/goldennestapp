import React, { useState, useEffect } from 'react';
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
import { supabase } from '../../../config/supabaseClient';
import { useNavigation } from '@react-navigation/native';


type UserType = 'caretaker' | 'senior' | null;

export function Login() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1: enter phone, 2: enter OTP
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [userType, setUserType] = useState<'caretaker' | 'senior' | null>(null);
  const navigation = useNavigation();

  // Send OTP to phone number
  const sendOtp = async () => {
    setIsLoading(true);
    const { error } = await supabase.auth.signInWithOtp({ phone });
    if (error) {
      setMessage(error.message);
    } else {
      setMessage('OTP sent!');
      setStep(2);
    }
    setIsLoading(false);
  };

  // Verify OTP
  const verifyOtp = async () => {
    setIsLoading(true);
    const { error } = await supabase.auth.verifyOtp({
      phone,
      token: otp,
      type: 'sms',
    });
    if (error) {
      setMessage(error.message);
      setIsLoading(false);
      return;
    } else {
      setMessage('Logged in!');
      // Get the logged-in user's ID
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        // Query your profiles/users table to get the user_type
        const { data: profile, error: profileError } = await supabase
          .from('users')
          .select('user_type')
          .eq('authentication_id', user.id)
          .single();

        if (profileError && profileError.code === 'PGRST116') {
          navigation.navigate('Signup');
        } else if (profile) {
          const target = profile.user_type === 'caretaker' ? 'CaretakerLanding' : 'SeniorLanding';
          navigation.navigate(target);
        } else {
        setMessage('User not found');
        }
      }
    setIsLoading(false);
    };
  }
  // TODO: Move this selection to the signup page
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

            {step === 1 ? (
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Phone Number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="+1234567890"
                  placeholderTextColor="#999"
                  keyboardType="phone-pad"
                  autoCapitalize="none"
                  value={phone}
                  onChangeText={setPhone}
                />
              </View>
            ) : (
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Enter OTP</Text>
                <TextInput
                  style={styles.input}
                  placeholder="123456"
                  placeholderTextColor="#999"
                  keyboardType="number-pad"
                  value={otp}
                  onChangeText={setOtp}
                />
              </View>
            )}

            <View style={styles.loginButtonContainer}>
              <Button
                onPress={step === 1 ? sendOtp : verifyOtp}
                disabled={isLoading || (step === 1 ? !phone.trim() : !otp.trim())}
              >
                {isLoading
                  ? step === 1
                    ? 'Sending...'
                    : 'Verifying...'
                  : step === 1
                  ? 'Send OTP'
                  : 'Verify OTP'}
              </Button>
            </View>

            {message ? (
              <Text style={{ color: 'red', marginTop: 10 }}>{message}</Text>
            ) : null}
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