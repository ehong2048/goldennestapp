import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

type Props = {
  name: string;
};

const WelcomeBanner = ({ name }: Props) => {
  const router = useRouter();

  const todayAgenda = [
    { time: '10:00 AM', title: 'Doctor Appointment' },
    { time: '12:00 PM', title: 'Family Visit' },
    { time: '3:00 PM', title: 'Chair Yoga' },
    { time: '5:00 PM', title: 'Art Workshop' },
    { time: '8:00 PM', title: 'Music Night' },
  ];

  const suggestedEvents = ['🧘 Chair Yoga', '🎨 Art Workshop', '🎵 Music Night'];

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>🌷 Welcome, {name}!</Text>

      <Text style={styles.sectionTitle}>📅 Today's Agenda</Text>
      {todayAgenda.map((event, index) => (
        <Text key={index} style={styles.item}>
          🕒 {event.time} — {event.title}
        </Text>
      ))}

      

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push('/(tabs)/calendar')}
      >
        <Text style={styles.buttonText}>📆 View Full Calendar</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.emergencyButton}>
        <Text style={styles.emergencyText}>🚨 Emergency Contact</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  greeting: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#4B0082',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    marginTop: 16,
    marginBottom: 8,
    fontWeight: '600',
    color: '#333',
  },
  item: {
    fontSize: 16,
    marginBottom: 4,
    color: '#444',
  },
  button: {
    backgroundColor: '#4682B4',
    marginTop: 20,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  emergencyButton: {
    backgroundColor: '#B22222',
    marginTop: 12,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  emergencyText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default WelcomeBanner;

