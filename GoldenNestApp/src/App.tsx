// import { Assets as NavigationAssets } from '@react-navigation/elements';
// import { Asset } from 'expo-asset';
// import * as SplashScreen from 'expo-splash-screen';
// import * as React from 'react';
// import { Navigation } from './navigation';
// import { CalendarProvider } from './context/CalendarContext';

// Asset.loadAsync([
//   ...NavigationAssets,
//   require('./assets/newspaper.png'),
//   require('./assets/bell.png'),
// ]);

// SplashScreen.preventAutoHideAsync();

// export function App() {

//   return (
//     <CalendarProvider>
//       <Navigation
//         linking={{
//           enabled: 'auto',
//           prefixes: [
//             // Change the scheme to match your app's scheme defined in app.json
//             'helloworld://',
//           ],
//         }}
//         onReady={() => {
//           SplashScreen.hideAsync();
//         }}
//       />
//     </CalendarProvider>
//   );
// }


// Note from Emma: Updated to first check the user checkin before jumping to Navigation
import { useState, useEffect } from 'react'
import { supabase } from '../config/supabaseClient';
import { Navigation } from './navigation';
import { Session } from '@supabase/supabase-js';
import { CalendarProvider } from './context/CalendarContext';

export type RootStackParamList = {
  AuthScreen: undefined;
  Signup: undefined;
  Questionnaire: undefined;
  SeniorLanding: undefined;
  CaretakerLanding: undefined;
  Updates: undefined;
  Profile: { user: string };
  Settings: undefined;
  NotFound: undefined;
  AddEventDisplay: undefined;
  SeniorCalendar: {
    residentCalendarId: string;
    residentActivityIds: string[];
    todayDateString: string;
  };
  MasterCalendar: undefined;
  ChoosePatient: undefined;
};

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [userType, setUserType] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user?.id) {
        fetchUserType(session.user.id);  // Update user type when session changes
      } else {
        setUserType(null);  // Clear user type on logout
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  // Fetch user type from Supabase user_profiles table
  async function fetchUserType(userId: string) {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('user_type')
      .eq('id', userId)
      .single();
      
    if (error) console.error(error.message);
    if (data) setUserType(data.user_type);
  }

  return (
    <CalendarProvider>
      <Navigation session={session} userType={userType} />
    </CalendarProvider>
  );
}