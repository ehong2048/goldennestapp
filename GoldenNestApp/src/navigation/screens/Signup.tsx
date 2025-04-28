// // import React, { useState } from 'react';
// // import {
// //   View,
// //   Text,
// //   TextInput,
// //   TouchableOpacity,
// //   StyleSheet,
// //   KeyboardAvoidingView,
// //   Platform,
// //   ScrollView,
// //   Alert,
// // } from 'react-native';
// // import { SafeAreaView } from 'react-native-safe-area-context';
// // import { Button } from '@react-navigation/elements';

// // type UserType = 'caretaker' | 'senior' | null;

// // export function Signup({ navigation }) {
// //   const [firstName, setFirstName] = useState('');
// //   const [lastName, setLastName] = useState('');
// //   const [username, setUsername] = useState('');
// //   const [password, setPassword] = useState('');
// //   const [confirmPassword, setConfirmPassword] = useState('');
// //   const [userType, setUserType] = useState<UserType>(null);
// //   const [isLoading, setIsLoading] = useState(false);

// //   const handleSignup = () => {
// //     // Basic validation
// //     if (!firstName.trim() || !lastName.trim() || !username.trim() || !password.trim()) {
// //       Alert.alert('Error', 'Please fill in all fields');
// //       return;
// //     }

// //     if (!userType) {
// //       Alert.alert('Error', 'Please select if you are a caretaker or senior');
// //       return;
// //     }

// //     if (password !== confirmPassword) {
// //       Alert.alert('Error', 'Passwords do not match');
// //       return;
// //     }

// //     setIsLoading(true);

// //     console.log(`Completing signup as ${userType}`);
    
// //     setTimeout(() => {
// //       setIsLoading(false);
      
// //       try {
// //         if (userType === 'senior') {
// //           // Always navigate to questionnaire for seniors
// //           console.log('Navigating to Questionnaire');
// //           navigation.navigate('Questionnaire');
// //         } else {
// //           // For caretakers, show success message then navigate to login
// //           Alert.alert('Success', 'Account created successfully!', [
// //             {
// //               text: 'OK',
// //               onPress: () => {
// //                 console.log('Navigating to Login');
// //                 navigation.navigate('Login');
// //               }
// //             }
// //           ]);
// //         }
// //       } catch (error) {
// //         console.error('Navigation error:', error);
// //         Alert.alert('Navigation Error', 'Could not navigate to the next screen');
// //       }
// //     }, 1000);
// //   };

// //   const goToLogin = () => {
// //     console.log('Navigating back to Login');
// //     navigation.navigate('Login');
// //   };

// //   return (
// //     <SafeAreaView style={styles.container}>
// //       <KeyboardAvoidingView
// //         behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
// //         style={styles.keyboardAvoid}
// //       >
// //         <ScrollView contentContainerStyle={styles.scrollContent}>
// //           <View style={styles.inner}>
// //             <View style={styles.logoContainer}>
// //               <Text style={styles.appName}>GoldenNest</Text>
// //             </View>
            
// //             <Text style={styles.headerText}>Create Account</Text>
// //             <Text style={styles.subtitle}>Please fill in your information</Text>

// //             <View style={styles.inputContainer}>
// //               <Text style={styles.inputLabel}>First Name</Text>
// //               <TextInput
// //                 style={styles.input}
// //                 placeholder="Enter your first name"
// //                 placeholderTextColor="#999"
// //                 value={firstName}
// //                 onChangeText={setFirstName}
// //               />
// //             </View>

// //             <View style={styles.inputContainer}>
// //               <Text style={styles.inputLabel}>Last Name</Text>
// //               <TextInput
// //                 style={styles.input}
// //                 placeholder="Enter your last name"
// //                 placeholderTextColor="#999"
// //                 value={lastName}
// //                 onChangeText={setLastName}
// //               />
// //             </View>

