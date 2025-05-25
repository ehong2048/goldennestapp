import React, { useState, useEffect } from 'react';
import { SafeAreaView, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useRoute, useNavigation } from '@react-navigation/native';
import { supabase } from '../../../../config/supabaseClient';
import { styles } from './SeniorLanding.styles';

export default function SeniorCalendar() {
  const navigation = useNavigation();
  const route = useRoute();
  const { residentCalendarIds, todayDateString, residentId } = route.params as any;

  const [selectedDate, setSelectedDate] = useState(todayDateString);
  const [agendaForDate, setAgendaForDate] = useState<any[]>([]);

  useEffect(() => {
    if (residentId) {
      fetchAgendaForDate(selectedDate);
    }
  }, [selectedDate, residentId]);

  // Converts UTC time to local date string like "2025-05-21"
  function isSameLocalDate(date: Date, targetDateStr: string) {
    const localDate = date.toLocaleDateString('en-CA'); // "YYYY-MM-DD"
    return localDate === targetDateStr;
  }

  async function fetchAgendaForDate(dateString: string) {
    // Get all activity_ids signed up by this resident
    const { data: signupRows, error: signupError } = await supabase
      .from('resident_activity_signups')
      .select('activity_id')
      .eq('resident_id', residentId);

    if (signupError) {
      console.error("Failed to fetch signups:", signupError);
      return;
    }

    const activityIds = signupRows?.map((row) => row.activity_id) ?? [];

    const [medicationsRes, therapiesRes, visitsRes, activitiesRes] = await Promise.all([
      supabase.from('medicines').select('*').in('resident_calendar_id', residentCalendarIds),
      supabase.from('physical_therapies').select('*').in('resident_calendar_id', residentCalendarIds),
      supabase.from('family_visits').select('*').in('resident_calendar_id', residentCalendarIds),
      supabase.from('activities').select('*').in('id', activityIds),
    ]);

    if (medicationsRes.error || therapiesRes.error || visitsRes.error || activitiesRes.error) {
      console.error("Error fetching calendar data:", medicationsRes.error, therapiesRes.error, visitsRes.error, activitiesRes.error);
      return;
    }

    const allEvents = [
      ...(medicationsRes.data ?? []).map((med) => ({
        name: med.medication_name,
        time: new Date(med.time),
        location: med.location || "Resident Room",
        emoji: "💊",
      })),
      ...(therapiesRes.data ?? []).map((therapy) => ({
        name: therapy.therapy_type,
        time: new Date(therapy.time),
        location: therapy.location || "Therapy Room",
        emoji: "🧘",
      })),
      ...(visitsRes.data ?? []).map((visit) => ({
        name: `Visit: ${visit.relationships}`,
        time: new Date(visit.time),
        location: visit.location || "Lobby",
        emoji: "👨‍👩‍👧",
      })),
      ...(activitiesRes.data ?? []).map((activity) => ({
        name: activity.activity_name,
        time: new Date(activity.time),
        location: activity.location || "Common Area",
        emoji: "🎉",
      })),
    ];

    const filteredEvents = allEvents.filter((event) =>
      isSameLocalDate(event.time, dateString)
    );

    filteredEvents.sort((a, b) => a.time.getTime() - b.time.getTime());

    const formattedEvents = filteredEvents.map((event) => ({
      ...event,
      time: event.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }));

    setAgendaForDate(formattedEvents);
  }

  return (
    <SafeAreaView style={styles.container2}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Text style={styles.backButtonText}>← Back</Text>
      </TouchableOpacity>

      <Calendar
        style={styles.calendar}
        onDayPress={(day) => {
          setSelectedDate(day.dateString);
        }}
        markedDates={{
          [selectedDate]: { selected: true, marked: true, selectedColor: '#4682B4' },
        }}
      />

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        {agendaForDate.length > 0 ? (
          agendaForDate.map((event, index) => (
            <View key={index} style={styles.eventItem}>
              <Text style={styles.eventTitle}>{`${event.emoji} ${event.name}`}</Text>
              <Text style={styles.eventTime}>{event.time} at {event.location}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.noEventsText}>No events for this date.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
