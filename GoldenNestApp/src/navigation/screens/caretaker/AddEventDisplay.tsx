import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, ScrollView, Alert, TouchableOpacity, Modal } from 'react-native';
import { Calendar } from 'react-native-calendars';
import DateTimePicker from '@react-native-community/datetimepicker';
import { supabase } from '../../../../config/supabaseClient';
import { fetchSessionUserId, fetchCaretakerId_byUserId, fetchCaretakerName } from '../../../utils/supabaseUtils';
import { simpleLLMCall } from '../../../utils/llmUtils';

const sliderQuestions = [
    "Do you enjoy group social events?",
    "Do you like being outside?",
    "When do you have the most energy?",
    "Do you like creative events?",
    "Do you prefer physical movement?",
    "How comfortable are you with guests (e.g., family or volunteers) at events?",
];

type Activity = {
    name: string;
    description: string;
};

// Aggregate Resident Questionnaire Responses to feed into AI model for personalized event recommendations
export async function fetchAggregatedResidentPreferences(
    setAveragedPreferences: (preferences: Record<string, number>) => void
) {
    const { data: assignmentData, error: assignmentError } = await supabase
        .from('residents')
        .select('questionnare_responses')
        .not('questionnare_responses', 'is', null);

    if (assignmentError || !assignmentData) {
        console.error("Error fetching questionnaire responses:", assignmentError);
        setAveragedPreferences({});
        return;
    }

    const responseArrays = assignmentData
        .map(entry => entry.questionnare_responses)
        .filter(arr => Array.isArray(arr) && arr.length === sliderQuestions.length);

    if (responseArrays.length === 0) {
        console.warn("No valid questionnaire responses found.");
        setAveragedPreferences({});
        return;
    }

    const numResponses = responseArrays.length;
    const summedResponses = Array(sliderQuestions.length).fill(0);

    for (const response of responseArrays) {
        response.forEach((val: number, index: number) => {
            summedResponses[index] += val;
        });
    }

    const averagedResponses: Record<string, number> = {};
    summedResponses.forEach((sum, index) => {
        averagedResponses[sliderQuestions[index]] = parseFloat((sum / numResponses).toFixed(2));
    });

    console.log(averagedResponses)
    setAveragedPreferences(averagedResponses);
}