// //             <View style={styles.inputContainer}>
// //               <Text style={styles.inputLabel}>Username</Text>
// //               <TextInput
// //                 style={styles.input}
// //                 placeholder="Choose a username"
// //                 placeholderTextColor="#999"
// //                 autoCapitalize="none"
// //                 value={username}
// //                 onChangeText={setUsername}
// //               />
// //             </View>

// //             <View style={styles.inputContainer}>
// //               <Text style={styles.inputLabel}>Password</Text>
// //               <TextInput
// //                 style={styles.input}
// //                 placeholder="Choose a password"
// //                 placeholderTextColor="#999"
// //                 secureTextEntry
// //                 value={password}
// //                 onChangeText={setPassword}
// //               />
// //             </View>

// //             <View style={styles.inputContainer}>
// //               <Text style={styles.inputLabel}>Confirm Password</Text>
// //               <TextInput
// //                 style={styles.input}
// //                 placeholder="Confirm your password"
// //                 placeholderTextColor="#999"
// //                 secureTextEntry
// //                 value={confirmPassword}
// //                 onChangeText={setConfirmPassword}
// //               />
// //             </View>

// //             <View style={styles.roleContainer}>
// //               <Text style={styles.inputLabel}>I am a:</Text>
// //               <View style={styles.roleButtonsContainer}>
// //                 <TouchableOpacity
// //                   style={[
// //                     styles.roleButton,
// //                     userType === 'caretaker' && styles.roleButtonSelected
// //                   ]}
// //                   onPress={() => setUserType('caretaker')}
// //                 >
// //                   <Text
// //                     style={[
// //                       styles.roleButtonText,
// //                       userType === 'caretaker' && styles.roleButtonTextSelected
// //                     ]}
// //                   >
// //                     Caretaker
// //                   </Text>
// //                 </TouchableOpacity>
                
// //                 <TouchableOpacity
// //                   style={[
// //                     styles.roleButton,
// //                     userType === 'senior' && styles.roleButtonSelected
// //                   ]}
// //                   onPress={() => setUserType('senior')}
// //                 >
// //                   <Text
// //                     style={[
// //                       styles.roleButtonText,
// //                       userType === 'senior' && styles.roleButtonTextSelected
// //                     ]}
// //                   >
// //                     Senior
// //                   </Text>
// //                 </TouchableOpacity>
// //               </View>
// //             </View>

// //             <TouchableOpacity
// //               style={styles.signupButton}
// //               onPress={handleSignup}
// //               disabled={isLoading}
// //             >
// //               <Text style={styles.signupButtonText}>
// //                 {isLoading ? 'Creating Account...' : 'Create Account'}
// //               </Text>
// //             </TouchableOpacity>

// //             <View style={styles.loginContainer}>
// //               <Text style={styles.loginText}>Already have an account? </Text>
// //               <TouchableOpacity onPress={goToLogin}>
// //                 <Text style={styles.loginLink}>Log In</Text>
// //               </TouchableOpacity>
// //             </View>
            
// //             {/* Debug navigation buttons */}
// //             <View style={styles.debugContainer}>
// //               <Text style={styles.debugTitle}>Debug Navigation:</Text>
// //               <View style={styles.debugButtonContainer}>
// //                 <Button screen="Questionnaire">Go to Questionnaire</Button>
// //               </View>
// //               <View style={styles.debugButtonContainer}>
// //                 <Button screen="Login">Back to Login</Button>
// //               </View>
// //             </View>
// //           </View>
// //         </ScrollView>
// //       </KeyboardAvoidingView>
// //     </SafeAreaView>
// //   );
// // }

