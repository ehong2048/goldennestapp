import React, { useState, useEffect } from 'react'
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native'
import { supabase } from '../lib/supabase'
import { Button } from '@rneui/themed'

type Props = {
  onSignOut: () => void
}

export default function Welcome({ onSignOut }: Props) {
  const [loading, setLoading] = useState(false)
  const [userName, setUserName] = useState('')
  
  useEffect(() => {
    fetchUserProfile()
  }, [])
  
  async function fetchUserProfile() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        // Fetch user profile data
        const { data, error } = await supabase
          .from('profiles')
          .select('first_name, last_name')
          .eq('id', user.id)
          .single()
          
        if (error) {
          console.error('Error fetching user profile:', error.message)
        } else if (data) {
          setUserName(`${data.first_name} ${data.last_name}`)
        }
      }
    } catch (error) {
      console.error('Error:', error.message)
    }
  }

  async function handleSignOut() {
    setLoading(true)
    
    try {
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        console.error('Error signing out:', error.message)
      } else {
        onSignOut()
      }
    } catch (error) {
      console.error('Error:', error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.welcomeContainer}>
        <Text style={styles.welcomeText}>Welcome!</Text>
        {userName ? (
          <Text style={styles.nameText}>{userName}</Text>
        ) : (
          <Text style={styles.nameText}>User</Text>
        )}
      </View>
      
      <View style={styles.contentContainer}>
        <Text style={styles.contentText}>
          You have successfully authenticated with Supabase and Twilio.
        </Text>
      </View>
      
      <View style={styles.buttonContainer}>
        <Button
          title="Sign Out"
          onPress={handleSignOut}
          loading={loading}
          buttonStyle={styles.signOutButton}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  welcomeContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  welcomeText: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  nameText: {
    fontSize: 24,
    fontWeight: '500',
    color: '#2089dc',
  },
  contentContainer: {
    marginBottom: 40,
  },
  contentText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  buttonContainer: {
    width: '100%',
  },
  signOutButton: {
    backgroundColor: '#e74c3c',
  },
})