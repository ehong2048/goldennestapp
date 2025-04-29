import React, { useState, useEffect } from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Image, Platform} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from '../../../../config/supabaseClient';
import Checkbox from 'expo-checkbox';
import { useNavigation } from '@react-navigation/native';

// TEMPORARY: id for David Miller, hard-copied for now until login is linked to backend as well
// refer to Supabase residents table to find his details
const resident_id = "b4bce180-e290-432d-9c5b-27f00cd0e75a"

// TEMPORARY: hard-copied suggestions until AI feature is built
const suggestedActivities = ["📚 Library", "🌸 Garden Walk", "🧩 Puzzle Room"];

const fancyFont = Platform.select({
  ios: "Snell Roundhand",
  android: "cursive",
});

// This function takes the given resident_id, and fetches the corresponding resident_calendar_id and activity_ids
// Note: each resident has 1 associated calendar_id and multiple activity_ids (depending on the events they signed up for)
async function fetchResidentInfo(
  resident_id: string,
  setCalendarId: (id: string) => void,
  setActivityIds: (ids: string[]) => void
) {
  // Fetch the resident's calendar ID (only one per resident)
  const residentCalendarRes = await supabase
    .from('resident_calendars')
    .select('id')
    .eq('resident_id', resident_id)
    .single(); // We expect only one result

  // Fetch the resident's activity IDs (multiple per resident)
  const activityIdsRes = await supabase
    .from('resident_activity_signups')
    .select('activity_id')
    .eq('resident_id', resident_id);

  // If a calendar ID exists, set it
  if (residentCalendarRes.data) {
    setCalendarId(residentCalendarRes.data.id); // Set single calendar ID
  } else {
    console.error("No calendar found for resident:", resident_id);
  }

  const activityIds = activityIdsRes.data ? activityIdsRes.data.map((activity) => activity.activity_id) : [];
  setActivityIds(activityIds); // Set multiple or empty activity IDs for all the activities they are signed up for
}

// This function takes the given resident_id, and fetches the resident's first name
export async function fetchResidentName(
  resident_id: string,
  setFirstName: (name: string) => void
) {
  const { data, error } = await supabase
    .from('residents')
    .select('full_name')
    .eq('resident_id', resident_id)
    .single();

  if (error) {
    console.error("Error fetching resident's name:", error);
  } else if (data?.full_name) {
    const [first] = data.full_name.trim().split(" ");
    setFirstName(first);
  }
}

// This function takes today's date, the resident's calendar id, resident's activity ids;
//  and fetches the resident's daily agenda with events sorted by time
export async function fetchTodayAgenda(
  todayDateString: string,
  residentCalendarId: string | undefined,
  residentActivityIds: string[],
  setTodayAgenda: (events: any[]) => void
) {
  if (!residentCalendarId) {
    return; // Prevent the query from running
  }

  const todayStart = `${todayDateString}T00:00:00`;
  const todayEnd = `${todayDateString}T23:59:59`;

  const [medicationsRes, therapiesRes, visitsRes, activitiesRes] = await Promise.all([
    supabase
      .from('medicines')
      .select('*')
      .gte('time', todayStart)
      .lte('time', todayEnd)
      .eq('resident_calendar_id', residentCalendarId), // filter by resident calendar id

    supabase
      .from('physical_therapies')
      .select('*')
      .gte('time', todayStart)
      .lte('time', todayEnd)
      .eq('resident_calendar_id', residentCalendarId),

    supabase
      .from('family_visits')
      .select('*')
      .gte('time', todayStart)
      .lte('time', todayEnd)
      .eq('resident_calendar_id', residentCalendarId),

    supabase
      .from('activities')
      .select('*')
      .gte('time', todayStart)
      .lte('time', todayEnd)
      .in('id', residentActivityIds),  // filter by all activity ids
  ]);

  if (medicationsRes.error || therapiesRes.error || visitsRes.error || activitiesRes.error) {
    console.error("Error fetching today's data:", medicationsRes.error, therapiesRes.error, visitsRes.error, activitiesRes.error);
  } else {
    const allEvents = [
      ...(medicationsRes.data ?? []).map((med) => ({
        name: med.medication_name,
        time: new Date(med.time),
        location: med.location || "Resident Room",
        emoji: "💊",
      })),
      ...(therapiesRes.data ?? []).map((therapy) => ({
        name: therapy.therapy_type,
        time: new Date(therapy.time),
        location: therapy.location || "Therapy Room",
        emoji: "🧘",
      })),
      ...(visitsRes.data ?? []).map((visit) => ({
        name: `Visit: ${visit.relationships}`,
        time: new Date(visit.time),
        location: visit.location || "Lobby",
        emoji: "👨‍👩‍👧",
      })),
      ...(activitiesRes.data ?? []).map((activity) => ({
        name: activity.activity_name,
        time: new Date(activity.time),
        location: activity.location || "Common Area",
        emoji: "🎉",
      })),
    ];

    // Sort by time
    allEvents.sort((a, b) => a.time.getTime() - b.time.getTime());

    // Format time
    const formattedEvents = allEvents.map((event) => ({
      ...event,
      time: event.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }));

    setTodayAgenda(formattedEvents);
  }
}




// ----------------------------------------------------------------------------------------