// // const styles = StyleSheet.create({
// //   container: {
// //     flex: 1,
// //     backgroundColor: '#fff',
// //   },
// //   keyboardAvoid: {
// //     flex: 1,
// //   },
// //   scrollContent: {
// //     flexGrow: 1,
// //   },
// //   inner: {
// //     flex: 1,
// //     padding: 24,
// //     justifyContent: 'center',
// //   },
// //   logoContainer: {
// //     alignItems: 'center',
// //     marginBottom: 24,
// //   },
// //   appName: {
// //     fontSize: 28,
// //     fontWeight: 'bold',
// //     color: '#21B6A8',
// //   },
// //   headerText: {
// //     fontSize: 28,
// //     fontWeight: 'bold',
// //     color: '#333',
// //     textAlign: 'center',
// //     marginBottom: 8,
// //   },
// //   subtitle: {
// //     fontSize: 16,
// //     color: '#666',
// //     marginBottom: 24,
// //     textAlign: 'center',
// //   },
// //   inputContainer: {
// //     marginBottom: 16,
// //   },
// //   inputLabel: {
// //     fontSize: 16,
// //     fontWeight: '600',
// //     marginBottom: 8,
// //     color: '#333',
// //   },
// //   input: {
// //     backgroundColor: '#f5f5f5',
// //     borderRadius: 10,
// //     padding: 16,
// //     fontSize: 16,
// //     borderWidth: 1,
// //     borderColor: '#e0e0e0',
// //   },
// //   roleContainer: {
// //     marginBottom: 24,
// //   },
// //   roleButtonsContainer: {
// //     flexDirection: 'row',
// //     justifyContent: 'space-between',
// //   },
// //   roleButton: {
// //     flex: 1,
// //     padding: 16,
// //     borderRadius: 10,
// //     borderWidth: 1,
// //     borderColor: '#21B6A8',
// //     marginHorizontal: 5,
// //     alignItems: 'center',
// //   },
// //   roleButtonSelected: {
// //     backgroundColor: '#21B6A8',
// //   },
// //   roleButtonText: {
// //     fontSize: 16,
// //     color: '#21B6A8',
// //     fontWeight: '500',
// //   },
// //   roleButtonTextSelected: {
// //     color: '#fff',
// //   },
// //   signupButton: {
// //     backgroundColor: '#21B6A8',
// //     borderRadius: 10,
// //     padding: 18,
// //     alignItems: 'center',
// //     marginTop: 16,
// //   },
// //   signupButtonText: {
// //     color: '#fff',
// //     fontSize: 18,
// //     fontWeight: '600',
// //   },
// //   loginContainer: {
// //     flexDirection: 'row',
// //     justifyContent: 'center',
// //     marginTop: 24,
// //     marginBottom: 20,
// //   },
// //   loginText: {
// //     fontSize: 16,
// //     color: '#666',
// //   },
// //   loginLink: {
// //     fontSize: 16,
// //     color: '#21B6A8',
// //     fontWeight: '600',
// //   },
// //   debugContainer: {
// //     marginTop: 20,
// //     padding: 15,
// //     backgroundColor: '#f8f8f8',
// //     borderRadius: 10,
// //   },
// //   debugTitle: {
// //     fontSize: 16,
// //     fontWeight: 'bold',
// //     marginBottom: 10,
// //     color: '#666',
// //   },
// //   debugButtonContainer: {
// //     marginVertical: 5,
// //   },
// // });

// import React, { useState } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   KeyboardAvoidingView,
//   Platform,
//   ScrollView,
//   Alert,
// } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import { Button } from '@react-navigation/elements';

// type UserType = 'caretaker' | 'senior' | null;

// export function Signup({ navigation }) {
//   const [firstName, setFirstName] = useState('');
//   const [lastName, setLastName] = useState('');
//   const [username, setUsername] = useState('');
//   const [password, setPassword] = useState('');
//   const [confirmPassword, setConfirmPassword] = useState('');
//   const [userType, setUserType] = useState<UserType>(null);
//   const [isLoading, setIsLoading] = useState(false);

//   const validateInputs = () => {
//     if (!firstName.trim() || !lastName.trim() || !username.trim() || !password.trim()) {
//       Alert.alert('Error', 'Please fill in all fields');
//       return false;
//     }

