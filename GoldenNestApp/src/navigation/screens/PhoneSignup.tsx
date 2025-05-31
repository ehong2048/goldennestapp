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
import { useAuth } from '../../context/AuthContext';

type PhoneSignupNavigationProp = StackNavigationProp<RootStackParamList, 'PhoneSignup'>;

type UserType = 'caretaker' | 'senior' | null;

export function PhoneSignup() {
  const navigation = useNavigation<PhoneSignupNavigationProp>();

  // Note: since user is going through signup flow, they are not on the user_profiles table yet
  // Thus, they don't have a userType, so they need to select a userType button

  const { user } = useAuth();
  const userId = user?.id;
  const userPhone = user?.phone;

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [userType, setUserType] = useState<UserType>(null);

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

    if (userType == 'senior') {
      // Insert resident data into the 'residents' table
      console.log("Starting to insert into residents table...")
      const { data: insertedResident, error: residentError } = await supabase
      .from('residents')
      .insert({
        full_name: firstName + ' ' + lastName,
        user_profiles_id: userId
      })
      .select('resident_id')
      .single();

      if (residentError) {
        Alert.alert('Resident Creation Failed', residentError.message);
      }

      // Insert into resident_calendars table so the resident has an associated calendar
      const { error: calendarError } = await supabase
      .from('resident_calendars')
      .insert({
          resident_id: insertedResident?.resident_id
      });

      if (calendarError) {
          Alert.alert('Calendar Creation Failed', calendarError.message);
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
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.inner}>
            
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
                    onPress={() => navigation.navigate('PhoneAuthScreen')}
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