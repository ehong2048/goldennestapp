import React, { useState, useEffect } from 'react';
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
import { Button } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../App';
import { supabase } from '../../../config/supabaseClient'
import { fetchSessionUserId, fetchSessionUserPhone } from '../../utils/supabaseUtils';

type SignupNavigationProp = StackNavigationProp<RootStackParamList, 'Signup'>;

type UserType = 'caretaker' | 'senior' | null;

export function Signup() {
  const navigation = useNavigation<SignupNavigationProp>();
  const [userId, setUserId] = useState<string | null>(null);
  const [userPhone, setUserPhone] = useState<string | null>(null);
  
  useEffect(() => {
    fetchSessionUserId(setUserId);
    fetchSessionUserPhone(setUserPhone);
  }, []);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [userType, setUserType] = useState<UserType>(null);
  const [loading, setLoading] = useState(false)

  const validateInputs = () => {
    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return false;
    }
    if (!userType) {
      Alert.alert('Error', 'Please select if you are a caretaker or senior');
      return false;
    }
    return true;
  };

  async function createUserProfile() {
    if (!validateInputs()) return;

    setLoading(true)

    // Store additional user info in the 'user_profiles' table on Supabase
    const { error: profileError } = await supabase
      .from('user_profiles')
      .insert({
        id: userId,
        first_name: firstName,
        last_name: lastName,
        user_type: userType,
        phone: userPhone
      });

    if (profileError) {
      Alert.alert('Profile Creation Failed', profileError.message);
    }

    // TODO: Also need to insert a calendar assignment and possibly a caretaker for each resident
    if (userType == 'senior') {
      // Insert resident data into the 'residents' table
      const { error: residentError } = await supabase
      .from('residents')
      .insert({
        full_name: firstName + ' ' + lastName,
        user_profiles_id: userId
      });
      if (residentError) {
        Alert.alert('Resident Creation Failed', residentError.message);
      }
      navigation.navigate('Questionnaire');

    } else if (userType == 'caretaker') {
      // Insert caretaker data into the 'caretakers' table
      const { error: caretakerError } = await supabase
      .from('caretakers')
      .insert({
        full_name: firstName + ' ' + lastName,
        user_profiles_id: userId
      });
      if (caretakerError) {
        Alert.alert('Caretaker Creation Failed', caretakerError.message);
      }
      navigation.navigate('CaretakerLanding');
    }
    setLoading(false);
  }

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

            <TouchableOpacity
                style={styles.signupButton}
                onPress={createUserProfile}
              >
              <Text style={styles.signupButtonText}>Create Account</Text>
            </TouchableOpacity>

            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Already have an account? </Text>
              <View style={styles.loginLinkContainer}>
                <Button title="Log In"
                    onPress={() => navigation.navigate('AuthScreen')}
                  />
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
  },
});