//     if (!userType) {
//       Alert.alert('Error', 'Please select if you are a caretaker or senior');
//       return false;
//     }

//     if (password !== confirmPassword) {
//       Alert.alert('Error', 'Passwords do not match');
//       return false;
//     }

//     return true;
//   };

//   const handleCreateAccount = () => {
//     if (!validateInputs()) return;
    
//     setIsLoading(true);
    
//     setTimeout(() => {
//       setIsLoading(false);
      
//       if (userType === 'senior') {
//         // Navigate directly to questionnaire for seniors
//         navigation.navigate('Questionnaire');
//       } else {
//         // For caretakers, show success message then navigate to login
//         Alert.alert('Success', 'Account created successfully!', [
//           {
//             text: 'OK',
//             onPress: () => navigation.navigate('Login')
//           }
//         ]);
//       }
//     }, 1000);
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       <KeyboardAvoidingView
//         behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
//         style={styles.keyboardAvoid}
//       >
//         <ScrollView contentContainerStyle={styles.scrollContent}>
//           <View style={styles.inner}>
//             <View style={styles.logoContainer}>
//               <Text style={styles.appName}>GoldenNest</Text>
//             </View>
            
//             <Text style={styles.headerText}>Create Account</Text>
//             <Text style={styles.subtitle}>Please fill in your information</Text>

//             <View style={styles.inputContainer}>
//               <Text style={styles.inputLabel}>First Name</Text>
//               <TextInput
//                 style={styles.input}
//                 placeholder="Enter your first name"
//                 placeholderTextColor="#999"
//                 value={firstName}
//                 onChangeText={setFirstName}
//               />
//             </View>

//             <View style={styles.inputContainer}>
//               <Text style={styles.inputLabel}>Last Name</Text>
//               <TextInput
//                 style={styles.input}
//                 placeholder="Enter your last name"
//                 placeholderTextColor="#999"
//                 value={lastName}
//                 onChangeText={setLastName}
//               />
//             </View>

//             <View style={styles.inputContainer}>
//               <Text style={styles.inputLabel}>Username</Text>
//               <TextInput
//                 style={styles.input}
//                 placeholder="Choose a username"
//                 placeholderTextColor="#999"
//                 autoCapitalize="none"
//                 value={username}
//                 onChangeText={setUsername}
//               />
//             </View>

//             <View style={styles.inputContainer}>
//               <Text style={styles.inputLabel}>Password</Text>
//               <TextInput
//                 style={styles.input}
//                 placeholder="Choose a password"
//                 placeholderTextColor="#999"
//                 secureTextEntry
//                 value={password}
//                 onChangeText={setPassword}
//               />
//             </View>

//             <View style={styles.inputContainer}>
//               <Text style={styles.inputLabel}>Confirm Password</Text>
//               <TextInput
//                 style={styles.input}
//                 placeholder="Confirm your password"
//                 placeholderTextColor="#999"
//                 secureTextEntry
//                 value={confirmPassword}
//                 onChangeText={setConfirmPassword}
//               />
//             </View>

//             <View style={styles.roleContainer}>
//               <Text style={styles.inputLabel}>I am a:</Text>
//               <View style={styles.roleButtonsContainer}>
//                 <TouchableOpacity
//                   style={[
//                     styles.roleButton,
//                     userType === 'caretaker' && styles.roleButtonSelected
//                   ]}
//                   onPress={() => setUserType('caretaker')}
//                 >
//                   <Text
//                     style={[
//                       styles.roleButtonText,
//                       userType === 'caretaker' && styles.roleButtonTextSelected
//                     ]}
//                   >
//                     Caretaker
//                   </Text>
//                 </TouchableOpacity>
                
