import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TextInput, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { Calendar } from 'react-native-calendars';
import DateTimePicker from '@react-native-community/datetimepicker';
import { supabase } from '../../../../config/supabaseClient';

export function AddEventDisplay() {
    // States for form inputs and events
    const [title, setTitle] = useState('');
    const [location, setLoc] = useState('');
    const [date, setDate] = useState(new Date()); // Default to current date
    const [time, setTime] = useState(new Date()); // Default to current time
    const [events, setEvents] = useState<{ title: string; date: string; time: string; loc: string }[]>([]);
    const [selectedDate, setSelectedDate] = useState(''); // Track selected date on calendar
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Format Time: Ex) 4:40 PM
    const formatTime = (time: Date) => {
        const options: Intl.DateTimeFormatOptions = {
            hour: 'numeric',
            minute: 'numeric',
            hour12: true,
        };
        return new Intl.DateTimeFormat('en-US', options).format(time);
    };

    // Function to fetch events from Supabase database
    const fetchEvents = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const nowIso = new Date().toISOString();

            // Query Supabase for activities
            const { data, error } = await supabase
                .from('activities')
                .select('id, activity_name, time, location')
                .eq('caretaker_id', '8d31e080-6afc-4512-8c26-b640fc0e7d3c')
                .gte('time', nowIso) // Only fetch future events
                .order('time', { ascending: true });

            if (error) throw error;

            if (data) {
                // Format the events data for our UI
                const formattedEvents = data.map(item => {
                    const eventDate = new Date(item.time);
                    return {
                        id: item.id,
                        title: item.activity_name,
                        date: eventDate.toISOString().split('T')[0], // YYYY-MM-DD format
                        time: formatTime(eventDate),
                        loc: item.location || 'Common Area'
                    };
                });

                // Update state with fetched events
                setEvents(formattedEvents);
            }
        } catch (err) {
            console.error("Error fetching events:", err);
            setError("Failed to load events. Please try again later.");
        } finally {
            setIsLoading(false);
        }
    };
    
    // Set up initial data fetch and real-time subscription
    useEffect(() => {
        // Fetch events when component mounts
        fetchEvents();

        // Set up real-time subscription for database changes
        const subscription = supabase
            .channel('activities-changes')
            .on(
                'postgres_changes',
                {
                    event: '*', // Listen for all events (insert, update, delete)
                    schema: 'public',
                    table: 'activities',
                    filter: `caretaker_id=eq.8d31e080-6afc-4512-8c26-b640fc0e7d3c`
                },
                (payload) => {
                    console.log('Change received!', payload);
                    fetchEvents(); // Refresh events when database changes
                }
            )
            .subscribe();

        // Clean up subscription when component unmounts
        return () => {
            subscription.unsubscribe();
        };
    }, []);

    // Handle event submission
    const handleAddEvent = async () => {
        if (title && date && time && location) {
            const isoDate = date.toISOString().split('T')[0]; // e.g., 2025-05-02

            // Combine date and time into one Date object
            const combinedDateTime = new Date(
                date.getFullYear(),
                date.getMonth(),
                date.getDate(),
                time.getHours(),
                time.getMinutes()
            );

            const isoDateTime = combinedDateTime.toISOString(); // Full ISO string with date + time

            const { data, error } = await supabase.from('activities').insert([
                {
                    activity_name: title,
                    time: isoDateTime, // now includes both date and time
                    location: location || 'Common Area',
                    caretaker_id: '8d31e080-6afc-4512-8c26-b640fc0e7d3c'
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
                // Keep the current date selection active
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

    // Handle date picker change
    const handleDateChange = (event: any, selectedDate: Date | undefined) => {
        if (selectedDate) {
            setDate(selectedDate); // Update the date state
        }
    };

    // Handle time picker change
    const handleTimeChange = (event: any, selectedTime: Date | undefined) => {
        if (selectedTime) {
            setTime(selectedTime); // Update the time state
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            {/* Header */}
            <Text style={styles.title}>Add Community-wide Event</Text>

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
    title: {
        fontSize: 24,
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
    deleteButton: {
        fontSize: 24,
        color: '#ff6b6b',
        padding: 5,
    },
    eventType: {
        fontSize: 14,
        color: '#666',
        marginBottom: 5,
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
});