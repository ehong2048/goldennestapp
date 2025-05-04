// Caretaker landing page: first page caretakers go to once logged in

import React, { useState, useEffect } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { StyleSheet, View, Text, TextInput, Button, ScrollView, Image, Dimensions } from 'react-native';
import { TouchableOpacity } from 'react-native';
import Checkbox from 'expo-checkbox';
import { useNavigation } from '@react-navigation/native';
import { supabase } from '../../../../config/supabaseClient';

type AgendaItem = {
    patient_name: string;
    name: string;
    time: string;
    location: string;
    checkbox: boolean;
    event_type: string;
};

// Hardcoded for now, will change later
const caretaker_id = "8d31e080-6afc-4512-8c26-b640fc0e7d3c"
const patient_name = "David Miller"

// This function takes the given caretaker_id, and fetches the caretaker's first name
export async function fetchResidentName(
    caretaker_id: string,
    setFirstName: (name: string) => void
) {
    const { data, error } = await supabase
        .from('caretakers')
        .select('name')
        .eq('caretaker_id', caretaker_id)
        .single();

    if (error) {
        console.error("Error fetching resident's name:", error);
    } else if (data?.name) {
        const parts = data.name.split(" ");
        if (parts.length >= 2) {
            const first = `${parts[0]} ${parts[1]}`; // e.g., "Dr. Sarah"
            setFirstName(first);
        } else {
            setFirstName(parts[0]); // fallback in case only one part exists
        }
    }
}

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

    const [medicationsRes, therapiesRes, visitsRes, activitiesRes] = await Promise.all([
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
    const navigation = useNavigation();
    const [agenda, setAgenda] = useState<AgendaItem[]>([]);

    // ------ fetch backend data START --------- //
    // Replace with actual caretaker ID logic (e.g., from auth context or props)
    const caretakerId = caretaker_id;

    useFocusEffect(
        useCallback(() => {
            // TEMPORARY: Hardcoded today's date for now
            const today = new Date('2025-04-28T09:00:00');
            const todayDateString = today.toISOString().split('T')[0]; // "2025-04-28"

            fetchTodayAgendaByCaretaker(todayDateString, caretakerId, (events) => {
                const enriched = events.map(event => ({
                    ...event,
                    patient_name: event.patient_name ? event.patient_name + "\n" : "",
                    name: event.name || 'Untitled',
                    checkbox: false,
                    location: event.location || 'N/A'
                }));
                setAgenda(enriched);
            });

            // No cleanup needed
            return () => { };
        }, [caretakerId])
    );


    // Fetch caretaker name
    const [firstName, setFirstName] = useState<string>("");

    useEffect(() => {
        fetchResidentName(caretaker_id, setFirstName);
    }, []);

    // ------ fetch backend data END --------- //

    // Handle checkbox toggle
    const toggleCheckbox = (index: number, value: boolean) => {
        const updatedAgenda = [...agenda];
        updatedAgenda[index].checkbox = value; // Set the checkbox state to the new value
        setAgenda(updatedAgenda); // Update the state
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
                        <Text style={styles.cell}>
                            {event.event_type !== "activity" ? ( // Only include patient name if non-activity type event
                                <>
                                    <Text style={{ fontWeight: "bold" }}>{event.patient_name}</Text> {event.name}
                                </>
                            ) : (
                                event.name
                            )}
                        </Text>
                        <Text style={styles.cell}>{event.time}</Text>
                        <Text style={styles.locationCell}>{event.location}</Text>
                        <View style={styles.cellcheckbox}>
                            <Checkbox
                                value={event.checkbox}
                                onValueChange={(newValue) => toggleCheckbox(index, newValue)}
                                color={event.checkbox ? '#0d98ba' : undefined}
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
});
