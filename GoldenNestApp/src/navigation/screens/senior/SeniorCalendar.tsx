
import React, { useState, useEffect } from 'react';
import { SafeAreaView, Text, View, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { fetchTodayAgenda } from './SeniorLanding'; 
import { useRoute, useNavigation } from '@react-navigation/native';

export default function SeniorCalendar() {
  const route = useRoute();
  const navigation = useNavigation();
  const { residentCalendarId, residentActivityIds, todayDateString } = route.params as any;

  const [selectedDate, setSelectedDate] = useState(todayDateString);
  const [agendaForDate, setAgendaForDate] = useState<any[]>([]);

  useEffect(() => {
    fetchAgendaForDate(selectedDate);
  }, [selectedDate]);

  async function fetchAgendaForDate(dateString: string) {
    await fetchTodayAgenda(dateString, residentCalendarId, residentActivityIds, setAgendaForDate);
  }

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Text style={styles.backButtonText}>← Back</Text>
      </TouchableOpacity>

      <Calendar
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  backButton: {
    padding: 10,
  },
  backButtonText: {
    fontSize: 18,
    color: '#4682B4',
  },
  eventItem: {
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    paddingBottom: 10,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  eventTime: {
    fontSize: 14,
    color: '#666',
  },
  noEventsText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginTop: 20,
  },
});