export function SeniorLanding() {
  // gets today's date, which we need for determining the agenda for today
  // const today = new Date();
  const navigation = useNavigation();

  // TEMPORARY: Hardcoded today's date for now
  const today = new Date('2025-04-28T09:00:00');
  const todayDateString = today.toISOString().split('T')[0]; // "2025-04-28"

  const [residentCalendarId, setCalendarId] = useState<string | undefined>(undefined);
  const [ActivityIds, setActivityIds] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      await fetchResidentInfo(resident_id, setCalendarId, setActivityIds);
    };

    fetchData();
  }, [resident_id]);

  const [firstName, setFirstName] = useState<string>("");

  useEffect(() => {
    fetchResidentName(resident_id, setFirstName);
  }, []);


  // Local state to hold today's full agenda
  const [todayAgenda, setTodayAgenda] = useState<any[]>([]);

  useEffect(() => {
    fetchTodayAgenda(todayDateString, residentCalendarId, ActivityIds, setTodayAgenda);
  }, [todayDateString, residentCalendarId, ActivityIds]);




  return (
    <SafeAreaView style={styles.wrapper}>
      <ScrollView contentContainerStyle={styles.container}>
        <Image source={require("./welcomeImage.png")} style={styles.welcomeImage} />
        <Text style={styles.welcomeText}>Welcome, {firstName}!</Text>
        <View style={styles.separator} />
        <Text style={styles.sectionTitle1}>Today's Agenda</Text>
        <Text style={styles.dateText}>
          {today.toLocaleDateString("en-US", { weekday: "long" })}{", "}
          {today.toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </Text>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.headerCell}>Event</Text>
            <Text style={styles.headerCell}>Time</Text>
            <Text style={styles.headerCell}>Location</Text>
          </View>
          {todayAgenda.length > 0 ? (
            todayAgenda.map((event, index) => (
              <View key={index} style={styles.tableRow}>
                <Text style={styles.cell}>{`${event.emoji} ${event.name}`}</Text>
                <Text style={styles.cell}>{event.time}</Text>
                <Text style={styles.cell}>{event.location}</Text>
              </View>
            ))
          ) : (
            // Displays if resident has no events today
            <View style={styles.noEventsRow}>
              <Text style={styles.noEventsText}>No events scheduled for today!</Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={styles.calendarUnderTableButton}
          onPress={() => navigation.navigate('SeniorCalendar', {
            residentCalendarId,
            residentActivityIds: ActivityIds,
            todayDateString,
          })}
          >
          <Text style={styles.calendarButtonText}>📅  View Full Calendar</Text>
        </TouchableOpacity>

        <View style={styles.separator} />
        <Text style={styles.sectionTitle2}>You Might Be Interested In</Text>
        <View style={styles.suggestionsRow}>
          {suggestedActivities.map((activity, index) => (
            <Text key={index} style={styles.suggestionItem}>{activity}</Text>
          ))}
        </View>

      </ScrollView>
      <TouchableOpacity style={styles.emergencyButton}>
      <Ionicons name="alert-circle" size={16} color="white" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const shadowStyle = {
  textShadowColor: "#aaa",
  textShadowOffset: { width: 1, height: 1 },
  textShadowRadius: 2,
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    padding: 20,
    paddingBottom: 100,
    alignItems: "center",
  },
  welcomeImage: {
    width: "100%",
    height: 180,
    borderRadius: 12,
    marginBottom: 15,
  },
  welcomeText: {
    fontSize: 28,
    //fontFamily: fancyFont,
    textAlign: "center",
    marginBottom: 10,
    fontWeight: "bold",
    ...shadowStyle,
  },
  separator: {
    height: 1,
    backgroundColor: "#ccc",
    marginVertical: 10,
    alignSelf: "stretch",
  },
  sectionTitle1: {
    fontSize: 22,
    //fontFamily: fancyFont,
    marginVertical: 10,
    alignSelf: "center",
    fontWeight: "bold",
    color: "#333",
    ...shadowStyle,
  },
  sectionTitle2: {
  fontSize: 16,
  //fontFamily: fancyFont,
  fontWeight: "bold",
  alignSelf: "center",
  marginTop: 40,
  marginBottom: 20,
  color: "#333",
  ...shadowStyle,
  },
  dateText: {
    fontSize: 12,
    //fontFamily: fancyFont,
    marginBottom: 20,
    color: "#333",
  },

  emergencyButton: {
  position: "absolute",
  bottom: 30,
  left: 20,
  backgroundColor: "red",
  borderRadius: 6,          // square-ish with a soft curve
  width: 30,
  height: 30,
  justifyContent: "center",
  alignItems: "center",
  zIndex: 10,
  },
  table: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    overflow: "hidden",
    width: "100%",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f2f2f2",
  },
  tableRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  headerCell: {
    flex: 1,
    padding: 10,
    textAlign: "center",
    //fontFamily: fancyFont,
    fontWeight: "bold",
    ...shadowStyle,
  },
  cell: {
    flex: 1,
    padding: 10,
    textAlign: "center",
    //fontFamily: fancyFont,
  },

  calendarUnderTableButton: {
    marginTop: 30,
    marginBottom: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#21B6A8',
    borderRadius: 20,
    alignItems: 'center',
    alignSelf: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  calendarButtonText: {
    fontSize: 15,
    color: 'white',
    fontWeight: 'bold',
    letterSpacing: 1,
  },


  suggestionsRow: {
    flexDirection: "row",
    justifyContent: "flex-start",
    flexWrap: "wrap",
    gap: 10,
  },
  suggestionItem: {
    fontSize: 14,
    marginRight: 12,
    //fontFamily: fancyFont,
  },
  noEventsRow: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  noEventsText: {
    fontSize: 16,
    color: '#888',
  },
});
