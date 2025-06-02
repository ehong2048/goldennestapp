import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { supabase } from '../../../config/supabase';

interface Event {
  id: string;
  date: string;
  time: string;
  type: 'resident' | 'community';
  title: string;
  location: string;
  details?: string;
  emoji: string;
  extra1?: string;
  extra2?: string;
}

interface ResidentEvent {
  id: string;
  date: string;
  time: string;
  type: 'medication' | 'event';
  activity: string;
  location?: string;
  details?: string;
  residents?: {
    full_name: string;
  };
}

interface CommunityEvent {
  id: string;
  date: string;
  time: string;
  activity_name: string;
  location?: string;
  description?: string;
}

export default function MasterCalendar() {
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedDate, setSelectedDate] = useState('');

  // Fetch events from Supabase on mount
  useEffect(() => {
    const fetchEvents = async () => {
      // Fetch resident calendar events
      const { data: residentEvents, error: residentError } = await supabase
        .from('resident_calendars')
        .select('*, residents(full_name)');

      // Fetch community activities
      const { data: communityEvents, error: communityError } = await supabase
        .from('activities')
        .select('*');

      // Fetch extra details for resident events
      const residentCalendarIds = (residentEvents || []).map((e: any) => e.id);
      const [medsRes, visitsRes, therapiesRes] = await Promise.all([
        supabase.from('medicines').select('*').in('resident_calendar_id', residentCalendarIds),
        supabase.from('family_visits').select('*').in('resident_calendar_id', residentCalendarIds),
        supabase.from('physical_therapies').select('*').in('resident_calendar_id', residentCalendarIds),
      ]);
      const medsMap = Object.fromEntries((medsRes.data || []).map((m: any) => [m.resident_calendar_id, m]));
      const visitsMap = Object.fromEntries((visitsRes.data || []).map((v: any) => [v.resident_calendar_id, v]));
      const therapiesMap = Object.fromEntries((therapiesRes.data || []).map((t: any) => [t.resident_calendar_id, t]));

      if (residentError || communityError) {
        Alert.alert('Error fetching events', residentError?.message || communityError?.message);
        return;
      }

      // Combine and format events
      const formattedEvents: Event[] = [
        ...(residentEvents || []).map((event: any) => {
          let extra1 = '', extra2 = '';
          let displayTime = '';
          if (event.time) {
            // Format time for display (same as community events)
            const d = new Date(`${event.date}T${event.time}`);
            displayTime = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          }
          if (event.type === 'medicine' && medsMap[event.id]) {
            extra1 = `Dosage: ${medsMap[event.id].dosage || ''}`;
          } else if (event.type === 'family_visit' && visitsMap[event.id]) {
            extra1 = `Visitors: ${visitsMap[event.id].visitor_names || ''}`;
            extra2 = `Relationship: ${visitsMap[event.id].relationships || ''}`;
          } else if (event.type === 'physical_therapy' && therapiesMap[event.id]) {
            extra1 = `Therapy: ${therapiesMap[event.id].therapy_type || ''}`;
            extra2 = `Doctor: ${therapiesMap[event.id].doctor_name || ''}`;
          }
          return {
            id: event.id,
            date: event.date,
            time: displayTime,
            type: 'resident' as const,
            title: `${event.residents?.full_name || 'Unknown Resident'}: ${event.activity}`,
            location: event.location || 'Resident Room',
            details: event.details || '',
            emoji: event.type === 'medicine' ? '💊' : event.type === 'family_visit' ? '👨‍👩‍👧' : event.type === 'physical_therapy' ? '🧘' : '📅',
            extra1,
            extra2,
          };
        }),
        ...(communityEvents || []).map((event: any) => {
          // Format time for display (show only time, not date)
          let displayTime = '';
          if (event.time) {
            const d = new Date(event.time);
            displayTime = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          }
          return {
            id: event.id,
            date: event.time ? event.time.split('T')[0] : '',
            time: displayTime,
            type: 'community' as const,
            title: `Community Event: ${event.activity_name}`,
            location: event.location || 'Common Area',
            details: event.description || '',
            emoji: '🎉',
          };
        })
      ];

      setEvents(formattedEvents);
    };
    fetchEvents();
  }, []);

  // Mark dates with events
  const markedDates = events.reduce((acc: Record<string, any>, event: Event) => {
    acc[event.date] = {
      marked: true,
      dotColor: event.type === 'resident' ? '#ebc034' : '#21B6A8',
      type: event.type,
    };
    return acc;
  }, {});

  // Filter events for the selected date
  const eventsForSelectedDate = selectedDate
    ? events.filter((event: Event) => event.date === selectedDate)
    : [];

  // Remove event from Supabase and update local state
  const handleDeleteEvent = async (id: string, type: 'resident' | 'community') => {
    const table = type === 'resident' ? 'resident_calendars' : 'activities';
    const { error } = await supabase
      .from(table)
      .delete()
      .eq('id', id);
    
    if (error) {
      Alert.alert('Error deleting event', error.message);
      return;
    }
    setEvents(events.filter((event: Event) => event.id !== id));
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Master Calendar</Text>
      <Calendar
        onDayPress={(day: DateData) => setSelectedDate(day.dateString)}
        markedDates={{
          ...markedDates,
          ...(selectedDate ? { [selectedDate]: { selected: true, marked: true, selectedColor: '#21B6A8' } } : {}),
        }}
        style={styles.calendar}
        theme={{
          selectedDayBackgroundColor: '#21B6A8',
          todayTextColor: '#21B6A8',
          dotColor: '#21B6A8',
          arrowColor: '#21B6A8',
        }}
      />
      <Text style={styles.sectionTitle}>
        {selectedDate ? `Events for ${selectedDate}` : 'Select a date to see events'}
      </Text>
      {selectedDate && eventsForSelectedDate.length === 0 && (
        <Text style={styles.noEvents}>No events scheduled for this day.</Text>
      )}
      {eventsForSelectedDate.map((event: Event) => (
        <View key={event.id} style={[
          styles.eventCard,
          event.type === 'community' && styles.communityEventCard
        ]}>
          <View style={styles.eventHeader}>
            <Text style={styles.eventTitle}>{`${event.emoji} ${event.title}`}</Text>
            <TouchableOpacity onPress={() => handleDeleteEvent(event.id, event.type)}>
              <Text style={styles.deleteButton}>×</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.eventTime}>⏰ {event.time}</Text>
          <Text style={styles.eventLocation}>📍 {event.location}</Text>
          {event.extra1 && <Text style={styles.eventDetails}>{event.extra1}</Text>}
          {event.extra2 && <Text style={styles.eventDetails}>{event.extra2}</Text>}
          {event.details && (
            <Text style={styles.eventDetails}>📝 {event.details}</Text>
          )}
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
    fontStyle: 'italic',
  },
  eventCard: {
    backgroundColor: '#f8f8f8',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    width: '100%',
    borderLeftWidth: 4,
    borderLeftColor: '#ebc034',
  },
  communityEventCard: {
    borderLeftColor: '#21B6A8',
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
    flex: 1,
  },
  deleteButton: {
    fontSize: 24,
    color: '#ff6b6b',
    padding: 5,
  },
  eventTime: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  eventLocation: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  eventDetails: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
}); 