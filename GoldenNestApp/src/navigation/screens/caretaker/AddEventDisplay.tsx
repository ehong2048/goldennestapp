import React, { useState, useEffect} from 'react';
import { StyleSheet, View, Text, TextInput, Button, ScrollView } from 'react-native';
import { Calendar } from 'react-native-calendars';
import DateTimePicker from '@react-native-community/datetimepicker';
import { TouchableOpacity } from 'react-native';
import { supabase } from '../../../../config/supabaseClient';

export function AddEventDisplay() {
    // States for form inputs and events
    const [title, setTitle] = useState('');
    const [location, setLoc] = useState('');
    const [date, setDate] = useState(new Date()); // Default to current date
    const [time, setTime] = useState(new Date()); // Default to current time
    const [events, setEvents] = useState<{ title: string; date: string; time: string; loc: string }[]>([]);
    const [showDatePicker, setShowDatePicker] = useState(false); // For date picker visibility
    const [showTimePicker, setShowTimePicker] = useState(false); // For time picker visibility

    // Format Date: Ex) Monday, Jan 10, 2025
    const formatDate = (date: Date) => {
        const options: Intl.DateTimeFormatOptions = {
            weekday: 'long',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        };
        return new Intl.DateTimeFormat('en-US', options).format(date);
    };

    // Format Time: Ex) Time: 4:40 PM
    const formatTime = (time: Date) => {
        const options: Intl.DateTimeFormatOptions = {
            hour: 'numeric',
            minute: 'numeric',
            hour12: true,
        };
        return new Intl.DateTimeFormat('en-US', options).format(time);
    };


    // implement fetch events:

    // State to track loading state and errors
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Function to fetch events from Supabase database
    const fetchEvents = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const nowIso = new Date().toISOString();

            // Query Supabase for activities
            const { data, error } = await supabase
                .from('activities')
                .select('activity_name, time, location')
                .eq('caretaker_id', '8d31e080-6afc-4512-8c26-b640fc0e7d3c')
                .gte('time', nowIso) // Only fetch future events
                .order('time', { ascending: true });

            if (error) throw error;

            if (data) {
                // Format the events data for our UI
                const formattedEvents = data.map(item => {
                    const eventDate = new Date(item.time);
                    return {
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
            const isoTime = time.toISOString(); // Full ISO timestamp

            // Combine date and time into one Date object
            const combinedDateTime = new Date(
                date.getFullYear(),
                date.getMonth(),
                date.getDate(),
                time.getHours(),
                time.getMinutes()
            );

            const isoDateTime = combinedDateTime.toISOString(); // Full ISO string with date + time
            console.log("Date:", isoDateTime);

            const { data, error } = await supabase.from('activities').insert([
                {
                    activity_name: title,
                    time: isoDateTime, // now includes both date and time
                    location: location || 'Common Area',
                    caretaker_id: '8d31e080-6afc-4512-8c26-b640fc0e7d3c'
                }
            ]);

            if (error) {
                console.error("Error inserting event:", error);
            } else {
                console.log("Event added:", data);
                setEvents([...events, { title, date: isoDate, time: formatTime(time), loc: location }]);
                setTitle('');
                setDate(new Date());
                setTime(new Date());

                 // Fetch updated events (instead of manually updating the events array)
                await fetchEvents();
                // Show success message (optional)
                console.log("Event added successfully!");
            }
        }
    };

    // Generate marked dates for the calendar
    const generateMarkedDates = () => {
        const markedDates: { [key: string]: { marked: boolean; dotColor: string } } = {};
        events.forEach((event: { date: string | number; }) => {
            markedDates[event.date] = {
                marked: true,
                dotColor: 'red', // Customize the event marker color
            };
        });
        return markedDates;
    };

    // Handle date picker change
    const handleDateChange = (event: any, selectedDate: Date | undefined) => {
        setShowDatePicker(false);
        if (selectedDate) {
            setDate(selectedDate); // Update the date state
        }
    };

    // Handle time picker change
    const handleTimeChange = (event: any, selectedTime: Date | undefined) => {
        setShowTimePicker(false);
        if (selectedTime) {
            setTime(selectedTime); // Update the time state
        }
    };

    return (
        <ScrollView style={styles.container}>
            {/* Banner */}
            <View style={styles.banner}>
                <Text style={styles.bannerText}>Add an Event to Calendar</Text>
            </View>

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
                <TouchableOpacity style={styles.customButton} onPress={handleAddEvent} activeOpacity={0.8}>
                    <Text style={styles.customButtonText}>Add Event</Text>
                </TouchableOpacity>
            </View>

            <Calendar
                current={date.toISOString().split('T')[0]} // Display the selected date
                minDate={'2022-05-10'}
                onDayPress={(day) => {
                    console.log('selected day', day);
                    setDate(new Date(day.dateString)); // Update selected date
                }}
                monthFormat={'yyyy MM'}
                markedDates={generateMarkedDates()} // Pass marked dates to display on the calendar
            />
            
            {/* Showing Loading and Error States */}

            {isLoading && (
                <View style={styles.loadingContainer}>
                    <Text style={styles.loadingText}>Loading events...</Text>
                </View>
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

            {/* Event List */}
            {/* <View style={styles.eventList}>
                <Text style={styles.sectionHeader}>Upcoming Events</Text>
                {events.length > 0 ? (
                    events.map((event: { date: any; time: any; title: any; loc: any; }, index: any) => (
                        <View key={index} style={styles.eventItem}>
                            <Text style={styles.eventText}>Day: {event.date}</Text>
                            <Text style={styles.eventText}>Location: {event.loc}</Text>
                            <Text style={styles.eventText}>Time: {event.time}</Text>
                            <Text style={styles.eventTitle}>{event.title}</Text>
                        </View>
                    ))
                ) : (
                    <Text style={styles.eventText}>No events added yet!</Text>
                )}
            </View> */}

            {/* Event List */}
            <View style={styles.eventList}>
                <Text style={styles.sectionHeader}>Upcoming Events</Text>
                
                {isLoading ? (
                    <View style={styles.centerContent}>
                        <Text>Loading events...</Text>
                    </View>
                ) : error ? (
                    <View style={styles.centerContent}>
                        <Text style={styles.errorText}>{error}</Text>
                        <TouchableOpacity style={styles.retryButton} onPress={fetchEvents}>
                            <Text style={styles.retryButtonText}>Retry</Text>
                        </TouchableOpacity>
                    </View>
                ) : events.length > 0 ? (
                    events.map((event, index) => (
                        <View key={index} style={styles.eventItem}>
                            <Text style={styles.eventTitle}>{event.title}</Text>
                            <Text style={styles.eventText}>Date: {event.date}</Text>
                            <Text style={styles.eventText}>Time: {event.time}</Text>
                            <Text style={styles.eventText}>Location: {event.loc}</Text>
                        </View>
                    ))
                ) : (
                    <View style={styles.centerContent}>
                        <Text style={styles.noEventsText}>No upcoming events</Text>
                    </View>
                )}
            </View>
            <View style={styles.bottomSpacing} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 16,
        backgroundColor: 'white',
    },
    banner: {
        backgroundColor: '#ebc034', // dark gold
        paddingVertical: 20,
        alignItems: 'center',
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        marginBottom: 20,
    },
    bannerText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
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
    },
    calendarContainer: {
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 10,
        overflow: 'hidden',
    },
    eventList: {
        flex: 1,
        marginTop: 20
    },
    sectionHeader: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    eventItem: {
        backgroundColor: '#f3f3f3',
        padding: 10,
        borderRadius: 10,
        marginBottom: 8,
    },
    eventText: {
        fontSize: 14,
        color: '#333',
    },
    eventTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    bottomSpacing: {
        height: 50, // Add extra space at the bottom for scrolling
    },
    formTime: {
        flexDirection: 'row',
        gap: 10, // spacing between items
    },
    timeText: {
        paddingTop: 5,
        justifyContent: 'center',
        fontSize: 16,
    },
    customButton: {
        backgroundColor: '#4A90E2',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 25,
        alignItems: 'center',
        marginTop: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 4,
    },
    customButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },

    loadingContainer: {
        padding: 20,
        alignItems: 'center',
    },
    loadingText: {
        fontSize: 16,
        color: '#666',
    },
    errorContainer: {
        padding: 20,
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
    centerContent: {
        alignItems: 'center',
        padding: 20,
    },
    noEventsText: {
        fontSize: 16,
        color: '#666',
        fontStyle: 'italic',
    },
});
