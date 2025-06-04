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
import { fetchCaretakerId_byUserId, fetchCaretakerName } from '../../../utils/supabaseUtils';
import { useAuth } from '../../../context/AuthContext';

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

    // Convert local start and end of today to UTC ISO strings
    const localStart = new Date();
    localStart.setHours(0, 0, 0, 0);

    const localEnd = new Date();
    localEnd.setHours(23, 59, 59, 999);

    const todayStartUTC = localStart.toISOString(); // e.g., "2025-05-15T07:00:00.000Z" (if in PDT)
    const todayEndUTC = localEnd.toISOString();

    // Query Supabase using UTC times
    // Example with medications (repeat for others as needed)
    const [medicationsRes, therapiesRes, visitsRes, activitiesRes] = await Promise.all([
        supabase
            .from('medicines')
            .select(`
            *,
            resident_calendars (
                resident_id,
                residents (
                    full_name
                )
            )
        `)
            .gte('time', todayStartUTC)
            .lte('time', todayEndUTC)
            .eq('caretaker_id', caretakerId),

        supabase
            .from('physical_therapies')
            .select(`
            *,
            resident_calendars (
                resident_id,
                residents (
                    full_name
                )
            )
        `)
            .gte('time', todayStartUTC)
            .lte('time', todayEndUTC)
            .eq('caretaker_id', caretakerId),

        supabase
            .from('family_visits')
            .select(`
            *,
            resident_calendars (
                resident_id,
                residents (
                    full_name
                )
            )
        `)
            .gte('time', todayStartUTC)
            .lte('time', todayEndUTC)
            .eq('caretaker_id', caretakerId),

        supabase
            .from('activities')
            .select('*')
            .gte('time', todayStartUTC)
            .lte('time', todayEndUTC)
            .eq('caretaker_id', caretakerId),
    ]);


    // Combine and sort the agenda by time
    if (medicationsRes.error || therapiesRes.error || visitsRes.error || activitiesRes.error) {
        console.error("Error fetching today's data:", medicationsRes.error, therapiesRes.error, visitsRes.error, activitiesRes.error);
    } else {
        const allEvents = [
            ...(medicationsRes.data ?? []).map((med) => ({
                name: med.medication_name,
                time: new Date(med.time),
                location: med.location || "Resident Room",
                patient_name: med.resident_calendars?.residents?.full_name ?? "Unknown",
                event_type: "medication",
            })),
            ...(therapiesRes.data ?? []).map((therapy) => ({
                name: therapy.therapy_type,
                time: new Date(therapy.time),
                location: therapy.location || "Therapy Room",
                patient_name: therapy.resident_calendars?.residents?.full_name ?? "Unknown",
                event_type: "therapy",
            })),
            ...(visitsRes.data ?? []).map((visit) => ({
                name: `Visit: ${visit.relationships}`,
                time: new Date(visit.time),
                location: visit.location || "Lobby",
                patient_name: visit.resident_calendars?.residents?.full_name ?? "Unknown",
                event_type: "visit",
            })),
            ...(activitiesRes.data ?? []).map((activity) => ({
                name: activity.activity_name,
                time: new Date(activity.time),
                location: activity.location || "Common Area",
                patient_name: null,
                event_type: "activity",
            }))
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

export function CaretakerLanding() {
    const { user } = useAuth();
    const userId = user?.id;

    const [residentActivityChecklist, setResidentActivityChecklist] = useState<any[]>([]);
    const [caretakerId, setCaretakerId] = useState<string | undefined>(undefined);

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
            const todayDateString = today.toLocaleDateString('en-CA'); // en-CA gives you YYYY-MM-DD
            console.log(todayDateString);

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
        if (caretakerId) {
            fetchCaretakerName(caretakerId, setFirstName);
        }
    }, [caretakerId]);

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
            <Text style={styles.welcomeText}>Welcome,
                {firstName ? (
                    <Text style={styles.welcomeText}> {firstName}!</Text>
                ) : null}
            </Text>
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
