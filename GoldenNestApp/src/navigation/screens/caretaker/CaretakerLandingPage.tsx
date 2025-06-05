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
    id: string;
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
                done: med.done,
                id: med.id,
            })),
            ...(therapiesRes.data ?? []).map((therapy) => ({
                name: therapy.therapy_type,
                time: new Date(therapy.time),
                location: therapy.location || "Therapy Room",
                patient_name: therapy.resident_calendars?.residents?.full_name ?? "Unknown",
                event_type: "therapy",
                done: therapy.done,
                id: therapy.id,
            })),
            ...(visitsRes.data ?? []).map((visit) => ({
                name: `Visit: ${visit.relationships}`,
                time: new Date(visit.time),
                location: visit.location || "Lobby",
                patient_name: visit.resident_calendars?.residents?.full_name ?? "Unknown",
                event_type: "visit",
                done: visit.done,
                id: visit.id,
            })),
            ...(activitiesRes.data ?? []).map((activity) => ({
                name: activity.activity_name,
                time: new Date(activity.time),
                location: activity.location || "Common Area",
                patient_name: null,
                event_type: "activity",
                done: activity.done,
                id: activity.id,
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
    const [showDone, setShowDone] = useState(false); // false = show TODO, true = show DONE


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

    const toggleCheckbox = async (id: string, value: boolean) => {
        // Update local agenda state
        setAgenda((prevAgenda) =>
            prevAgenda.map((event) =>
                event.id === id ? { ...event, done: value } : event
            )
        );

        // Find the updated event
        const event = agenda.find((e) => e.id === id);
        if (!event) {
            console.warn("No event found with ID:", id);
            return;
        }

        const boolVal = value === true ? 1 : 0;

        // Update in Supabase table based on event_type
        let tableName;
        switch (event.event_type) {
            case 'medication':
                tableName = 'medicines';
                break;
            case 'therapy':
                tableName = 'physical_therapies';
                break;
            case 'visit':
                tableName = 'family_visits';
                break;
            case 'activity':
                tableName = 'activities';
                break;
            default:
                console.warn("Unknown event type", event.event_type);
                return;
        }

        const { error } = await supabase
            .from(tableName)
            .update({ done: boolVal })
            .eq('id', event.id);

        if (error) {
            console.error('Failed to update done status:', error);
            // Optionally revert local state change here if update fails
        }
    }

    const getColorForName = (name: string): string => {
        const colors = [
            '#E3F2FD', // Light Sky Blue
            '#E8F5E9', // Soft Mint Green
            '#E0F7FA', // Light Aqua
            '#E6F4EA', // Calm Pale Green
            '#F1F8E9', // Gentle Avocado
            '#E0F2F1', // Cool Teal Mist
            '#FCE4EC', // Blush Pink
            '#F3E5F5', // Lavender Mist
            '#FFF3E0', // Light Apricot
        ];
        const index = Math.abs(hashCode(name)) % colors.length;
        return colors[index];
    };

    const hashCode = (str: string): number =>
        str.split('').reduce((acc, char) => char.charCodeAt(0) + ((acc << 5) - acc), 0);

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

            <View style={[{ minHeight: 400 }]}>
                <Text style={styles.sectionTitle1}>Your Agenda Today</Text>

                {/* Toggle Button */}
                <View style={{ flexDirection: 'row', marginBottom: 10 }}>
                    <TouchableOpacity
                        onPress={() => setShowDone(false)}
                        style={{
                            flex: 1,
                            padding: 10,
                            backgroundColor: showDone ? '#eee' : '#21B6A8',
                            borderRadius: 5,
                            marginRight: 5,
                        }}
                    >
                        <Text style={{
                            color: showDone ? '#333' : 'white', textAlign: 'center', fontSize: 16,
                            fontWeight: '600',
                        }}>TODO</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => setShowDone(true)}
                        style={{
                            flex: 1,
                            padding: 10,
                            backgroundColor: showDone ? '#21B6A8' : '#eee',
                            borderRadius: 5,
                            marginLeft: 5,
                        }}
                    >
                        <Text style={{
                            color: showDone ? 'white' : '#333' , textAlign: 'center', fontSize: 16,
                            fontWeight: '600',
                        }}>DONE</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.table}>
                    <View style={styles.tableHeader}>
                        <Text style={[styles.headerCell, { flex: 1.3 }]}>Event</Text>
                        <Text style={[styles.headerCell, { flex: 1 }]}>Time</Text>
                        <Text style={[styles.headerCell, { flex: 1 }]}>Location</Text>
                        <Text style={[styles.headerCell, { flex: 1 }]}>Done</Text>
                    </View>

                    {agenda
                        .filter(event => !!event.done === showDone)  // Show either done or not done based on toggle
                        .map((event) => (
                            <View
                                key={event.id}
                                style={[styles.tableRow, { backgroundColor: getColorForName(event.patient_name) }]}
                            >
                                <Text
                                    style={[
                                        styles.nameCell,
                                        event.done && { textDecorationLine: 'line-through', color: '#aaa' },
                                    ]}
                                >
                                    {event.event_type !== 'activity' ? (
                                        <>
                                            <Text style={{ fontWeight: 'bold' }}>{event.patient_name}</Text> {event.name}
                                        </>
                                    ) : (
                                        event.name
                                    )}
                                </Text>
                                <Text
                                    style={[
                                        styles.timeCell,
                                        event.done && { textDecorationLine: 'line-through', color: '#aaa' },
                                    ]}
                                >
                                    {event.time}
                                </Text>
                                <Text
                                    style={[
                                        styles.locationCell,
                                        event.done && { textDecorationLine: 'line-through', color: '#aaa' },
                                    ]}
                                >
                                    {event.location}
                                </Text>
                                <View style={styles.cellcheckbox}>
                                    <Checkbox
                                        value={!!event.done}
                                        onValueChange={(newValue) => toggleCheckbox(event.id, newValue)}
                                        color={event.done ? '#0d98ba' : undefined}
                                    />
                                </View>
                            </View>
                        ))}
                </View>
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
    nameCell: {
        flex: 1.4,
        padding: 10,
        textAlign: "center",
        alignItems: 'center',
        justifyContent: 'center',
    },
    timeCell: {
        flex: 0.9,
        padding: 10,
        // paddingLeft:0,
        textAlign: "center",
        alignItems: 'center',
        justifyContent: 'center',
    },
    locationCell: {
        flex: 1.2,
        padding: 10,
        textAlign: "center",
        alignItems: 'center',
        justifyContent: 'center',
    },
    cellcheckbox: {
        flex: 0.8,
        padding: 10,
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
