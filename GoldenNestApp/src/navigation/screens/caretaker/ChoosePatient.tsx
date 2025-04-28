import React, { useState } from 'react';
import { View, Text, TextInput, Button, ScrollView, TouchableOpacity, Alert } from 'react-native';

export default function ChoosePatient() {
  const [patients, setPatients] = useState([
    { id: '1', name: 'David Miller' },
    { id: '2', name: 'Sarah Lee' },
    { id: '3', name: 'Maria Garcia' },
  ]);
  const [newPatientName, setNewPatientName] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(patients[0]?.id || '');
  const [type, setType] = useState<'event' | 'medication'>('event');
  const [activity, setActivity] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');

  const handleAddPatient = () => {
    if (!newPatientName.trim()) {
      Alert.alert('Please enter a name');
      return;
    }
    const newId = (patients.length + 1).toString();
    setPatients([...patients, { id: newId, name: newPatientName.trim() }]);
    setNewPatientName('');
    setSelectedPatient(newId);
  };

  const handleAssign = () => {
    if (!selectedPatient || !activity || !date || !time || !location) {
      Alert.alert('Please fill out all fields');
      return;
    }
    setActivity('');
    setDate('');
    setTime('');
    setLocation('');
    Alert.alert('Success', `${type === 'event' ? 'Event' : 'Medication'} assigned!`);
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center', padding: 20 }}>
      <Text style={{ fontSize: 20, marginBottom: 10 }}>Add or Select Patient</Text>
      <View style={{ flexDirection: 'row', marginBottom: 10 }}>
        <TextInput
          placeholder="New patient name"
          value={newPatientName}
          onChangeText={setNewPatientName}
          style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 8, width: 180, marginRight: 10 }}
        />
        <Button title="Add Patient" onPress={handleAddPatient} />
      </View>
      <View style={{ flexDirection: 'row', marginBottom: 20 }}>
        {patients.map((patient) => (
          <TouchableOpacity
            key={patient.id}
            onPress={() => setSelectedPatient(patient.id)}
            style={{
              backgroundColor: selectedPatient === patient.id ? '#ebc034' : '#eee',
              padding: 10,
              borderRadius: 8,
              marginHorizontal: 5,
            }}
          >
            <Text style={{ color: selectedPatient === patient.id ? 'white' : 'black' }}>
              {patient.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={{ flexDirection: 'row', marginBottom: 10 }}>
        <TouchableOpacity
          onPress={() => setType('event')}
          style={{
            backgroundColor: type === 'event' ? '#ebc034' : '#eee',
            padding: 10,
            borderRadius: 8,
            marginRight: 10,
          }}
        >
          <Text style={{ color: type === 'event' ? 'white' : 'black' }}>Event</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setType('medication')}
          style={{
            backgroundColor: type === 'medication' ? '#ebc034' : '#eee',
            padding: 10,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: type === 'medication' ? 'white' : 'black' }}>Medication</Text>
        </TouchableOpacity>
      </View>
      <TextInput
        placeholder={type === 'event' ? 'Event Name' : 'Medication Name'}
        value={activity}
        onChangeText={setActivity}
        style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 8, width: 250, marginTop: 10 }}
      />
      <TextInput
        placeholder="Date (YYYY-MM-DD)"
        value={date}
        onChangeText={setDate}
        style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 8, width: 250, marginTop: 10 }}
      />
      <TextInput
        placeholder="Time (e.g. 14:00)"
        value={time}
        onChangeText={setTime}
        style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 8, width: 250, marginTop: 10 }}
      />
      <TextInput
        placeholder="Location"
        value={location}
        onChangeText={setLocation}
        style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 8, width: 250, marginTop: 10 }}
      />
      <Button title="Assign" onPress={handleAssign} />
    </ScrollView>
  );
} 