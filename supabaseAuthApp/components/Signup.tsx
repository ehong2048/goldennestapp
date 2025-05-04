import React, { useState } from 'react'
import { Alert, StyleSheet, View, Text, TouchableOpacity } from 'react-native'
import { supabase } from '../lib/supabase'
import { Button, Input } from '@rneui/themed'

type Props = {
  onLogin: () => void
  onSuccess: () => void
}

export default function Signup({ onLogin, onSuccess }: Props) {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [otp, setOtp] = useState('')
  const [showOtpInput, setShowOtpInput] = useState(false)

  async function signUpWithPhone() {
    if (firstName.trim() === '' || lastName.trim() === '' || phone.trim() === '' || password.trim() === '') {
      Alert.alert('Error', 'Please fill in all fields')
      return
    }

    setLoading(true)
    
    try {
      // Format phone number for international format if needed
      const formattedPhone = phone.startsWith('+') ? phone : `+${phone}`
      
      console.log('Attempting to sign up user with phone:', formattedPhone)
      
      const { data, error } = await supabase.auth.signUp({
        phone: formattedPhone,
        password: password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
          }
        }
      })

      if (error) {
        console.error('Signup error:', error.message)
        Alert.alert('Error', error.message)
      } else {
        console.log('Signup successful, user data:', data?.user?.id)
        
        // Try to create the profile immediately after signup succeeds
        // This helps in cases where OTP verification might be bypassed in development
        if (data?.user?.id) {
          try {
            const { error: profileError } = await supabase
              .from('profiles_test')
              .upsert({
                id: data.user.id,
                first_name: firstName,
                last_name: lastName,
                phone: formattedPhone,
                updated_at: new Date()
              })
              
            if (profileError) {
              console.error('Early profile creation error:', profileError.message)
            } else {
              console.log('Profile created successfully during signup')
            }
          } catch (profileErr) {
            console.error('Error creating profile during signup:', profileErr)
          }
        }
        
        setShowOtpInput(true)
        Alert.alert('Success', 'OTP has been sent to your phone number')
      }
    } catch (error) {
      console.error('Signup exception:', error)
      Alert.alert('Error', error.message)
    } finally {
      setLoading(false)
    }
  }

  async function verifyOtp() {
    if (otp.trim() === '') {
      Alert.alert('Error', 'Please enter the OTP')
      return
    }

    setLoading(true)
    
    try {
      const { error, data } = await supabase.auth.verifyOtp({
        phone: phone.startsWith('+') ? phone : `+${phone}`,
        token: otp,
        type: 'phone_change',
      })

      if (error) {
        console.error('OTP verification error:', error.message)
        Alert.alert('Error', error.message)
      } else if (data.session) {
        // OTP verification successful
        // Log user ID for debugging
        console.log('User authenticated with ID:', data.session.user.id)
        
        // Try to insert data into profiles_test table
        const { error: profileError } = await supabase
          .from('profiles_test')
          .upsert({
            id: data.session.user.id,
            first_name: firstName,
            last_name: lastName,
            phone: phone.startsWith('+') ? phone : `+${phone}`,
            updated_at: new Date()
          }, { 
            returning: 'minimal' // Don't return the record to save bandwidth
          })
        
        // Log detailed error if profile insertion fails
        if (profileError) {
          console.error('Profile insertion error:', profileError.message, profileError.details, profileError.hint)
          Alert.alert('Error', 'Failed to update profile information')
        } else {
          console.log('Profile successfully created after OTP verification')
          onSuccess()
        }
      }
    } catch (error) {
      console.error('OTP verification exception:', error)
      Alert.alert('Error', 'An error occurred during verification')
    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign Up</Text>

      {!showOtpInput ? (
        <>
          <View style={styles.verticallySpaced}>
            <Input
              label="First Name"
              leftIcon={{ type: 'font-awesome', name: 'user' }}
              onChangeText={(text) => setFirstName(text)}
              value={firstName}
              placeholder="John"
            />
          </View>
          
          <View style={styles.verticallySpaced}>
            <Input
              label="Last Name"
              leftIcon={{ type: 'font-awesome', name: 'user' }}
              onChangeText={(text) => setLastName(text)}
              value={lastName}
              placeholder="Doe"
            />
          </View>

          <View style={styles.verticallySpaced}>
            <Input
              label="Phone Number"
              leftIcon={{ type: 'font-awesome', name: 'phone' }}
              onChangeText={(text) => setPhone(text)}
              value={phone}
              placeholder="+1234567890"
              autoCapitalize={'none'}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.verticallySpaced}>
            <Input
              label="Password"
              leftIcon={{ type: 'font-awesome', name: 'lock' }}
              onChangeText={(text) => setPassword(text)}
              value={password}
              secureTextEntry={true}
              placeholder="Password"
              autoCapitalize={'none'}
            />
          </View>

          <View style={[styles.verticallySpaced, styles.mt20]}>
            <Button 
              title="Sign Up" 
              disabled={loading} 
              onPress={signUpWithPhone} 
              loading={loading}
            />
          </View>
        </>
      ) : (
        <>
          <View style={styles.verticallySpaced}>
            <Input
              label="OTP Code"
              leftIcon={{ type: 'font-awesome', name: 'key' }}
              onChangeText={(text) => setOtp(text)}
              value={otp}
              placeholder="Enter OTP code"
              keyboardType="number-pad"
            />
          </View>

          <View style={[styles.verticallySpaced, styles.mt20]}>
            <Button 
              title="Verify OTP" 
              disabled={loading} 
              onPress={verifyOtp} 
              loading={loading}
            />
          </View>
        </>
      )}

      <View style={styles.loginContainer}>
        <Text>Already have an account? </Text>
        <TouchableOpacity onPress={onLogin}>
          <Text style={styles.loginText}>Login</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginTop: 40,
    padding: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  verticallySpaced: {
    paddingTop: 4,
    paddingBottom: 4,
    alignSelf: 'stretch',
  },
  mt20: {
    marginTop: 20,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  loginText: {
    color: '#2089dc',
    fontWeight: 'bold',
  },
})