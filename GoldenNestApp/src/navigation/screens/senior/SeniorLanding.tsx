// SeniorLanding.tsx
// The main landing page for senior residents
import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, SafeAreaView, Image,
  Platform, Linking, Alert
} from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import { supabase } from '../../../../config/supabaseClient';
import { useNavigation } from '@react-navigation/native';
import { styles } from './SeniorLanding.styles';
import { iconMap, defaultIcon } from './ActivityIcons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../App';
import { fetchResidentId, fetchResidentInfo, fetchResidentName } from '../../../utils/supabaseUtils';
import { simpleLLMCall } from '../../../utils/llmUtils';
import { useAuth } from '../../../context/AuthContext';
//import { TouchableOpacity } from 'react-native';

type SeniorLandingNavigationProp = StackNavigationProp<RootStackParamList, 'SeniorLanding'>;

export function SeniorLanding() {
  const { user } = useAuth();
  const userId = user?.id;

  const navigation = useNavigation<SeniorLandingNavigationProp>();
  const [residentId, setResidentId] = useState<string | null>(null);
  const [residentCalendarIds, setCalendarIds] = useState<string | undefined>(undefined);
  const [caretakerId, setCaretakerId] = useState<string | undefined>(undefined);
  const [signedUpActivityIds, setSignedUpActivityIds] = useState<string[]>([]);
  const [caretakerActivities, setCaretakerActivities] = useState<any[]>([]);
  const [firstName, setFirstName] = useState<string>("");
  const [todayAgenda, setTodayAgenda] = useState<any[]>([]);
  const [selectedActivity, setSelectedActivity] = useState<any | null>(null);
  const [activityIcons, setActivityIcons] = useState<{ [id: string]: any }>({});

  const today = new Date();
  const todayDateString = today.toISOString().split('T')[0];
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);

  useEffect(() => {
    if (userId) fetchResidentId(userId, setResidentId);
  }, [userId]);

  useEffect(() => {
    if (residentId) {
      fetchResidentInfo(residentId, setCalendarIds, setCaretakerId);
      fetchResidentName(residentId, setFirstName);
      fetchSignedUpActivityIds(residentId);
    }
  }, [residentId]);

  useEffect(() => {
    fetchTodayAgenda(todayDateString, residentCalendarIds, signedUpActivityIds, setTodayAgenda);
  }, [signedUpActivityIds, residentCalendarIds]);

  useEffect(() => {
    if (caretakerId) fetchCaretakerActivities(caretakerId, setCaretakerActivities);
  }, [caretakerId]);

  useEffect(() => {
      const fetchIcons = async () => {
      const iconPromises = caretakerActivities.map(async (activity) => {
      const icon = await getIconForEventName(activity.activity_name);
      return { id: activity.id, icon };
    });
    const results = await Promise.all(iconPromises);
    const iconsById = Object.fromEntries(results.map(({ id, icon }) => [id, icon]));
    setActivityIcons(iconsById);
  };
    if (caretakerActivities.length > 0) fetchIcons();
  }, [caretakerActivities]);


  // This function takes today's date, the resident's calendar id, resident's activity ids;
  //  and fetches the resident's daily agenda with events sorted by time
  async function fetchTodayAgenda(
    todayDateString: string,
    calendarId: string | undefined,
    activityIds: string[],
    setAgenda: (a: any[]) => void
  ) {
    if (!calendarId) return;

    const [medicationsRes, therapiesRes, visitsRes, activitiesRes] = await Promise.all([
      supabase.from('medicines').select('*').gte('time', start.toISOString()).lte('time', end.toISOString()).in('resident_calendar_id', calendarId),
      supabase.from('physical_therapies').select('*').gte('time', start.toISOString()).lte('time', end.toISOString()).in('resident_calendar_id', calendarId),
      supabase.from('family_visits').select('*').gte('time', start.toISOString()).lte('time', end.toISOString()).in('resident_calendar_id', calendarId),
      supabase.from('activities').select('*').gte('time', start.toISOString()).lte('time', end.toISOString()).in('id', activityIds),
    ]);

    if (medicationsRes.error || therapiesRes.error || visitsRes.error || activitiesRes.error) {
      console.error("Agenda fetch errors:", medicationsRes.error, therapiesRes.error, visitsRes.error, activitiesRes.error);
      return;
    }

    const allEvents = [
      ...(medicationsRes.data ?? []).map(med => ({
        name: med.medication_name, time: new Date(med.time), location: med.location || "Resident Room", emoji: "💊"
      })),
      ...(therapiesRes.data ?? []).map(th => ({
        name: th.therapy_type, time: new Date(th.time), location: th.location || "Therapy Room", emoji: "🧘"
      })),
      ...(visitsRes.data ?? []).map(v => ({
        name: `Visit: ${v.relationships}`, time: new Date(v.time), location: v.location || "Lobby", emoji: "👨‍👩‍👧"
      })),
      ...(activitiesRes.data ?? []).map(act => ({
        name: act.activity_name, time: new Date(act.time), location: act.location || "Common Area", emoji: "🎉"
      })),
    ];
    // Sort by time
    allEvents.sort((a, b) => a.time.getTime() - b.time.getTime());
    // Format time
    setAgenda(allEvents.map(event => ({
      ...event,
      time: event.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      rawTime: event.time,
    })));
  }

  // This function takes caretakerId, fetch the future activities of the caregiver (on or after today)
  async function fetchCaretakerActivities(caretakerId: string, setCaretakerActivities: (a: any[]) => void) {
    const res = await supabase
      .from('activities')
      .select('*')
      .gt('time', start.toISOString())
      .eq('caretaker_id', caretakerId);
    if (!res.error) {
      setCaretakerActivities(res.data);}
    else console.error("Error fetching caretaker activities:", res.error);
  }

  // This function takes residentId, fetch signed up activities
  async function fetchSignedUpActivityIds(residentId: string) {
    const { data, error } = await supabase
      .from('resident_activity_signups')
      .select('activity_id')
      .eq('resident_id', residentId);
    if (error) {
      console.error('Error fetching signed-up activity IDs:', error);
      return;
    }
    const ids = (data ?? []).map((row) => row.activity_id);
    setSignedUpActivityIds(ids);
  }

   // This function gets the icon image using LLM etc.
  async function getIconForEventName(eventName: string): Promise<any> {
    const systemPrompt = `From the activity name below, return exactly one lowercase keyword that best matches the theme.
    Choose from the following list for example: dance, yoga, art, game, music, exercise, cooking, craft, movie, book, social, meditation, garden, memory, stretch.
    Only return the keyword. Do not include any explanation, formatting, or punctuation.
    If the keyword is a noun, return it in its singular form.`;
    const raw = await simpleLLMCall(systemPrompt, eventName);
    // Clean and extract a single word from LLM output
    const cleaned = raw?.trim().toLowerCase().match(/^[a-z]+/)?.[0];
    // 1. Try using LLM keyword if valid
    if (cleaned && iconMap[cleaned]) {
      return iconMap[cleaned];
    }
    // 2. keyword match from activity name string if step 1 not match
    const lowered = eventName.toLowerCase();
    const matchedKey = Object.keys(iconMap).find((key) => lowered.includes(key));
    if (matchedKey) {
      return iconMap[matchedKey];
    }
    // 3. default icon if the above two steps not match
    return defaultIcon;
  }

  // Handle emergency call when Emergency button pressed
  const handleEmergencyPress = async () => {
  const phoneNumber = "18587902998";
  const url = `tel:${phoneNumber}`;

  if (Platform.OS === 'web') {
    const confirmed = window.confirm("Are you sure you want to make an emergency call?");
    if (confirmed) {
      window.open(url);
    }
  } else {
    Alert.alert(
      "Emergency Call",
      "Are you sure you want to call emergency services?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Call",
          style: "destructive",
          onPress: async () => {
            const supported = await Linking.canOpenURL(url);
            if (supported) {
              Linking.openURL(url);
            } else {
              Alert.alert("Error", "Phone call not supported on this device.");
            }},},]);}};

  // Handle activity sign-up and take care of conflicts
  const handleSignup = async () => {
    if (!selectedActivity || !residentId) return;

    const selectedTime = new Date(selectedActivity.time);
    // Check for time conflicts with existing events (within a 30-minute window)
    const conflict = todayAgenda.some(event => {

      if (!event.rawTime) return false;
      const eventTime = new Date(event.rawTime);
      return Math.abs(eventTime.getTime() - selectedTime.getTime()) < 30 * 60 * 1000;
    });
    if (conflict) {
      const message = "This activity overlaps with another event.";
      Platform.OS === 'web' ? alert(message) : Alert.alert("Conflict", message);
      return;
    }
    const { error } = await supabase
      .from('resident_activity_signups')
      .upsert(
        [{ resident_id: residentId, activity_id: selectedActivity.id }],
        { onConflict: 'resident_id,activity_id' }
      );

    if (error) {
      console.error("Signup error:", error);
      Platform.OS === 'web' ? alert("Signup failed.") : Alert.alert("Error", "Could not sign up.");
      return;
    }

    Platform.OS === 'web' ? alert("Success! Signed up!") : Alert.alert("Success", "Signed up!");
    setSelectedActivity(null);
    fetchSignedUpActivityIds(residentId);
  };

  return (
    <SafeAreaView style={styles.wrapper}>
      <ScrollView contentContainerStyle={styles.container1}>
        <Image source={require("./welcomeImage.png")} style={styles.welcomeImage} />
        <Text style={styles.welcomeText}>Welcome, {firstName}!</Text>
        <View style={styles.separator} />

        <Text style={styles.sectionTitle1}>Today's Agenda</Text>
        <Text style={styles.dateText}>
          {today.toLocaleDateString("en-US", { weekday: "long" })},{" "}
          {today.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
        </Text>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.headerCell}>Event</Text>
            <Text style={styles.headerCell}>Time</Text>
            <Text style={styles.headerCell}>Location</Text>
          </View>
          {todayAgenda.length > 0 ? (
            todayAgenda.map((event, i) => (
              <View key={i} style={styles.tableRow}>
                <Text style={styles.cell}>{`${event.emoji} ${event.name}`}</Text>
                <Text style={styles.cell}>{event.time}</Text>
                <Text style={styles.cell}>{event.location}</Text>
              </View>
            ))
          ) : (
            <View style={styles.noEventsRow}>
              <Text style={styles.noEventsText}>No events scheduled for today!</Text>
            </View>
          )}
        </View>

        <View style={{ alignItems: 'center', marginVertical: 12 }}>
          <TouchableOpacity
            style={styles.calendarUnderTableButton}
            onPress={() =>
              navigation.navigate("SeniorCalendar", {
                residentCalendarIds: residentCalendarIds ?? "",
                residentId,
                todayDateString,
              })
            }
          >
            <Text style={styles.calendarButtonText}>📅 Full Calendar</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle2}>You Might Be Interested In</Text>
        <View style={styles.buttonGrid}>
          {caretakerActivities.map((activity) => {
            return (
              <TouchableOpacity
              key={activity.id}
              style={styles.activityButton}
              onPress={() => setSelectedActivity(activity)}
              >
                <Image source={activityIcons[activity.id] ?? defaultIcon} style={styles.activityIcon} />
                <Text style={styles.activityButtonText}>{activity.activity_name}</Text>
              </TouchableOpacity>
            );
            })}
          </View>
      </ScrollView>

      {selectedActivity && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{selectedActivity.activity_name}</Text>
            <Text style={styles.modalText}>📝 {selectedActivity.description || "No description"}</Text>
            <Text style={styles.modalText}>🕒 {new Date(selectedActivity.time).toLocaleString()}</Text>
            <Text style={styles.modalText}>🏠 {selectedActivity.location || "Common Area"}</Text>

            <View style={styles.modalButtonRow}>
              <TouchableOpacity style={styles.modalButton} onPress={handleSignup}>
                <Text style={styles.modalButtonText}>Sign Up</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalCancelButton} onPress={() => setSelectedActivity(null)}>
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      <View style={styles.emergencyFloatingButton}>
        <TouchableOpacity style={styles.emergencyButton} onPress={handleEmergencyPress}>
          <Ionicons name="alert-circle" size={16} color="white" />
        </TouchableOpacity>
        <Text style={styles.emergencyLabel}>Emergency</Text>
      </View>
    </SafeAreaView>
  );
}