//                 <TouchableOpacity
//                   style={[
//                     styles.roleButton,
//                     userType === 'senior' && styles.roleButtonSelected
//                   ]}
//                   onPress={() => setUserType('senior')}
//                 >
//                   <Text
//                     style={[
//                       styles.roleButtonText,
//                       userType === 'senior' && styles.roleButtonTextSelected
//                     ]}
//                   >
//                     Senior
//                   </Text>
//                 </TouchableOpacity>
//               </View>
//             </View>

//             <TouchableOpacity
//               style={styles.signupButton}
//               onPress={handleCreateAccount}
//               disabled={isLoading}
//             >
//               <Text style={styles.signupButtonText}>
//                 {isLoading ? 'Creating Account...' : 'Create Account'}
//               </Text>
//             </TouchableOpacity>

//             <View style={styles.loginContainer}>
//               <Text style={styles.loginText}>Already have an account? </Text>
//               <View style={styles.loginLinkContainer}>
//                 <Button screen="Login">Log In</Button>
//               </View>
//             </View>
            
//             {/* Debug navigation */}
//             <View style={styles.debugContainer}>
//               <Text style={styles.debugTitle}>Direct Navigation:</Text>
//               <View style={styles.buttonWrapper}>
//                 <Button screen="Questionnaire">Go to Questionnaire</Button>
//               </View>
//               <View style={styles.buttonWrapper}>
//                 <Button screen="Login">Back to Login</Button>
//               </View>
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
//   logoContainer: {
//     alignItems: 'center',
//     marginBottom: 24,
//   },
//   appName: {
//     fontSize: 28,
//     fontWeight: 'bold',
//     color: '#21B6A8',
//   },
//   headerText: {
//     fontSize: 28,
//     fontWeight: 'bold',
//     color: '#333',
//     textAlign: 'center',
//     marginBottom: 8,
//   },
//   subtitle: {
//     fontSize: 16,
//     color: '#666',
//     marginBottom: 24,
//     textAlign: 'center',
//   },
//   inputContainer: {
//     marginBottom: 16,
//   },
//   inputLabel: {
//     fontSize: 16,
//     fontWeight: '600',
//     marginBottom: 8,
//     color: '#333',
//   },
//   input: {
//     backgroundColor: '#f5f5f5',
//     borderRadius: 10,
//     padding: 16,
//     fontSize: 16,
//     borderWidth: 1,
//     borderColor: '#e0e0e0',
//   },
//   roleContainer: {
//     marginBottom: 24,
//   },
//   roleButtonsContainer: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
//   roleButton: {
//     flex: 1,
//     padding: 16,
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: '#21B6A8',
//     marginHorizontal: 5,
//     alignItems: 'center',
//   },
//   roleButtonSelected: {
//     backgroundColor: '#21B6A8',
//   },
//   roleButtonText: {
//     fontSize: 16,
//     color: '#21B6A8',
//     fontWeight: '500',
//   },
//   roleButtonTextSelected: {
//     color: '#fff',
//   },
//   signupButton: {
//     backgroundColor: '#21B6A8',
//     borderRadius: 10,
//     padding: 18,
//     alignItems: 'center',
//     marginTop: 16,
//   },
//   signupButtonText: {
//     color: '#fff',
//     fontSize: 18,
//     fontWeight: '600',
//   },
//   loginContainer: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginTop: 24,
//     marginBottom: 20,
//   },
//   loginText: {
//     fontSize: 16,
//     color: '#666',
//   },
//   loginLinkContainer: {
//     overflow: 'hidden',
//   },
//   debugContainer: {
//     marginTop: 20,
//     padding: 15,
//     backgroundColor: '#f8f8f8',
//     borderRadius: 10,
//   },
//   debugTitle: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     marginBottom: 10,
//     color: '#666',
//   },
//   buttonWrapper: {
//     marginVertical: 5,
//     backgroundColor: '#21B6A8',
//     borderRadius: 8,
//     overflow: 'hidden',
//   },
// });

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@react-navigation/elements';