export function AddEventDisplay() {
    const [title, setTitle] = useState('');
    const [location, setLoc] = useState('');
<<<<<<< Updated upstream
    const [description, setDescription] = useState('');
    const [date, setDate] = useState(new Date()); // Default to current date
    const [time, setTime] = useState(new Date()); // Default to current time
    const [events, setEvents] = useState<{ title: string; date: string; time: string; loc: string }[]>([]);
    const [selectedDate, setSelectedDate] = useState(''); // Track selected date on calendar
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [averagedPreferences, setAveragedPreferences] = useState<Record<string, number>>({});

    // Fetch Caretaker ID
    const [userId, setUserId] = useState<string | null>(null);
    const [caretakerId, setCaretakerId] = useState<string | undefined>(undefined);

    useEffect(() => {
        fetchSessionUserId(setUserId);
    }, []);

    useEffect(() => {
        if (userId) {
            fetchCaretakerId_byUserId(userId, setCaretakerId);
        }
    }, [userId]);

    // Format Time: Ex) 4:40 PM
=======
    const [date, setDate] = useState(new Date()); 
    const [time, setTime] = useState(new Date()); 
    const [events, setEvents] = useState<{ title: string; date: string; time: string; loc: string }[]>([]);
    const [showDatePicker, setShowDatePicker] = useState(false); 
    const [showTimePicker, setShowTimePicker] = useState(false); 

    const formatDate = (date: Date) => {
        const options: Intl.DateTimeFormatOptions = {
            weekday: 'long',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        };
        return new Intl.DateTimeFormat('en-US', options).format(date);
    };

>>>>>>> Stashed changes
    const formatTime = (time: Date) => {
        const options: Intl.DateTimeFormatOptions = {
            hour: 'numeric',
            minute: 'numeric',
            hour12: true,
        };
        return new Intl.DateTimeFormat('en-US', options).format(time);
    };
<<<<<<< Updated upstream

    // Function to fetch events from Supabase database
    const fetchEvents = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const now = new Date();

            // Convert now to PST
            const pstOffset = 8 * 60; // PST is UTC-8, adjust for DST if needed
            const utcOffsetMinutes = now.getTimezoneOffset(); // e.g., 420 for PDT (UTC-7)
            const pstNow = new Date(now.getTime() - (utcOffsetMinutes - pstOffset) * 60000);

            // Start of today in PST
            const pstStart = new Date(pstNow);
            pstStart.setHours(0, 0, 0, 0);

            // End of today in PST
            const pstEnd = new Date(pstNow);
            pstEnd.setHours(23, 59, 59, 999);

            // Convert PST range to UTC (for querying UTC timestamps)
            const startUtc = new Date(pstStart.getTime() + (utcOffsetMinutes * 60000));
            const endUtc = new Date(pstEnd.getTime() + (utcOffsetMinutes * 60000));

            // Query Supabase using UTC ISO strings
            const { data, error } = await supabase
                .from('activities')
                .select('id, activity_name, time, location')
                .eq('caretaker_id', caretakerId)
                .gte('time', startUtc.toISOString())
                .lte('time', endUtc.toISOString())
                .order('time', { ascending: true });

            if (error) throw error;

            if (data) {
                const formattedEvents = data.map(item => {
                    const eventDate = new Date(item.time);
                    return {
                        id: item.id,
                        title: item.activity_name,
                        date: eventDate.toLocaleDateString('en-CA'),
                        time: formatTime(eventDate), // keeps 12hr format with AM/PM
                        loc: item.location || 'Common Area'
                    };
                });

                setEvents(formattedEvents);
            }
        } catch (err) {
            console.log(caretakerId)
            console.error("Error fetching events:", err);
            setError("Failed to load events. Please try again later.");
        } finally {
            setIsLoading(false);
        }
    };


    // Set up initial data fetch and real-time subscription
    useEffect(() => {
        if (!caretakerId) return; // Wait until caretakerId is available

        // Fetch events when caretakerId is available
        fetchEvents();

        // Set up real-time subscription for database changes
        const subscription = supabase
            .channel('activities-changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'activities',
                    filter: `caretaker_id=eq.${caretakerId}`,
                },
                (payload) => {
                    console.log('Change received!', payload);
                    fetchEvents(); // Refresh events on change
                }
            )
            .subscribe();

        // Cleanup on unmount or caretakerId change
        return () => {
            supabase.removeChannel(subscription);
        };
    }, [caretakerId]); // Run this effect only when caretakerId is available


    // Handle event submission
    const handleAddEvent = async () => {
        if (title && date && time && location) {
            console.log(date)
            const isoDate = date.toISOString().split('T')[0]; // e.g., 2025-05-02
            console.log(isoDate)
            // Combine date and time into one Date object
=======
    const handleAddEvent = async () => {
        if (title && date && time && location) {
            const isoDate = date.toISOString().split('T')[0]; 
            const isoTime = time.toISOString(); 

>>>>>>> Stashed changes
            const combinedDateTime = new Date(
                date.getFullYear(),
                date.getMonth(),
                date.getDate(),
                time.getHours(),
                time.getMinutes()
            );

<<<<<<< Updated upstream
            const isoDateTime = combinedDateTime.toISOString(); // Full ISO string with date + time
            console.log(isoDateTime)
            const { data, error } = await supabase.from('activities').insert([
                {
                    activity_name: title,
                    time: isoDateTime,
=======
            const isoDateTime = combinedDateTime.toISOString(); 
            console.log("Date:", isoDateTime);

            const { data, error } = await supabase.from('activities').insert([
                {
                    activity_name: title,
                    time: isoDateTime, 
>>>>>>> Stashed changes
                    location: location || 'Common Area',
                    description: description?.trim() || null,  // Accept null if empty
                    caretaker_id: caretakerId
                }
            ]);

            if (error) {
                Alert.alert("Error adding event", error.message);
            } else {
                // Fetch updated events
                await fetchEvents();
                // Reset form
                setTitle('');
                setLoc('');
                setDescription('');
                // Keep the current date selection active
                Alert.alert("Success", "Event added successfully!");
            }
        } else {
            Alert.alert("Missing information", "Please fill in all fields");
        }
    };

    // Handle delete event
    const handleDeleteEvent = async (id: string) => {
        try {
            const { error } = await supabase
                .from('activities')
                .delete()
                .eq('id', id);

            if (error) {
                Alert.alert('Error deleting event', error.message);
                return;
            }

            // Update events list after deletion
            setEvents(events.filter((event: any) => event.id !== id));
        } catch (err) {
            console.error("Error deleting event:", err);
            Alert.alert("Failed to delete event");
        }
    };

<<<<<<< Updated upstream
    // Generate marked dates for the calendar
    const markedDates = events.reduce((acc, event) => {
        acc[event.date] = {
            marked: true,
            dotColor: '#ebc034',
        };
        return acc;
    }, {} as Record<string, any>);

    // Filter events for the selected date
    const eventsForSelectedDate = selectedDate
        ? events.filter((event) => event.date === selectedDate)
        : [];
=======
    const generateMarkedDates = () => {
        const markedDates: { [key: string]: { marked: boolean; dotColor: string } } = {};
        events.forEach((event: { date: string | number; }) => {
            markedDates[event.date] = {
                marked: true,
                dotColor: 'red', 
            };
        });
        return markedDates;
    };
>>>>>>> Stashed changes

    const handleDateChange = (event: any, selectedDate: Date | undefined) => {
        if (selectedDate) {
            setDate(selectedDate); 
        }
    };

    const handleTimeChange = (event: any, selectedTime: Date | undefined) => {
        if (selectedTime) {
            setTime(selectedTime); 
        }
    };

    // ****** LLM Component Handler ********* //
    useEffect(() => {
        fetchAggregatedResidentPreferences(setAveragedPreferences);
    }, []);

    const [loading, setLoading] = useState(false);
    const [activities, setActivities] = useState<Activity[]>([]);

    const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
    const [showModal, setShowModal] = useState(false);

    // Add more variation in LLM response
    const exampleSets = [
    `Examples:
    - "Gardening Club: Residents plant herbs in raised beds."
    - "Trivia Night: A fun quiz evening with snacks and prizes."`,

    `Examples:
    - "Karaoke Hour: Residents sing along to classics."
    - "Scenic Bus Ride: A drive through nearby countryside."`
    ];


    const handleAISuggestions = async () => {
        setLoading(true);
        // Turn averaged preferences into readable bullet points
        const formattedPrefs = Object.entries(averagedPreferences)
            .map(([question, value]) => `- ${question}: ${value}/5`)
            .join('\n');
        
        const randomExample = exampleSets[Math.floor(Math.random() * exampleSets.length)];


        const prompt = `
        You are an assistant that generates 3 to 4 engaging and specific (for example
        "Pottery Class" instead of "Art class") activity ideas for elderly residents in assisted living.
        The activity should be appropriate for a nursing home environment. Make them fun and engaging.

        Each activity should be output in the format: "Activity Name: Concise Description"
        Each activity name should be clear on what activity is.

        ${randomExample}

        Base your suggestions on the provided resident preference scores where 0 (low) and 1 (high).
        Respond ONLY with a JSON array of strings in this format. Do not include any explanation or extra text.
        `;

        const userMessage = `
        Suggest activities for a group of residents aged 60–80.

        Resident Preferences:
        ${formattedPrefs}
        `;

        try {
            const response = await simpleLLMCall(prompt, userMessage, "mistralai/Mixtral-8x7B-Instruct-v0.1", 256, 0.7);
            const parsed = response ? JSON.parse(response) : [];

            if (Array.isArray(parsed)) {
                console.log(response);

                const structuredActivities: Activity[] = parsed.map((item: string) => {
                    const [name, ...descParts] = item.split(':');
                    return {
                        name: name?.trim() || 'Unnamed Activity',
                        description: descParts.join(':').trim() || 'No description provided.'
                    };
                });

                setActivities(structuredActivities);
            } else {
                console.warn("LLM response was not a valid array.");
                setActivities([]);
            }
        } catch (err) {
            console.error("Failed to parse activities:", err);
            setActivities([]);
        }

        setLoading(false);
    };

    const handleActivityPress = (activity: Activity) => {
        setSelectedActivity(activity);
        setShowModal(true);
    };

    const confirmAutoFill = () => {
        if (selectedActivity) {
            setTitle(selectedActivity.name);
            setDescription(selectedActivity.description);
        }
        setShowModal(false);
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            {/* Header */}
            <Text style={styles.title}>Add Community-wide Event</Text>

            {/* Button to Generate AI Recommendations */}
            <TouchableOpacity style={styles.AIButton} activeOpacity={0.8} onPress={handleAISuggestions}>
                <Text style={styles.addButtonText}>✨ Get Event Suggestions ✨</Text>
                <Text style={styles.buttonSubText}>Click for Resident Tailored Events</Text>
            </TouchableOpacity>

            {activities.map((activity, index) => (
                <TouchableOpacity
                    key={index}
                    style={
                        [styles.activityButton,
                        index === activities.length - 1 && { marginBottom: 20 }]
                    }
                    onPress={() => handleActivityPress(activity)}
                >
                    <Text style={styles.activityButtonText}>
                        <Text style={{ fontWeight: 'bold' }}>{activity.name}</Text>: {activity.description}
                    </Text>
                </TouchableOpacity>
            ))}

            {/* Modal to Confirm Auto-fill */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={showModal}
                onRequestClose={() => setShowModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <Text style={styles.modalText}>
                            Auto-fill Event Title and Description with "{selectedActivity?.name}"?
                        </Text>
                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={styles.modalButton}
                                onPress={confirmAutoFill}
                            >
                                <Text style={styles.modalButtonText}>Yes</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.modalButton}
                                onPress={() => setShowModal(false)}
                            >
                                <Text style={styles.modalButtonText}>No</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>


            {/* Form to Add Event */}
            <View style={styles.form}>
                <TextInput
                    placeholder="Event Title"
                    value={title}
                    onChangeText={setTitle}
                    style={styles.input}
                    placeholderTextColor="#aaa"
                />

                <TextInput
                    placeholder="Description"
                    value={description}
                    onChangeText={setDescription}
                    style={styles.input}
                    placeholderTextColor="#aaa"
                />

                <TextInput
                    placeholder="Location"
                    value={location}
                    onChangeText={setLoc}
                    style={styles.input}
                    placeholderTextColor="#aaa"
                />

                <View style={styles.formTime}>
                    <Text style={styles.timeText}>Date: </Text>
                    <DateTimePicker
                        value={date}
                        mode="date"
                        is24Hour={true}
                        display="default"
                        onChange={handleDateChange}
                    />
                </View>

                <View style={styles.formTime}>
                    <Text style={styles.timeText}>Time: </Text>
                    <DateTimePicker
                        value={time}
                        mode="time"
                        is24Hour={true}
                        display="default"
                        onChange={handleTimeChange}
                    />
                </View>

                {/* Button to Add Event */}
                <TouchableOpacity style={styles.addButton} onPress={handleAddEvent} activeOpacity={0.8}>
                    <Text style={styles.addButtonText}>Add Event</Text>
                </TouchableOpacity>
            </View>

            {/* Calendar Section */}
            <Calendar
<<<<<<< Updated upstream
                onDayPress={day => setSelectedDate(day.dateString)}
                markedDates={{
                    ...markedDates,
                    ...(selectedDate ? { [selectedDate]: { selected: true, marked: true, selectedColor: '#ebc034' } } : {}),
                }}
                style={styles.calendar}
                theme={{
                    selectedDayBackgroundColor: '#ebc034',
                    todayTextColor: '#ebc034',
                    dotColor: '#ebc034',
                    arrowColor: '#ebc034',
                }}
=======
                current={date.toISOString().split('T')[0]} 
                minDate={'2022-05-10'}
                onDayPress={(day) => {
                    console.log('selected day', day);
                    setDate(new Date(day.dateString)); 
                }}
                monthFormat={'yyyy MM'}
                markedDates={generateMarkedDates()} 
>>>>>>> Stashed changes
            />

            {/* Event List Section */}
            <Text style={styles.sectionTitle}>
                {selectedDate ? `Events for ${selectedDate}` : 'Select a date to see events'}
            </Text>

            {isLoading && (
                <Text style={styles.noEvents}>Loading events...</Text>
            )}

            {error && (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity
                        style={styles.retryButton}
                        onPress={fetchEvents}
                    >
                        <Text style={styles.retryButtonText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            )}

            {selectedDate && !isLoading && eventsForSelectedDate.length === 0 && (
                <Text style={styles.noEvents}>No events scheduled for this day.</Text>
            )}

            {eventsForSelectedDate.map((event: any) => (
                <View key={event.id} style={styles.eventCard}>
                    <View style={styles.eventHeader}>
                        <Text style={styles.eventTitle}>{event.title}</Text>
                        <TouchableOpacity onPress={() => handleDeleteEvent(event.id)}>
                            <Text style={styles.deleteButton}>×</Text>
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.eventType}>📅 Community-wide Event</Text>
                    <Text style={styles.eventTime}>⏰ {event.time}</Text>
                    <Text style={styles.eventLocation}>📍 {event.loc}</Text>
                </View>
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 20,
        backgroundColor: '#fff',
    },
<<<<<<< Updated upstream
    title: {
        fontSize: 24,
=======
    banner: {
        backgroundColor: '#ebc034', 
        paddingVertical: 20,
        alignItems: 'center',
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        marginBottom: 20,
    },
    bannerText: {
        color: 'white',
        fontSize: 18,
>>>>>>> Stashed changes
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
    },
    form: {
        marginBottom: 20,
        gap: 10,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 10,
        padding: 10,
        fontSize: 16,
        marginBottom: 10,
    },
    formTime: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    timeText: {
        fontSize: 16,
        marginRight: 10,
    },
    addButton: {
        backgroundColor: '#ebc034',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 10,
    },
    addButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    calendar: {
        marginBottom: 20,
        width: '100%',
        borderRadius: 10,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 15,
    },
    noEvents: {
        textAlign: 'center',
        color: '#666',
        marginTop: 20,
    },
    eventCard: {
        backgroundColor: '#f8f8f8',
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
        width: '100%',
    },
    eventHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 5,
    },
    eventTitle: {
        fontSize: 16,
        fontWeight: 'bold',
    },
<<<<<<< Updated upstream
    deleteButton: {
        fontSize: 24,
        color: '#ff6b6b',
        padding: 5,
    },
    eventType: {
        fontSize: 14,
        color: '#666',
        marginBottom: 5,
=======
    bottomSpacing: {
        height: 50, 
    },
    formTime: {
        flexDirection: 'row',
        gap: 10, 
>>>>>>> Stashed changes
    },
    eventTime: {
        fontSize: 14,
        color: '#666',
        marginBottom: 5,
    },
    eventLocation: {
        fontSize: 14,
        color: '#666',
    },
    errorContainer: {
        padding: 10,
        alignItems: 'center',
        backgroundColor: '#ffeeee',
        borderRadius: 10,
        marginBottom: 15,
    },
    errorText: {
        fontSize: 16,
        color: '#d32f2f',
        marginBottom: 10,
    },
    retryButton: {
        backgroundColor: '#d32f2f',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
    },
    retryButtonText: {
        color: 'white',
        fontWeight: '600',
    },
    AIButton: {
        backgroundColor: '#21B6A8',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 20,
        marginTop: 10,
        marginBottom: 20,
        height: 100,
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonSubText: {
        color: 'white',
        margin: 10
    },
    space: {
        margin: 20,
    },
    activityButton: {
        backgroundColor: '#f0f0f0',
        padding: 10,
        borderRadius: 6,
        marginVertical: 5,
        marginHorizontal: 10,
    },
    activityButtonText: {
        fontSize: 16,
        color: '#333',
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)'
    },
    modalContainer: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        alignItems: 'center',
        width: '80%',
    },
    modalText: {
        fontSize: 16,
        marginBottom: 20,
        textAlign: 'center',
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
    },
    modalButton: {
        flex: 1,
        marginHorizontal: 10,
        padding: 10,
        backgroundColor: '#21B6A8',
        borderRadius: 5,
    },
    modalButtonText: {
        color: '#fff',
        textAlign: 'center',
    }
});