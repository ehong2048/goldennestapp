// Caretaker landing page: first page caretakers go to once logged in

import React, { useState, useEffect } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { StyleSheet, View, Text, TextInput, Button, ScrollView, Image, Dimensions, Alert } from 'react-native';
import { TouchableOpacity } from 'react-native';
import Checkbox from 'expo-checkbox';
import { useNavigation } from '@react-navigation/native';
import { supabase } from '../../../../config/supabaseClient';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../../App';
import { fetchSessionUserId, fetchCaretakerId_byUserId, fetchCaretakerName } from '../../../utils/supabaseUtils';

type CaretakerLandingNavigationProp = StackNavigationProp<RootStackParamList, 'CaretakerLanding'>;

type AgendaItem = {
    patient_name: string;
    name: string;
    time: string;
    location: string;
    checkbox: boolean;
    event_type: string;
    id?: string;
    done?: boolean;
};

// Hardcoded for now, will change later
// const caretaker_id = "8d31e080-6afc-4512-8c26-b640fc0e7d3c"
const patient_name = "David Miller"


// This function takes today's date and caretaker_id,
// and fetches all medications, activities, and events associated with that caretaker
export async function fetchTodayAgendaByCaretaker(
    todayDateString: string,
    caretakerId: string,
    setTodayAgenda: (events: any[]) => void
) {
    if (!caretakerId) {
        return; // Prevent the query from running
    }

    const todayStart = `${todayDateString}T00:00:00`;
    const todayEnd = `${todayDateString}T23:59:59`;

    const [medicationsRes, therapiesRes, visitsRes, activitiesRes, calendarsRes] = await Promise.all([
        supabase
            .from('medicines')
            .select('*')
            .gte('time', todayStart)
            .lte('time', todayEnd)
            .eq('caretaker_id', caretakerId),

        supabase
            .from('physical_therapies')
            .select('*')
            .gte('time', todayStart)
            .lte('time', todayEnd)
            .eq('caretaker_id', caretakerId),

        supabase
            .from('family_visits')
            .select('*')
            .gte('time', todayStart)
            .lte('time', todayEnd)
            .eq('caretaker_id', caretakerId),

        supabase
            .from('activities')
            .select('*')
            .gte('time', todayStart)
            .lte('time', todayEnd)
            .eq('caretaker_id', caretakerId),

        supabase
            .from('resident_calendars')
            .select('*, residents(full_name)')
            .eq('date', todayDateString),
    ]);

    console.log('resident_calendars data:', calendarsRes.data);

    // Combine and sort the agenda by time
    if (medicationsRes.error || therapiesRes.error || visitsRes.error || activitiesRes.error || calendarsRes.error) {
        console.error("Error fetching today's data:", medicationsRes.error, therapiesRes.error, visitsRes.error, activitiesRes.error, calendarsRes.error);
    } else {
        const allEvents = [
            ...(medicationsRes.data ?? []).map((med) => ({
                name: med.medication_name,
                time: new Date(med.time),
                location: med.location || "Resident Room",
                patient_name: patient_name,
                event_type: "medication",
            })),
            ...(therapiesRes.data ?? []).map((therapy) => ({
                name: therapy.therapy_type,
                time: new Date(therapy.time),
                location: therapy.location || "Therapy Room",
                patient_name: patient_name,
                event_type: "therapy",
            })),
            ...(visitsRes.data ?? []).map((visit) => ({
                name: `Visit: ${visit.relationships}`,
                time: new Date(visit.time),
                location: visit.location || "Lobby",
                patient_name: patient_name,
                event_type: "visit",
            })),
            ...(activitiesRes.data ?? []).map((activity) => ({
                name: activity.activity_name,
                time: new Date(activity.time),
                location: activity.location || "Common Area",
                patient_name: null,
                event_type: "activity",
            })),
            ...(calendarsRes.data ?? []).map((event) => ({
                id: event.id,
                done: event.done,
                name: event.activity,
                time: event.time,
                location: event.location,
                patient_name: event.residents?.full_name || "",
                event_type: event.type,
            })),
        ];

        // Sort by time
        allEvents.sort((a, b) => {
            // If time is a string (from resident_calendars), compare as strings
            if (typeof a.time === 'string' && typeof b.time === 'string') {
                return a.time.localeCompare(b.time);
            }
            // Otherwise, compare as dates
            return new Date(a.time).getTime() - new Date(b.time).getTime();
        });

        // Format time for display
        const formattedEvents = allEvents.map((event) => ({
            ...event,
            time: typeof event.time === 'string'
                ? (event.time ? event.time.slice(0, 5) : '') // e.g., '01:42'
                : new Date(event.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }));

        setTodayAgenda(formattedEvents);
    }
}

// Get all signed-up activities of today for the caretaker’s assigned residents.
// Input: caretaker ID and today's date
// For testing caretaker id is hardcoded now:
caretestId = "8d31e080-6afc-4512-8c26-b640fc0e7d3c"
export async function fetchResidentActivityChecklist(
  caretakerID: string,
  setResidentActivityChecklist: (rows: any[]) => void
) {
  //const today = new Date().toISOString().split("T")[0];
  const today = "2025-04-28";  // Hardcoded for testing

  // 1. Get resident_ids assigned to caretaker
  const { data: assignmentData, error: assignmentError } = await supabase
    .from('resident_caretaker_assignments')
    .select('resident_id')
    .eq('caretaker_id', caretakerID);

  if (assignmentError || !assignmentData) {
    console.error("Error fetching caretaker assignments:", assignmentError);
    setResidentActivityChecklist([]);
    return;
  }

  const residentIds = assignmentData.map((row) => row.resident_id);

  if (residentIds.length === 0) return;

  // 2. Get all activity signups for these residents
  const { data: signupData, error: signupError } = await supabase
    .from('resident_activity_signups')
    .select('resident_id, activity_id')
    .in('resident_id', residentIds);

  if (signupError || !signupData) {
    console.error("Error fetching activity signups:", signupError);
    setResidentActivityChecklist([]);
    return;
  }

  const activityIds = signupData.map((row) => row.activity_id);

  if (activityIds.length === 0) return;

  // 3. Get activity details for today
  const { data: activityData, error: activityError } = await supabase
    .from('activities')
    .select('id, activity_name, time, location')
    .in('id', activityIds);

  if (activityError || !activityData) {
    console.error("Error fetching activity info:", activityError);
    setResidentActivityChecklist([]);
    return;
  }

  const activitiesToday = activityData.filter(a => a.time?.startsWith(today));
  const activitiesById = Object.fromEntries(activitiesToday.map(a => [a.id, a]));

  // 4. Map signup to resident names
  const { data: residentData } = await supabase
    .from('residents')
    .select('resident_id, full_name')
    .in('resident_id', residentIds);

  const nameMap = Object.fromEntries(residentData.map(r => [r.resident_id, r.full_name]));

  const result = signupData
    .filter(s => activitiesById[s.activity_id])
    .map(s => ({
      resident_name: nameMap[s.resident_id] || "Unknown",
      activity_name: activitiesById[s.activity_id].activity_name,
      time: new Date(activitiesById[s.activity_id].time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      location: activitiesById[s.activity_id].location || "Common Area",
      done: false,
    }))
    .sort((a, b) => {
      if (a.resident_name < b.resident_name) return -1;
      if (a.resident_name > b.resident_name) return 1;
      return a.time.localeCompare(b.time);
    });

  setResidentActivityChecklist(result);
}
// ------------------------------------------------------------------------------


export function CaretakerLanding() {
    const [userId, setUserId] = useState<string | null>(null);
    const [caretakerId, setCaretakerId] = useState<string | undefined>(undefined);

    const [residentActivityChecklist, setResidentActivityChecklist] = useState<any[]>([]);

    useEffect(() => {
        fetchSessionUserId(setUserId);
    }, []);

    useEffect(() => {
    if (userId) {
        fetchCaretakerId_byUserId(userId, setCaretakerId);
    }
    }, [userId]);

    const navigation = useNavigation<CaretakerLandingNavigationProp>();
    const [agenda, setAgenda] = useState<AgendaItem[]>([]);

    useFocusEffect(
        useCallback(() => {
            // Use local date instead of UTC
            const today = new Date();
            const todayDateString = today.getFullYear() + '-' +
                String(today.getMonth() + 1).padStart(2, '0') + '-' +
                String(today.getDate()).padStart(2, '0');

            if (caretakerId) {
                fetchTodayAgendaByCaretaker(todayDateString, caretakerId, (events) => {
                    const enriched = events.map(event => ({
                        ...event,
                        patient_name: event.patient_name ? event.patient_name + "\n" : "",
                        name: event.name || 'Untitled',
                        location: event.location || 'N/A'
                    }));
                    setAgenda(enriched);
                });
        }

            // No cleanup needed
            return () => { };
        }, [caretakerId])
    );


    // Fetch caretaker name
    const [firstName, setFirstName] = useState<string>("");

    useEffect(() => {
        if (caretakerId){
            fetchCaretakerName(caretakerId, setFirstName);
        }
    }, []);

    // Fetch residents' signed up activities
    useEffect(() => {
      fetchResidentActivityChecklist(caretestId, setResidentActivityChecklist);
    }, []);


    // ------ fetch backend data END --------- //

    // Handle checkbox toggle
    const toggleCheckbox = async (index: number, value: boolean) => {
        const updatedAgenda = [...agenda];
        const event = updatedAgenda[index];

        // Update in Supabase if the event has an id (for resident_calendars)
        if (event.id) {
            const { error } = await supabase
                .from('resident_calendars')
                .update({ done: value })
                .eq('id', event.id);
            if (error) {
                Alert.alert('Error updating event', error.message);
                return;
            }
        }

        event.done = value;
        setAgenda(updatedAgenda);
    };

    return (
        <ScrollView style={styles.container}>
            <Image source={require("./images/welcomeimg.png")} style={styles.welcomeImage} />
            <Text style={styles.welcomeText}>Welcome, {firstName}! </Text>
            <View style={styles.separator} />

            <Text style={styles.sectionTitle1}>What would you like to do? </Text>
            <View style={styles.buttonRow}>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('ChoosePatient')}
                >
                    <Text style={styles.emojiButton}>👥</Text>
                    <Text style={styles.buttonText}>Choose a Patient</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('AddEventDisplay')}
                >
                    <Text style={styles.emojiButton}>🎉</Text>
                    <Text style={styles.buttonText}>Plan an Event</Text>
                </TouchableOpacity>
            </View>
            <View style={styles.buttonRow}>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('MasterCalendar')}
                >
                    <Text style={styles.emojiButton}>🗓️</Text>
                    <Text style={styles.buttonText}>Go to Master Calendar</Text>
                </TouchableOpacity>
            </View>
            <View style={styles.separator} />
            <Text style={styles.sectionTitle1}> Your Agenda Today </Text>
            <View style={styles.table}>
                <View style={styles.tableHeader}>
                    <Text style={styles.headerCell}>Event</Text>
                    <Text style={styles.headerCell}>Time</Text>
                    <Text style={styles.headerCell}>Location</Text>
                    <Text style={styles.headerCell}>Done</Text>
                </View>
                {agenda.map((event, index) => (
                    <View key={index} style={styles.tableRow}>
                        <Text
                            style={[
                                styles.cell,
                                event.done && { textDecorationLine: 'line-through', color: '#aaa' }
                            ]}
                        >
                            {event.event_type !== "activity" ? (
                                <>
                                    <Text style={{ fontWeight: "bold" }}>{event.patient_name}</Text> {event.name}
                                </>
                            ) : (
                                event.name
                            )}
                        </Text>
                        <Text
                            style={[
                                styles.cell,
                                event.done && { textDecorationLine: 'line-through', color: '#aaa' }
                            ]}
                        >
                            {event.time}
                        </Text>
                        <Text
                            style={[
                                styles.locationCell,
                                event.done && { textDecorationLine: 'line-through', color: '#aaa' }
                            ]}
                        >
                            {event.location}
                        </Text>
                        <View style={styles.cellcheckbox}>
                            <Checkbox
                                value={!!event.done}
                                onValueChange={(newValue) => toggleCheckbox(index, newValue)}
                                color={event.done ? '#0d98ba' : undefined}
                            />
                        </View>
                    </View>
                ))}
            </View>

      {/* Resident signed up activity today */}
      <View style={styles.separator} />
      <Text style={styles.sectionTitle1}> Today's Resident Activity Sign-ups </Text>
      <View style={styles.table}>
          <View style={styles.tableHeader}>
          <Text style={styles.headerCell}>Resident</Text>
          <Text style={styles.headerCell}>Activity</Text>
          <Text style={styles.headerCell}>Time</Text>
          <Text style={styles.headerCell}>Location</Text>
          <Text style={styles.headerCell}>Done</Text>
      </View>
      {residentActivityChecklist.length > 0 ? (
        residentActivityChecklist.map((item, idx) => (
          <View key={idx} style={styles.tableRow}>
            <Text style={[styles.cell, item.done && styles.crossedOut]}>
              {item.resident_name}
            </Text>
            <Text style={[styles.cell, item.done && styles.crossedOut]}>
              {item.activity_name}
            </Text>
            <Text style={[styles.cell, item.done && styles.crossedOut]}>
              {item.time}
            </Text>
            <Text style={[styles.cell, item.done && styles.crossedOut]}>
              {item.location}
            </Text>
            <View style={styles.cellcheckbox}>
            <Checkbox
              value={!!item.done}
              onValueChange={() => {
                const updated = [...residentActivityChecklist];
                updated[idx].done = !updated[idx].done;
                setResidentActivityChecklist(updated);
              }}
            color={item.done ? '#0d98ba' : undefined}
            />
            </View>
            </View>
          ))
        ) : (
          <Text style={styles.noEventsText}>No signed-up activities found for today.</Text>
          )}
        </View>


            <View style={styles.bottomSpacing} />
        </ScrollView>
    );
}

