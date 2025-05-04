import React, { useState } from 'react'
import { Alert, StyleSheet, View, Text, TouchableOpacity } from 'react-native'
import { supabase } from '../lib/supabase'
import { Button, Input } from '@rneui/themed'

type Props = {
  onSignUp: () => void
  onSuccess: () => void
}

export default function Login({ onSignUp, onSuccess }: Props) {
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [showOtpInput, setShowOtpInput] = useState(false)

  async function sendOtp() {
    if (phone.trim() === '') {
      Alert.alert('Error', 'Please enter your phone number')
      return
    }

    setLoading(true)
    
    try {
      // Format phone number for international format if needed
      const formattedPhone = phone.startsWith('+') ? phone : `+${phone}`
      
      const { error } = await supabase.auth.signInWithOtp({
        phone: formattedPhone,
      })

      if (error) {
        Alert.alert('Error', error.message)
      } else {
        setShowOtpInput(true)
        Alert.alert('Success', 'OTP has been sent to your phone number')
      }
    } catch (error) {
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
        type: 'sms',
      })

      if (error) {
        Alert.alert('Error', error.message)
      } else if (data.session) {
        // OTP verification successful
        onSuccess()
      }
    } catch (error) {
      Alert.alert('Error', error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>
      <View style={[styles.verticallySpaced, styles.mt20]}>
        <Input
          label="Phone Number"
          leftIcon={{ type: 'font-awesome', name: 'phone' }}
          onChangeText={(text) => setPhone(text)}
          value={phone}
          placeholder="+1234567890"
          autoCapitalize={'none'}
          keyboardType="phone-pad"
          disabled={showOtpInput}
        />
      </View>

      {!showOtpInput ? (
        <View style={[styles.verticallySpaced, styles.mt20]}>
          <Button 
            title="Send OTP" 
            disabled={loading} 
            onPress={sendOtp} 
            loading={loading}
          />
        </View>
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

      <View style={styles.signupContainer}>
        <Text>Don't have an account? </Text>
        <TouchableOpacity onPress={onSignUp}>
          <Text style={styles.signupText}>Sign Up</Text>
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
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  signupText: {
    color: '#2089dc',
    fontWeight: 'bold',
  },
})