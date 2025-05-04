import 'react-native-url-polyfill/auto'
import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import { View, StyleSheet, SafeAreaView } from 'react-native'
import { Session } from '@supabase/supabase-js'
import Login from './components/Login'
import Signup from './components/Signup'
import Welcome from './components/Welcome'

// Define screens for navigation
type Screen = 'LOGIN' | 'SIGNUP' | 'WELCOME'

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [currentScreen, setCurrentScreen] = useState<Screen>('LOGIN')

  useEffect(() => {
    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session) {
        setCurrentScreen('WELCOME')
      }
    })

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session) {
        setCurrentScreen('WELCOME')
      } else {
        setCurrentScreen('LOGIN')
      }
    })

    // Cleanup subscription
    return () => {
      subscription.unsubscribe()
    }
  }, [])

  // Navigation handlers
  const navigateToSignup = () => setCurrentScreen('SIGNUP')
  const navigateToLogin = () => setCurrentScreen('LOGIN')
  const navigateToWelcome = () => setCurrentScreen('WELCOME')
  const handleSignOut = () => setCurrentScreen('LOGIN')

  // Render current screen
  const renderScreen = () => {
    switch (currentScreen) {
      case 'LOGIN':
        return <Login onSignUp={navigateToSignup} onSuccess={navigateToWelcome} />
      case 'SIGNUP':
        return <Signup onLogin={navigateToLogin} onSuccess={navigateToWelcome} />
      case 'WELCOME':
        return <Welcome onSignOut={handleSignOut} />
      default:
        return <Login onSignUp={navigateToSignup} onSuccess={navigateToWelcome} />
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.contentContainer}>
        {renderScreen()}
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  contentContainer: {
    flex: 1,
  },
})