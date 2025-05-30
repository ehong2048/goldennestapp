// Note from Emma: Updated to first check the user checkin before jumping to Navigation
import { Navigation } from './navigation';
import { CalendarProvider } from './context/CalendarContext';
import { AuthProvider } from './context/AuthContext';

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
  return (
    <AuthProvider>
      <CalendarProvider>
        <Navigation />
      </CalendarProvider>
    </AuthProvider>
  );
}