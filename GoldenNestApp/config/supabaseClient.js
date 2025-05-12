// import { createClient } from '@supabase/supabase-js';

// const supabaseUrl = 'https://eyedwftanowzuzbyxomz.supabase.co';
// const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV5ZWR3ZnRhbm93enV6Ynl4b216Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDUxOTc1MDYsImV4cCI6MjA2MDc3MzUwNn0.p1hbn_a1gylEyq-FGNWlCFsZT_ZsN3n_7euZ2elZe64';

// export const supabase = createClient(supabaseUrl, supabaseAnonKey);

import { AppState } from 'react-native'
// import 'react-native-url-polyfill/auto'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://eyedwftanowzuzbyxomz.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV5ZWR3ZnRhbm93enV6Ynl4b216Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDUxOTc1MDYsImV4cCI6MjA2MDc3MzUwNn0.p1hbn_a1gylEyq-FGNWlCFsZT_ZsN3n_7euZ2elZe64';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
})

// Tells Supabase Auth to continuously refresh the session automatically
// if the app is in the foreground. When this is added, you will continue
// to receive `onAuthStateChange` events with the `TOKEN_REFRESHED` or
// `SIGNED_OUT` event if the user's session is terminated. This should
// only be registered once.
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh()
  } else {
    supabase.auth.stopAutoRefresh()
  }
})





// NOTE FROM EMMA: the functions below are for phone authentication. 
// As of right now, we are waiting for our "From" phone number to be approved on Twilio, so it can't send OTP messages yet.
/**
 * Sends an OTP to the given phone number for authentication
 * @param {string} phone - The phone number including country code (e.g., +1234567890)
 */
export async function sendOTP(phone) {
    try {
      const { data, error } = await supabase.auth.signInWithOtp({ phone });
  
      if (error) throw error;
      console.log('OTP sent:', data);
    } catch (error) {
      console.error('Error sending OTP:', error.message);
    }
  }
  
  /**
   * Verifies the OTP and logs in the user
   * @param {string} phone - The phone number used for login
   * @param {string} otp - The OTP code received via SMS
   */
  export async function verifyOTP(phone, otp) {
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone,
        token: otp,
        type: 'sms',
      });
  
      if (error) throw error;
      console.log('Login successful:', data);
    } catch (error) {
      console.error('Error verifying OTP:', error.message);
    }
  }