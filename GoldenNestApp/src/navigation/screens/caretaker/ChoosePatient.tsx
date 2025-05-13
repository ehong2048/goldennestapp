import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { supabase } from '../../../config/supabase';

export default function ChoosePatient() {
  const [patients, setPatients] = useState<any[]>([]);
  const [newPatientName, setNewPatientName] = useState('');
  const [selectedPatient, setSelectedPatient] = useState('');
  const [type, setType] = useState('event');
  const [activity, setActivity] = useState('');
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [location, setLocation] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  useEffect(() => {
    const fetchPatients = async () => {
      const { data, error } = await supabase
        .from('residents')
        .select('full_name, resident_id');
      if (error) {
        Alert.alert('Error fetching patients', error.message);
      } else if (data) {
        setPatients(data);
        if (data.length > 0) setSelectedPatient(data[0].resident_id);
      }
    };
    fetchPatients();
  }, []);

  const handleAddPatient = async () => {
    if (!newPatientName.trim()) {
      Alert.alert('Please enter a name');
      return;
    }
    const { data, error } = await supabase
      .from('residents')
      .insert([{ full_name: newPatientName.trim() }])
      .select();
    if (error) {
      Alert.alert('Error adding patient', error.message);
      return;
    }
    if (data && data.length > 0) {
      setPatients([...patients, data[0]]);
      setNewPatientName('');
      setSelectedPatient(data[0].resident_id);
    }
  };

  const handleAssign = async () => {
    if (!selectedPatient || !activity || !location) {
      Alert.alert('Please fill out all fields');
      return;
    }
    const selectedPatientObj = patients.find((p) => p.resident_id === selectedPatient);
    if (!selectedPatientObj) return;
    const formattedDate = date.toISOString().split('T')[0];
    const formattedTime = time.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
    const { error } = await supabase.from('resident_calendars').insert([
      {
        resident_id: selectedPatientObj.resident_id,
        type,
        activity,
        date: formattedDate,
        time: formattedTime,
        location,
      },
    ]);
    if (error) {
      Alert.alert('Error assigning event', error.message);
      return;
    }
    setActivity('');
    setLocation('');
    Alert.alert('Success', `${type === 'event' ? 'Event' : 'Medication'} assigned!`);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Add or Select Patient</Text>
      
      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Enter new patient name"
          value={newPatientName}
          onChangeText={setNewPatientName}
          style={styles.input}
        />
        <Button title="Add Patient" onPress={handleAddPatient} />
      </View>

      <Text style={styles.sectionTitle}>Select Patient</Text>
      <View style={styles.patientList}>
        {patients.map((patient) => (
          <TouchableOpacity
            key={patient.full_name}
            onPress={() => setSelectedPatient(patient.resident_id)}
            style={[
              styles.patientButton,
              selectedPatient === patient.resident_id && styles.selectedPatient
            ]}
          >
            <Text style={[
              styles.patientText,
              selectedPatient === patient.resident_id && styles.selectedPatientText
            ]}>
              {patient.full_name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Select Type</Text>
      <View style={styles.typeContainer}>
        <TouchableOpacity
          onPress={() => setType('event')}
          style={[styles.typeButton, type === 'event' && styles.selectedType]}
        >
          <Text style={[styles.typeText, type === 'event' && styles.selectedTypeText]}>Event</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setType('medication')}
          style={[styles.typeButton, type === 'medication' && styles.selectedType]}
        >
          <Text style={[styles.typeText, type === 'medication' && styles.selectedTypeText]}>Medication</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Event Details</Text>
      <TextInput
        placeholder={type === 'event' ? 'Enter event name (e.g., Morning Walk)' : 'Enter medication name'}
        value={activity}
        onChangeText={setActivity}
        style={styles.input}
      />

      <Text style={styles.sectionTitle}>Date, Time, Location</Text>
      <TouchableOpacity
        style={styles.dateTimeButton}
        onPress={() => setShowDatePicker(true)}
      >
        <Text>Select Date: {date.toLocaleDateString()}</Text>
      </TouchableOpacity>
      {showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) setDate(selectedDate);
          }}
        />
      )}

      <TouchableOpacity
        style={styles.dateTimeButton}
        onPress={() => setShowTimePicker(true)}
      >
        <Text>Select Time: {time.toLocaleTimeString()}</Text>
      </TouchableOpacity>
      {showTimePicker && (
        <DateTimePicker
          value={time}
          mode="time"
          onChange={(event, selectedTime) => {
            setShowTimePicker(false);
            if (selectedTime) setTime(selectedTime);
          }}
        />
      )}

      <TextInput
        placeholder="Enter location (e.g., Room 102, Garden)"
        value={location}
        onChangeText={setLocation}
        style={styles.input}
      />

      <Button title="Assign" onPress={handleAssign} />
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    flex: 1,
    marginRight: 10,
  },
  patientList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  patientButton: {
    backgroundColor: '#eee',
    padding: 12,
    borderRadius: 8,
    margin: 5,
  },
  selectedPatient: {
    backgroundColor: '#ebc034',
  },
  patientText: {
    color: '#000',
  },
  selectedPatientText: {
    color: '#fff',
  },
  typeContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  typeButton: {
    backgroundColor: '#eee',
    padding: 12,
    borderRadius: 8,
    marginRight: 10,
  },
  selectedType: {
    backgroundColor: '#ebc034',
  },
  typeText: {
    color: '#000',
  },
  selectedTypeText: {
    color: '#fff',
  },
  dateTimeButton: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
}); 