type UserType = 'caretaker' | 'senior' | null;

export function Signup({ navigation }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [userType, setUserType] = useState<UserType>(null);
  const [isLoading, setIsLoading] = useState(false);

  const validateInputs = () => {
    if (!firstName.trim() || !lastName.trim() || !username.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return false;
    }

    if (!userType) {
      Alert.alert('Error', 'Please select if you are a caretaker or senior');
      return false;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return false;
    }

    return true;
  };

  // Replace this with direct navigation
  const handleSeniorSignup = () => {
    if (!validateInputs()) return;
    navigation.navigate('Questionnaire');
  };

  const handleCaretakerSignup = () => {
    if (!validateInputs()) return;
    Alert.alert('Success', 'Account created successfully!', [
      {
        text: 'OK',
        onPress: () => navigation.navigate('Login')
      }
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.inner}>
            <View style={styles.logoContainer}>
              <Text style={styles.appName}>GoldenNest</Text>
            </View>
            
            <Text style={styles.headerText}>Create Account</Text>
            <Text style={styles.subtitle}>Please fill in your information</Text>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>First Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your first name"
                placeholderTextColor="#999"
                value={firstName}
                onChangeText={setFirstName}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Last Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your last name"
                placeholderTextColor="#999"
                value={lastName}
                onChangeText={setLastName}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Username</Text>
              <TextInput
                style={styles.input}
                placeholder="Choose a username"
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
                placeholder="Choose a password"
                placeholderTextColor="#999"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Confirm Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Confirm your password"
                placeholderTextColor="#999"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
            </View>

            <View style={styles.roleContainer}>
              <Text style={styles.inputLabel}>I am a:</Text>
              <View style={styles.roleButtonsContainer}>
                <TouchableOpacity
                  style={[
                    styles.roleButton,
                    userType === 'caretaker' && styles.roleButtonSelected
                  ]}
                  onPress={() => setUserType('caretaker')}
                >
                  <Text
                    style={[
                      styles.roleButtonText,
                      userType === 'caretaker' && styles.roleButtonTextSelected
                    ]}
                  >
                    Caretaker
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.roleButton,
                    userType === 'senior' && styles.roleButtonSelected
                  ]}
                  onPress={() => setUserType('senior')}
                >
                  <Text
                    style={[
                      styles.roleButtonText,
                      userType === 'senior' && styles.roleButtonTextSelected
                    ]}
                  >
                    Senior
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Use different buttons based on user type */}
            {userType === 'senior' ? (
                <View style={styles.buttonWrapper}>
                    <Button screen="Questionnaire">Create Account</Button>
                </View>
            ) : (
              <TouchableOpacity
                style={styles.signupButton}
                onPress={handleCaretakerSignup}
              >
                <Text style={styles.signupButtonText}>Create Account</Text>
              </TouchableOpacity>
            )}

            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Already have an account? </Text>
              <View style={styles.loginLinkContainer}>
                <Button screen="Login">Log In</Button>
              </View>
            </View>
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
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  appName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#21B6A8',
  },
  headerText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
    textAlign: 'center',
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
  roleContainer: {
    marginBottom: 24,
  },
  roleButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  roleButton: {
    flex: 1,
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#21B6A8',
    marginHorizontal: 5,
    alignItems: 'center',
  },
  roleButtonSelected: {
    backgroundColor: '#21B6A8',
  },
  roleButtonText: {
    fontSize: 16,
    color: '#21B6A8',
    fontWeight: '500',
  },
  roleButtonTextSelected: {
    color: '#fff',
  },
  signupButton: {
    backgroundColor: '#21B6A8',
    borderRadius: 10,
    padding: 18,
    alignItems: 'center',
    marginTop: 16,
  },
  signupButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 20,
  },
  loginText: {
    fontSize: 16,
    color: '#666',
  },
  loginLinkContainer: {
    overflow: 'hidden',
  }
});