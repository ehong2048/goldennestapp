import { useState } from 'react';
import { Button, View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { sendOTP, verifyOTP } from '../../../config/supabaseClient';
import { Input } from '@rneui/themed'
import { supabase } from '../../../config/supabaseClient'
import { Image } from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';

import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../App';

type AuthScreenNavigationProp = StackNavigationProp<RootStackParamList, 'PhoneAuthScreen'>;

export default function AuthScreen() {
  const navigation = useNavigation<AuthScreenNavigationProp>();

  const [loading, setLoading] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  // Handles phone number to send OTP
  const [phoneLocal, setPhoneLocal] = useState('');
  const [open, setOpen] = useState(false);
  const [countryCode, setCountryCode] = useState('+1');
  const [items, setItems] = useState([
    { label: '🇦🇺 +61 (Australia)', value: '+61' },
    { label: '🇧🇷 +55 (Brazil)', value: '+55' },
    { label: '🇨🇳 +86 (China)', value: '+86' },
    { label: '🇫🇷 +33 (France)', value: '+33' },
    { label: '🇩🇪 +49 (Germany)', value: '+49' },
    { label: '🇮🇳 +91 (India)', value: '+91' },
    { label: '🇯🇵 +81 (Japan)', value: '+81' },
    { label: '🇰🇷 +82 (South Korea)', value: '+82' },
    { label: '🇬🇧 +44 (UK)', value: '+44' },
    { label: '🇺🇸 +1 (USA)', value: '+1' },
  ]);
  const fullPhone = `${countryCode}${phoneLocal}`;

  // Handles OTP code for verification
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');

  // Timer for resending OTP
  const [resendTimer, setResendTimer] = useState(0);
  const startResendTimer = () => {
  setResendTimer(4); // 2 seconds
  const interval = setInterval(() => {
    setResendTimer(prev => {
      if (prev <= 1) {
        clearInterval(interval);
        return 0;
      }
      return prev - 1;
    });
  }, 1000);
};

  const handleSendOtp = () => {
    if (phoneLocal) {
      setLoading(true);
      sendOTP(fullPhone);
      setOtpSent(true);
      setLoading(false);
      startResendTimer();
    }
  };

  const handleResendOtp = () => {
    if (phoneLocal) {
      setLoading(true);
      sendOTP(fullPhone);
      setLoading(false);
      startResendTimer();
    }
  };

  const handleVerifyOtp = async () => {
    setLoading(true);
    const data = await verifyOTP(fullPhone, otp);

    if (!data || !data.user) {
      setLoading(false);
      Alert.alert("Error", "Invalid code. Please try again.");
      return;
    }
    setLoggedIn(true);

    const user = data?.user;
    if (user) {
      // Fetch the profile from your Supabase users table
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('user_type')
        .eq('id', user.id)
        .maybeSingle();

      if (profileError) {
        Alert.alert("Error", "Could not fetch user profile");
      } else if (!profile){
        console.log("user doesn't exist, navigate to phone signup")
        navigation.navigate('PhoneSignup');
      } else {
        console.log("user exists, finding usertype")
        const userType = profile.user_type;
        if (userType === 'caretaker') {
          navigation.navigate('CaretakerLanding');
        } else if (userType === 'senior') {
          navigation.navigate('SeniorLanding');
        } else {
          Alert.alert("Error", "Invalid user role");
        }
      }
    }
    setLoading(false);
  };
  

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardAvoid}>
          <View style={styles.inner}>
            <Image source={require("./GoldenNest_logo.png")} style={styles.appLogo} />
            <Text style={styles.headerText}>Welcome to Golden Nest!</Text>

            {!otpSent && (
              <>
                <DropDownPicker
                  open={open}
                  value={countryCode}
                  items={items}
                  setOpen={setOpen}
                  setValue={setCountryCode}
                  setItems={setItems}
                  placeholder="Select Country Code"
                  zIndex={3000}
                  zIndexInverse={1000}
                  style={styles.dropdown}
                />
                <Input
                  label="Phone Number"
                  leftIcon={{ type: 'font-awesome', name: 'phone' }}
                  onChangeText={setPhoneLocal}
                  value={phoneLocal}
                  placeholder="e.g. 6501231234"
                  keyboardType="phone-pad"
                />
                <TouchableOpacity style={styles.sendOtpButton} onPress={handleSendOtp} disabled={loading}>
                  <Text style={styles.sendOtpButtonText}>{loading ? 'Sending...' : 'Send Code'}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                onPress={() => navigation.navigate('EmailAuthScreen')}
                style={{ marginTop: 20 }}
                >
                  <Text style={{ color: '#21B6A8', textAlign: 'center', textDecorationLine: 'underline' }}>
                    Sign in with email?
                  </Text>
                </TouchableOpacity>
              </>
            )}

            {otpSent && !loggedIn && (
              <>
               <Input
                  label="Enter 4-Digit Code"
                  placeholder="1234"
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="number-pad"
                />

                <TouchableOpacity style={styles.sendOtpButton} onPress={handleVerifyOtp} disabled={loading}>
                  <Text style={styles.sendOtpButtonText}>{loading ? 'Verifying...' : 'Verify Code'}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.sendOtpButton}
                  onPress={handleResendOtp}
                  disabled={loading || resendTimer > 0}
                >
                  <Text style={styles.sendOtpButtonText}>
                    {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend Code'}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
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
  scrollContent: {
    flexGrow: 1,
  },
  inner: {
    flex: 1,
    padding: 24,
    marginTop: -80,
    justifyContent: 'center',
    zIndex: 10,
  },
  headerText: {
    fontSize: 28,
    fontWeight: '600',
    color: '#21B6A8',
    textAlign: 'center',
    marginBottom: 30,
    fontFamily: 'Arial Rounded MT Bold',
  },
  sendOtpButton: {
    backgroundColor: '#21B6A8',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  sendOtpButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  appLogo: {
    width: 300,
    height: 300,
    alignSelf: 'center',
    marginBottom: -50,
    resizeMode: 'contain',
  },
  dropdown: {
    marginBottom: 10,
    zIndex: 3000,
  },
});
