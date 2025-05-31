import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../../config/supabaseClient';
import { Session, User } from '@supabase/supabase-js';

// Define context data
type AuthContextType = {
  session: Session | null;      // current Supabase session
  user: User | null;            // current authenticated user
  userType: string | null;      // "caretaker" or "senior" from user_profiles table
  isLoading: boolean;           // Whether the auth state is still loading
};

// Create the context with default placeholder values
const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  userType: null,
  isLoading: true,
});

// Provider component to wrap the app and supply auth state
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [userType, setUserType] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Fetch the current session when the app loads
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      setUser(session?.user ?? null);

      // If there's a logged-in user, fetch their user type (role)
      if (session?.user?.id) {
        await fetchUserType(session.user.id);
      }

      setIsLoading(false);
    };

    getSession();

    // Set up a listener for auth changes (e.g., login, logout)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user?.id) {
        fetchUserType(session.user.id);
      } else {
        setUserType(null); // Clear role on logout
      }
    });

    // Clean up the subscription when the component unmounts
    return () => subscription.unsubscribe();
  }, []);

  // Fetch the user_type (e.g., caretaker/senior) from user_profiles table
  // userType is null if a row has not been created in user_profiles yet (i.e. they have not signed up)
  const fetchUserType = async (userId: string) => {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('user_type')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
        console.error('Error fetching user type:', error.message);
    } else {
        setUserType(data?.user_type ?? null); // handle missing field
    }
  };

  return (
    // Provide the session, user, userType, and loading state to children
    <AuthContext.Provider value={{ session, user, userType, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use the auth context in other components
export const useAuth = () => useContext(AuthContext);