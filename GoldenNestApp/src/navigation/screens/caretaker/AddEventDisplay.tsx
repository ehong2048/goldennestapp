import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, Button, ScrollView } from 'react-native';
import { Calendar } from 'react-native-calendars';
import DateTimePicker from '@react-native-community/datetimepicker';
import { TouchableOpacity } from 'react-native';

export function AddEventDisplay() {
    // States for form inputs and events
    const [title, setTitle] = useState('');
    const [date, setDate] = useState(new Date()); // Default to current date
    const [time, setTime] = useState(new Date()); // Default to current time
    const [events, setEvents] = useState<{ title: string; date: string; time: string }[]>([]);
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

    // Handle event submission
    const handleAddEvent = () => {
        if (title && date && time) {
            const formattedDate = date.toISOString().split('T')[0]; // Format date as YYYY-MM-DD
            const formattedTime = formatTime(time); // Format time

            setEvents([...events, { title, date: formattedDate, time: formattedTime }]);
            setTitle('');
            setDate(new Date()); // Reset date after submission
            setTime(new Date()); // Reset time after submission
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

            {/* Event List */}
            <View style={styles.eventList}>
                <Text style={styles.sectionHeader}>Upcoming Events</Text>
                {events.length > 0 ? (
                    events.map((event: { date: any; time: any; title: any; }, index: any) => (
                        <View key={index} style={styles.eventItem}>
                            <Text style={styles.eventText}>Day: {event.date}</Text>
                            <Text style={styles.eventText}>Time: {event.time}</Text>
                            <Text style={styles.eventTitle}>{event.title}</Text>
                        </View>
                    ))
                ) : (
                    <Text style={styles.eventText}>No events added yet!</Text>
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
    }
});
