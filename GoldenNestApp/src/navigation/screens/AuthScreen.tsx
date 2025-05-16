import { useState } from 'react';
import { Button, View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { sendOTP, verifyOTP } from '../../../config/supabaseClient';
import { Input } from '@rneui/themed'
import { supabase } from '../../../config/supabaseClient'
import { Image } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../App';

type AuthScreenNavigationProp = StackNavigationProp<RootStackParamList, 'CaretakerLanding'>;

// export default function AuthScreen() {
//   const navigation = useNavigation<AuthScreenNavigationProp>();

//   const [email, setEmail] = useState('')
//   const [password, setPassword] = useState('')
//   const [loading, setLoading] = useState(false)

//   async function signInWithEmail() {
//     setLoading(true)
//     const { data, error } = await supabase.auth.signInWithPassword({
//       email: email,
//       password: password,
//     })

//     if (error){
//       Alert.alert(error.message)
//     } else {
//       const user = data?.user;
//       if (user) {
//         // Fetch the profile from your Supabase users table
//         const { data: profile, error: profileError } = await supabase
//           .from('user_profiles')
//           .select('user_type')
//           .eq('id', user.id)
//           .single();
  
//         if (profileError || !profile) {
//           Alert.alert("Error", "Could not fetch user profile");
//         } else {
//           const userType = profile.user_type;
//           if (userType === 'caretaker') {
//             navigation.navigate('CaretakerLanding');
//           } else if (userType === 'senior') {
//             navigation.navigate('SeniorLanding');
//           } else {
//             Alert.alert("Error", "Invalid user role");
//           }
//         }
//       }
//     }
  
//     setLoading(false);
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardAvoid}>
//         <ScrollView contentContainerStyle={styles.scrollContent}>
//           <View style={styles.inner}>
//             <Text style={styles.headerText}>Welcome to Golden Nest!</Text>
//             <View style={styles.inputContainer}>
//               <Text style={styles.inputLabel}>Email</Text>
//               <TextInput
//                 style={styles.input}
//                 placeholder="Enter your email"
//                 placeholderTextColor="#999"
//                 value={email}
//                 onChangeText={setEmail}
//                 autoCapitalize="none"
//               />
//             </View>
//             <View style={styles.inputContainer}>
//               <Text style={styles.inputLabel}>Password</Text>
//               <TextInput
//                 style={styles.input}
//                 placeholder="Password"
//                 placeholderTextColor="#999"
//                 secureTextEntry
//                 value={password}
//                 onChangeText={setPassword}
//               />
//             </View>
//             <TouchableOpacity style={styles.signInButton} onPress={signInWithEmail} disabled={loading}>
//               <Text style={styles.signInButtonText}>{loading ? 'Loading...' : 'Sign In'}</Text>
//             </TouchableOpacity>
//             <View style={styles.signupContainer}>
//               <Text style={styles.signupText}>Don't have an account? </Text>
//               <Button title="Sign Up" onPress={() => navigation.navigate('Signup')} />
//             </View>
//           </View>
//         </ScrollView>
//       </KeyboardAvoidingView>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//   },
//   keyboardAvoid: {
//     flex: 1,
//   },
//   scrollContent: {
//     flexGrow: 1,
//   },
//   inner: {
//     flex: 1,
//     padding: 24,
//     justifyContent: 'center',
//   },
//   headerText: {
//     fontSize: 28,
//     fontWeight: '600',
//     color: '#21B6A8',
//     textAlign: 'center',
//     marginBottom: 16,
//     fontFamily: 'Arial Rounded MT Bold',
//   },
//   inputContainer: {
//     marginBottom: 16,
//   },
//   inputLabel: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 8,
//   },
//   input: {
//     backgroundColor: '#f5f5f5',
//     borderRadius: 10,
//     padding: 16,
//     fontSize: 16,
//     borderWidth: 1,
//     borderColor: '#e0e0e0',
//   },
//   signInButton: {
//     backgroundColor: '#21B6A8',
//     borderRadius: 10,
//     padding: 16,
//     alignItems: 'center',
//     marginTop: 20,
//   },
//   signInButtonText: {
//     color: '#fff',
//     fontSize: 18,
//     fontWeight: '600',
//   },
//   signupContainer: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginTop: 20,
//   },
//   signupText: {
//     fontSize: 16,
//     color: '#666',
//   },
// });

export default function AuthScreen() {
  const navigation = useNavigation<AuthScreenNavigationProp>();
  
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  const handleSendOtp = () => {
    if (phone) {
      setLoading(true);
      sendOTP(phone);
      setOtpSent(true);
      setLoading(false);
    }
  };

  const handleResendOtp = () => {
    if (phone) {
      setLoading(true);
      sendOTP(phone);
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setLoading(true);
    const data = await verifyOTP(phone, otp);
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
        console.log("user doesn't exist, navigate to signup")
        navigation.navigate('Signup');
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
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.inner}>
            <Image source={require("./GoldenNest_logo.png")} style={styles.appLogo} />
            <Text style={styles.headerText}>Welcome to Golden Nest!</Text>
            {!otpSent && (
              <>
                <Input
                  label="Phone Number"
                  leftIcon={{ type: 'font-awesome', name: 'envelope' }}
                  onChangeText={setPhone}
                  value={phone}
                  placeholder="+16501231234"
                  keyboardType="phone-pad"
                />
                <TouchableOpacity style={styles.sendOtpButton} onPress={handleSendOtp} disabled={loading}>
                  <Text style={styles.sendOtpButtonText}>{loading ? 'Sending...' : 'Send OTP'}</Text>
                </TouchableOpacity>
              </>
            )}

            {otpSent && !loggedIn && (
              <>
                <Input
                  label="OTP"
                  placeholder="Enter OTP"
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="number-pad"
                />
                <TouchableOpacity style={styles.sendOtpButton} onPress={handleVerifyOtp} disabled={loading}>
                  <Text style={styles.sendOtpButtonText}>{loading ? 'Verifying...' : 'Verify OTP'}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.sendOtpButton} onPress={handleResendOtp} disabled={loading}>
                  <Text style={styles.sendOtpButtonText}>Resend OTP</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </ScrollView>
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
  },
  headerText: {
    fontSize: 28,
    fontWeight: '600',
    color: '#21B6A8',
    textAlign: 'center',
    marginBottom: 30,
    fontFamily: 'Arial Rounded MT Bold',
  },
  verticallySpaced: {
    paddingTop: 4,
    paddingBottom: 4,
    alignSelf: 'stretch',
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
});
