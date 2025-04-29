// import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// import { HeaderButton, Text } from '@react-navigation/elements';
// import {
//   createStaticNavigation,
//   StaticParamList,
// } from '@react-navigation/native';
// import { createNativeStackNavigator } from '@react-navigation/native-stack';
// import { Image } from 'react-native';
// import bell from '../assets/bell.png';
// import newspaper from '../assets/newspaper.png';
// import { Home } from './screens/Home';
// import { Profile } from './screens/Profile';
// import { Settings } from './screens/Settings';
// import { Updates } from './screens/Updates';
// import { NotFound } from './screens/NotFound';
// import { AddEventDisplay } from './screens/caretaker/AddEventDisplay';
// import { SeniorLanding } from './screens/senior/SeniorLanding';
// import { CaretakerLanding } from './screens/caretaker/CaretakerLandingPage';
// import { Login } from './screens/Login';
// import { Signup } from './screens/Signup';
// import { Questionnaire } from './screens/Questionnaire';


// // // Custom header button for logout
// // const LogoutButton = ({ navigation }) => (
// //   <TouchableOpacity
// //     style={styles.logoutButton}
// //     onPress={() => navigation.navigate('Login')}
// //   >
// //     <Text style={styles.logoutButtonText}>Logout</Text>
// //   </TouchableOpacity>
// // );

// const HomeTabs = createBottomTabNavigator({
//   screens: {
//     // Auth screens
//     Login: {
//       screen: Login,
//       options: {
//         headerShown: false,
//       },
//     },
//     Signup: {
//       screen: Signup,
//       options: {
//         headerShown: false,
//       },
//     },
//     Questionnaire: {
//       screen: Questionnaire,
//       options: {
//         headerTitle: 'Senior Questionnaire',
//         headerBackTitle: 'Back',
//       },
//     },
//     Home: {
//       screen: Home,
//       options: {
//         title: 'Feed',
//         tabBarIcon: ({ color, size }) => (
//           <Image
//             source={newspaper}
//             tintColor={color}
//             style={{
//               width: size,
//               height: size,
//             }}
//           />
//         ),
//       },
//     },
//     Updates: {
//       screen: Updates,
//       options: {
//         tabBarIcon: ({ color, size }) => (
//           <Image
//             source={bell}
//             tintColor={color}
//             style={{
//               width: size,
//               height: size,
//             }}
//           />
//         ),
//       },
//     },
//   },
// });

// const RootStack = createNativeStackNavigator({
//   screens: {
//     HomeTabs: {
//       screen: HomeTabs,
//       options: {
//         title: 'Home',
//         headerShown: false,
//       },
//     },
//     Profile: {
//       screen: Profile,
//       linking: {
//         path: ':user(@[a-zA-Z0-9-_]+)',
//         parse: {
//           user: (value) => value.replace(/^@/, ''),
//         },
//         stringify: {
//           user: (value) => `@${value}`,
//         },
//       },
//     },
//     Settings: {
//       screen: Settings,
//       options: ({ navigation }) => ({
//         presentation: 'modal',
//         headerRight: () => (
//           <HeaderButton onPress={navigation.goBack}>
//             <Text>Close</Text>
//           </HeaderButton>
//         ),
//       }),
//     },
//     NotFound: {
//       screen: NotFound,
//       options: {
//         title: '404',
//       },
//       linking: {
//         path: '*',
//       },
//     },
//     AddEventDisplay: {
//       screen: AddEventDisplay,
//       options: {
//         title: 'Activity Hub Dashboard',
//       },
//     },
//     SeniorLanding: {
//       screen: SeniorLanding,
//       options: {
//         title: 'Senior Landing Page',
//       },
//     },
//     CaretakerLanding: {
//       screen: CaretakerLanding,
//       options: {
//         title: 'Caretaker Landing Page',
//       },
//     },
//   },
// });

// export const Navigation = createStaticNavigation(RootStack);

// type RootStackParamList = StaticParamList<typeof RootStack>;

// declare global {
//   namespace ReactNavigation {
//     interface RootParamList extends RootStackParamList {}
//   }
// }

import {
  createStaticNavigation,
  StaticParamList,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HeaderButton, Text } from '@react-navigation/elements';
import { Home } from './screens/Home';
import { Profile } from './screens/Profile';
import { Settings } from './screens/Settings';
import { Updates } from './screens/Updates';
import { NotFound } from './screens/NotFound';
import { AddEventDisplay } from './screens/caretaker/AddEventDisplay';
import { SeniorLanding } from './screens/senior/SeniorLanding';
import  SeniorCalendar  from './screens/senior/SeniorCalendar';
import { Login } from './screens/Login';
import { Signup } from './screens/Signup';
import { Questionnaire } from './screens/Questionnaire';
import { CaretakerLanding } from './screens/caretaker/CaretakerLandingPage';
import  MasterCalendar  from './screens/caretaker/MasterCalendar';
import  ChoosePatient  from './screens/caretaker/ChoosePatient';

// Create a single stack navigator with all screens
const RootStack = createNativeStackNavigator({
  screens: {
    // Auth screens
    Login: {
      screen: Login,
      options: {
        headerShown: false,
      },
    },
    Signup: {
      screen: Signup,
      options: {
        headerShown: false,
      },
    },
    Questionnaire: {
      screen: Questionnaire,
      options: {
        title: 'Senior Questionnaire',
      },
    },
    // Main screens
    Home: {
      screen: Home,
      options: {
        title: 'Home',
      },
    },
    Updates: {
      screen: Updates,
      options: {
        title: 'Updates',
      },
    },
    Profile: {
      screen: Profile,
      linking: {
        path: ':user(@[a-zA-Z0-9-_]+)',
        parse: {
          user: (value) => value.replace(/^@/, ''),
        },
        stringify: {
          user: (value) => `@${value}`,
        },
      },
    },
    Settings: {
      screen: Settings,
      options: ({ navigation }) => ({
        presentation: 'modal',
        headerRight: () => (
          <HeaderButton onPress={navigation.goBack}>
            <Text>Close</Text>
          </HeaderButton>
        ),
      }),
    },
    NotFound: {
      screen: NotFound,
      options: {
        title: 'Account Not Found',
      },
      linking: {
        path: '*',
      },
    },
    AddEventDisplay: {
      screen: AddEventDisplay,
      options: {
        title: 'Activity Hub Dashboard',
      },
    },
    SeniorLanding: {
      screen: SeniorLanding,
      options: {
        title: 'Senior Landing Page',
      },
    },
    SeniorCalendar: {
      screen: SeniorCalendar,
      options: {
        title: 'SeniorCalendar',
      },
    },
    CaretakerLanding: {
      screen: CaretakerLanding,
      options: {
        title: 'Caretaker Landing Page',
      },
    },
    MasterCalendar: {
      screen: MasterCalendar,
      options: {
        title: 'MasterCalendar',
      },
    },
    ChoosePatient: {
      screen: ChoosePatient,
      options: {
        title: 'ChoosePatient',
      },
    },
  },
});

// Export the navigation
export const Navigation = createStaticNavigation(RootStack);

type RootStackParamList = StaticParamList<typeof RootStack>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
