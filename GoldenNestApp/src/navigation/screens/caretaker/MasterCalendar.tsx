import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { supabase } from '../../../config/supabase';

export default function MasterCalendar() {
  const [events, setEvents] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState('');

  // Fetch events from Supabase on mount
  useEffect(() => {
    const fetchEvents = async () => {
      const { data, error } = await supabase
        .from('resident_calendars')
        .select('*, residents(full_name)');
      if (error) {
        Alert.alert('Error fetching events', error.message);
      } else if (data) {
        setEvents(data);
      }
    };
    fetchEvents();
  }, []);

  // Mark dates with events
  const markedDates = events.reduce((acc, event) => {
    acc[event.date] = {
      marked: true,
      dotColor: event.type === 'medication' ? '#ff6b6b' : '#ebc034',
      type: event.type,
    };
    return acc;
  }, {} as Record<string, any>);

  // Filter events for the selected date
  const eventsForSelectedDate = selectedDate
    ? events.filter((event) => event.date === selectedDate)
    : [];

  // Remove event from Supabase and update local state
  const handleDeleteEvent = async (id: string) => {
    const { error } = await supabase
      .from('resident_calendars')
      .delete()
      .eq('id', id);
    if (error) {
      Alert.alert('Error deleting event', error.message);
      return;
    }
    setEvents(events.filter((event) => event.id !== id));
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Master Calendar</Text>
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
      <Text style={styles.sectionTitle}>
        {selectedDate ? `Events for ${selectedDate}` : 'Select a date to see events'}
      </Text>
      {selectedDate && eventsForSelectedDate.length === 0 && (
        <Text style={styles.noEvents}>No events scheduled for this day.</Text>
      )}
      {eventsForSelectedDate.map((event) => (
        <View key={event.id} style={styles.eventCard}>
          <View style={styles.eventHeader}>
            <Text style={styles.patientName}>{event.residents?.full_name || event.resident_id}</Text>
            <TouchableOpacity onPress={() => handleDeleteEvent(event.id)}>
              <Text style={styles.deleteButton}>×</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.eventType}>
            {event.type === 'medication' ? '💊 Medication' : '📅 Event'}: {event.activity}
          </Text>
          <Text style={styles.eventTime}>⏰ {event.time}</Text>
          <Text style={styles.eventLocation}>📍 {event.location}</Text>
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
  patientName: {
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
}); 