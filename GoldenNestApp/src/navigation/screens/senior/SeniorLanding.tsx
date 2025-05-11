import React, { useState, useEffect } from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Image} from "react-native";
import { Platform, Linking, Alert } from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import { supabase } from '../../../../config/supabaseClient';
import Checkbox from 'expo-checkbox';
import { useNavigation } from '@react-navigation/native';
import { styles } from './SeniorLanding.styles';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../App';
import { fetchSessionUserId, fetchResidentId, fetchResidentInfo, fetchResidentName } from '../../../utils/supabaseUtils';

type SeniorLandingNavigationProp = StackNavigationProp<RootStackParamList, 'SeniorLanding'>;

// TEMPORARY: id for David Miller, hard-copied for now until login is linked to backend as well
// refer to Supabase residents table to find his details
// const resident_id = "b4bce180-e290-432d-9c5b-27f00cd0e75a"
// const caretaker_id = "8d31e080-6afc-4512-8c26-b640fc0e7d3c"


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

//Fetch Caretake assigned activities
async function fetchCaretakerActivities(
  caretaker_id: string,
  setCaretakerActivities: (a: any[]) => void
) {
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
  const [userId, setUserId] = useState<string | null>(null);
  const [residentId, setResidentId] = useState<string | null>(null);

  useEffect(() => {
    fetchSessionUserId(setUserId);
  }, []);

  useEffect(() => {
    if (userId) {
      fetchResidentId(userId, setResidentId);
    }
  }, [userId]);


  // gets today's date, which we need for determining the agenda for today
  // const today = new Date();
  const navigation = useNavigation<SeniorLandingNavigationProp>();

  // TEMPORARY: Hardcoded today's date for now
  const today = new Date('2025-04-28T09:00:00');
  const todayDateString = today.toISOString().split('T')[0]; // "2025-04-28"

  const [residentCalendarId, setCalendarId] = useState<string | undefined>(undefined);
  const [caretakerId, setCaretakerId] = useState<string | undefined>(undefined);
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
    if (!residentId || selectedIds.length === 0) {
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
            resident_id: residentId,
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
      if (residentId) { // Check if residentId is a valid string
        await fetchResidentInfo(residentId, setCalendarId, setCaretakerId, setActivityIds);
      }
    };
  
    fetchData();
  }, [residentId]);

  const [firstName, setFirstName] = useState<string>("");

  useEffect(() => {
    if (residentId) { // Check if residentId is valid
      fetchResidentName(residentId, setFirstName);
    }
  }, [residentId]);

  // Local state to hold today's full agenda
  const [todayAgenda, setTodayAgenda] = useState<any[]>([]);

  useEffect(() => {
    fetchTodayAgenda(todayDateString, residentCalendarId, ActivityIds, setTodayAgenda);
  }, [todayDateString, residentCalendarId, ActivityIds]);

  useEffect(() => {
    if (caretakerId) { // Check if caretakerId is valid
      fetchCaretakerActivities(caretakerId, setCaretakerActivities);
    }
  }, [caretakerId]);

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
                residentCalendarId: residentCalendarId ?? '',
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