const shadowStyle = {
    textShadowColor: "#aaa",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 16,
        backgroundColor: 'white',
        padding: 20,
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
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    actionButton: {
        width: 140,
        height: 100,
        backgroundColor: "#e4edec",
        borderRadius: 30,
        paddingVertical: 12,
        margin: 10,
        alignItems: 'center',
        justifyContent: 'center',
        borderColor: "#ccc",
        borderWidth: 1,
    },
    buttonText: {
        fontSize: 14,
        color: "#333",
        fontWeight: '600',
        textAlign: 'center',
    },
    emojiButton: {
        marginBottom: 5,
        fontSize: 40,
        ...shadowStyle,
    },
    table: {
        marginTop: 10,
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
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerCell: {
        flex: 1,
        padding: 10,
        textAlign: "center",
        fontWeight: "bold",
        ...shadowStyle,
    },
    cell: {
        flex: 1,
        padding: 10,
        textAlign: "center",
        alignItems: 'center',
        justifyContent: 'center',
    },
    locationCell: {
        flex: 1,
        paddingRight: 0,
        textAlign: "center",
        alignItems: 'center',
        justifyContent: 'center',
    },
    cellcheckbox: {
        flex: 1,
        textAlign: "center",
        alignItems: 'center',
        justifyContent: 'center',
    },
    bottomSpacing: {
        height: 50, // Add extra space at the bottom for scrolling
    },
    crossedOut: {
      textDecorationLine: 'line-through',
      color: '#aaa',
    },

});
