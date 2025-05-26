import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = 'https://eyedwftanowzuzbyxomz.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV5ZWR3ZnRhbm93enV6Ynl4b216Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDUxOTc1MDYsImV4cCI6MjA2MDc3MzUwNn0.p1hbn_a1gylEyq-FGNWlCFsZT_ZsN3n_7euZ2elZe64';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
}); 