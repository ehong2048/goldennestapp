import React, { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Calendar } from 'react-native-calendars';

// Example events
const DEMO_EVENTS = [
  {
    patientName: 'David Miller',
    activity: 'Morning Walk',
    date: '2024-06-01',
    time: '09:00',
    location: 'Garden',
  },
  {
    patientName: 'Sarah Lee',
    activity: 'Medication',
    date: '2024-06-01',
    time: '10:00',
    location: 'Room 102',
  },
  {
    patientName: 'Maria Garcia',
    activity: 'Art Class',
    date: '2024-06-02',
    time: '14:00',
    location: 'Art Room',
  },
];

export default function MasterCalendar() {
  const [selectedDate, setSelectedDate] = useState('');
  const [events] = useState(DEMO_EVENTS);

  // Mark dates with events
  const markedDates = events.reduce((acc, event) => {
    acc[event.date] = { marked: true, dotColor: '#ebc034' };
    return acc;
  }, {} as Record<string, any>);

  // Filter events for the selected date
  const eventsForSelectedDate = selectedDate
    ? events.filter(event => event.date === selectedDate)
    : [];

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center', padding: 20 }}>
      <Text style={{ fontSize: 20, marginBottom: 10 }}>Master Calendar</Text>
      <Calendar
        onDayPress={day => setSelectedDate(day.dateString)}
        markedDates={{
          ...markedDates,
          ...(selectedDate ? { [selectedDate]: { selected: true, marked: true, selectedColor: '#ebc034' } } : {}),
        }}
        style={{ marginBottom: 20, width: 350 }}
      />
      <Text style={{ fontSize: 16, marginBottom: 10 }}>
        {selectedDate ? `Events for ${selectedDate}` : 'Select a date to see events'}
      </Text>
      {selectedDate && eventsForSelectedDate.length === 0 && (
        <Text>No events scheduled for this day.</Text>
      )}
      {eventsForSelectedDate.map((event, idx) => (
        <View key={idx} style={{ marginTop: 10, padding: 10, borderWidth: 1, borderColor: '#eee', borderRadius: 8, width: 300 }}>
          <Text>Patient: {event.patientName}</Text>
          <Text>Activity: {event.activity}</Text>
          <Text>Time: {event.time}</Text>
          <Text>Location: {event.location}</Text>
        </View>
      ))}
    </ScrollView>
  );
} 