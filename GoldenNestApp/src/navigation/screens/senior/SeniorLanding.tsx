import React, { useState, useEffect } from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Image} from "react-native";
import { Platform, Linking, Alert } from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import { supabase } from '../../../../config/supabaseClient';
import Checkbox from 'expo-checkbox';
import { useNavigation } from '@react-navigation/native';
import { styles } from './SeniorLanding.styles';

// TEMPORARY: id for David Miller, hard-copied for now until login is linked to backend as well
// refer to Supabase residents table to find his details
const resident_id = "b4bce180-e290-432d-9c5b-27f00cd0e75a"
// Hardcoded for now, will change later
const caretaker_id = "8d31e080-6afc-4512-8c26-b640fc0e7d3c"

// TEMPORARY: hard-copied suggestions until AI feature is built
const suggestedActivities = ["📚 Library", "🌸 Garden Walk", "🧩 Puzzle Room"];

// This function takes the given resident_id, and fetches the corresponding resident_calendar_id and activity_ids
// Note: each resident has 1 associated calendar_id and multiple activity_ids (depending on the events they signed up for)
async function fetchResidentInfo(
  resident_id: string,
  setCalendarId: (id: string) => void,
  setCaretakerId: (id: string) => void,
  setActivityIds: (ids: string[]) => void,
) {
  // Fetch the resident's calendar ID (only one per resident)
  const residentCalendarRes = await supabase
    .from('resident_calendars')
    .select('id')
    .eq('resident_id', resident_id)
    .single(); // We expect only one result

  // Fetch the resident's caretaker ID (only one per resident)
  const residentCaretakerRes = await supabase
    .from('resident_caretaker_assignments')
    .select('caretaker_id')
    .eq('resident_id', resident_id)
    .single(); // One resident has one caretaker
  //const caretaker_id = residentCaretakerRes.data?.caretaker_id;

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

  // Set caretaker id
  if (residentCaretakerRes.data) {
    setCaretakerId(residentCaretakerRes.data.caretaker_id); // Set single caretaker ID
  } else {
    console.error("No caretaker found for resident:", resident_id);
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

//Fectch Caretake assigned activities
async function fetchCaretakerActivities(setCaretakerActivities: (a: any[]) => void) {
  const res = await supabase
    .from('activities')
    .select('*')
    .eq('caretaker_id', caretaker_id);

  if (!res.error) setCaretakerActivities(res.data);
  else {
    console.error("Error fetching caretaker activities:", res.error);
    setCaretakerActivities([]);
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
  const [residentCaretakerId, setCaretakerId] = useState<string | undefined>(undefined);
  const [ActivityIds, setActivityIds] = useState<string[]>([]);
  const [caretakerActivities, setCaretakerActivities] = useState<any[]>([]);
  const [selectedFutureActivities, setSelectedFutureActivities] = useState<{ [key: string]: boolean }>({});

  //To handle checkbox selections of activities (activity: true=>selected; false=>unselected)
  const toggleActivitySelection = (id) => {
    setSelectedFutureActivities((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  //Check selected activities, Update database (will thoroughly test later)
  const handleAddSelectedActivities = async () => {
    const selectedIds = Object.keys(selectedFutureActivities).filter((id) => selectedFutureActivities[id]);
    if (!resident_id || selectedIds.length === 0) {
      if (Platform.OS === 'web'){
        alert("No activities selected");
        return;} else {
          Alert.alert("No activities selected")
        }
      }
    // Insert or update the records to database:
    // If (resident_id, activity_id) already exists, do nothing; if not, insert it.
    const { error } = await supabase
      .from('resident_activity_signups')
      .upsert(
          selectedIds.map((id) => ({
            resident_id: resident_id,
            activity_id: id,
        })),
        { onConflict: ['resident_id', 'activity_id'] } //Avoid inserting duplicates
      );

    //To check for conflicts in day/time (Will add later)

    // Alert messages for error or confirmation
    if (error) {
        if (Platform.OS === 'web'){
          alert("Insert failed")
          //alert(error.message);
        } else {
          Alert.alert("Insert failed")
        }
      } else {
        if (Platform.OS === 'web'){
          alert("Great choices! The selected activities have been added to your calendar.");
        } else {
          Alert.alert("Great choices! The selected activities have been added to your calendar.");
        }
      }
    };

  useEffect(() => {
    const fetchData = async () => {
      await fetchResidentInfo(resident_id, setCalendarId, setCaretakerId, setActivityIds);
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

  useEffect(() => {
    fetchCaretakerActivities(setCaretakerActivities);
  }, []);

  return (
    <SafeAreaView style={styles.wrapper}>
      <ScrollView contentContainerStyle={styles.container1}>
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

        <View style={styles.buttonRow}>
          
          <View style={styles.centeredCalendarWrapper}>
            <TouchableOpacity
              style={styles.calendarUnderTableButton}
              onPress={() => navigation.navigate('SeniorCalendar', {
                residentCalendarId,
                residentActivityIds: ActivityIds,
                todayDateString,
              })}
            >
              <Text style={styles.calendarButtonText}>📅  Full Calendar</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.separator} />
        <Text style={styles.sectionTitle2}>You Might Be Interested In </Text>
        {caretakerActivities.length > 0 && (
          <>
          <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.headerCell, { flex: 2 }]}>Event</Text>
            <Text style={[styles.headerCell, { flex: 4 }]}>Description</Text>
            <Text style={[styles.headerCell, { flex: 2 }]}>Day/Time</Text>
            <Text style={[styles.headerCell, { flex: 2 }]}>Location</Text>
            <Text style={[styles.headerCell, { flex: 0.3}]}>Select</Text>
          </View>

          {caretakerActivities.map((caretakeractivity, index) => (
            <View key={index} style={styles.tableRow}>
              <Text style={[styles.cell,{ flex: 2 }]}>{caretakeractivity.activity_name}</Text>
              <Text style={[styles.cell,{ flex: 4 }]}>{caretakeractivity.description || '-'}</Text>
              <Text style={[styles.cell,{ flex: 2 }]}>
              {new Date(caretakeractivity.time).toLocaleString([], {
                month: 'numeric',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
              })}
              </Text>
              <Text style={[styles.cell,{ flex: 2 }]}>{caretakeractivity.location || 'Common Area'}</Text>
              <View style={[styles.cell,{ flex: 0.3 }]}>
              <Checkbox
                value={!!selectedFutureActivities[caretakeractivity.id]}
                onValueChange={() => toggleActivitySelection(caretakeractivity.id)}
              />
              </View>
              </View>
            ))}

            </View>
            <TouchableOpacity
              style={[styles.calendarUnderTableButton, { marginTop: 20 }]}
              onPress={handleAddSelectedActivities}
              >
              <Text style={styles.calendarButtonText}>Add Selected Activities to Calendar</Text>
            </TouchableOpacity>

            </>

          )}

      </ScrollView>

    </SafeAreaView>
  );
};
