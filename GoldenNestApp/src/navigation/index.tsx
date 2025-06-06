import { HeaderButton, Text } from '@react-navigation/elements';
import { Profile } from './screens/Profile';
import { Settings } from './screens/Settings';
import { Updates } from './screens/Updates';
import { NotFound } from './screens/NotFound';
import { AddEventDisplay } from './screens/caretaker/AddEventDisplay';
import { SeniorLanding } from './screens/senior/SeniorLanding';
import  SeniorCalendar  from './screens/senior/SeniorCalendar';
// import { Login } from './screens/Login';
import { PhoneSignup } from './screens/PhoneSignup';
import { EmailSignup } from './screens/EmailSignup';
import { Questionnaire } from './screens/Questionnaire';
import { CaretakerLanding } from './screens/caretaker/CaretakerLandingPage';
import  MasterCalendar  from './screens/caretaker/MasterCalendar';
import  ChoosePatient  from './screens/caretaker/ChoosePatient';

import React, { useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import PhoneAuthScreen from './screens/PhoneAuthScreen';
import EmailAuthScreen from './screens/EmailAuthScreen';
// import { Home } from './screens/Home';
import { Session } from '@supabase/supabase-js';
import { RootStackParamList } from '../App';
import { useAuth } from '../context/AuthContext';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Note from Emma: Updated navigator to be session-based, since now it depends on user login
const Stack = createNativeStackNavigator<RootStackParamList>();


export function Navigation() {
  const { session, user, userType } = useAuth();

  // if already in session, navigate to corresponding landing page. Otherwise, navigate to authentications screen to login.
  const initialRoute = session
    ? userType === 'caretaker'
      ? 'CaretakerLanding'
      : 'SeniorLanding'
    : 'PhoneAuthScreen';

    return (
      <NavigationContainer>
        <Stack.Navigator initialRouteName={initialRoute}>

        {/* Authentication Screens */}
        <Stack.Screen 
          name="PhoneAuthScreen" 
          component={PhoneAuthScreen} 
          options={{ headerShown: false }} 
        />
        <Stack.Screen 
          name="EmailAuthScreen" 
          component={EmailAuthScreen} 
          options={{ headerShown: false }} 
        />
        <Stack.Screen 
          name="PhoneSignup" 
          component={PhoneSignup} 
          options={{ headerShown: false }} 
        />
        <Stack.Screen 
          name="EmailSignup" 
          component={EmailSignup} 
          options={{ headerShown: false }} 
        />
        <Stack.Screen 
          name="Questionnaire" 
          component={Questionnaire} 
          options={{ title: 'Get to Know You' }} 
        />

        {/* Landing Pages */}
        <Stack.Screen 
          name="SeniorLanding" 
          component={SeniorLanding} 
          options={({ navigation }) => ({
            title: 'Resident Home',
            gestureEnabled: false,
            headerLeft: () => (
              <TouchableOpacity
                onPress={() => {
                  navigation.reset({
                    index: 0,
                    routes: [{ name: 'PhoneAuthScreen' }],
                  });
                }}
                style={{ marginLeft: 16,flexDirection: 'row', alignItems: 'center'  }}
              >
                <Ionicons name="arrow-back" size={24} color="#007AFF" />
                <Text style={{ color: '#007AFF', marginLeft: 4, fontSize: 17 }}>Back</Text>
              </TouchableOpacity>
            ),
          })}
        />
        <Stack.Screen 
          name="CaretakerLanding" 
          component={CaretakerLanding} 
          options={({ navigation }) => ({
            title: 'Caretaker Home',
            gestureEnabled: false,
            headerLeft: () => (
              <TouchableOpacity
                onPress={() => {
                  navigation.reset({
                    index: 0,
                    routes: [{ name: 'PhoneAuthScreen' }],
                  });
                }}
                style={{ marginLeft: 16,flexDirection: 'row', alignItems: 'center'  }}
              >
                <Ionicons name="arrow-back" size={24} color="#007AFF" />
                <Text style={{ color: '#007AFF', marginLeft: 4, fontSize: 17 }}>Back</Text>
              </TouchableOpacity>
            ),
          })}
        />

        {/* Main Screens */}
        <Stack.Screen 
          name="Updates" 
          component={Updates} 
          options={{ title: 'Updates' }} 
        />
        <Stack.Screen 
          name="Profile" 
          component={Profile} 
          options={{ title: 'Profile' }} 
        />
        <Stack.Screen 
          name="Settings" 
          component={Settings} 
          options={{ title: 'Settings' }} 
        />
        <Stack.Screen 
          name="NotFound" 
          component={NotFound} 
          options={{ title: 'Account Not Found' }} 
        />
        <Stack.Screen 
          name="AddEventDisplay" 
          component={AddEventDisplay} 
          options={{ title: 'Activity Hub Dashboard' }} 
        />
        <Stack.Screen 
          name="SeniorCalendar" 
          component={SeniorCalendar} 
          options={{ title: 'Senior Calendar' }} 
        />
        <Stack.Screen 
          name="MasterCalendar" 
          component={MasterCalendar} 
          options={{ title: 'Master Calendar' }} 
        />
        <Stack.Screen 
          name="ChoosePatient" 
          component={ChoosePatient} 
          options={{ title: 'Choose Patient' }} 
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}