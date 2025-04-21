/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  StatusBar,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

interface Patient {
  id: number;
  name: string;
  room: string;
}

export default function App(): React.JSX.Element {
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showPatientList, setShowPatientList] = useState(false);
  const [showScheduleForm, setShowScheduleForm] = useState(false);

  // Mock patient data - in a real app, this would come from a database
  const patients: Patient[] = [
    { id: 1, name: 'John Smith', room: '101' },
    { id: 2, name: 'Mary Johnson', room: '102' },
    { id: 3, name: 'Robert Davis', room: '103' },
  ];

  const handlePatientSelect = (patient: Patient) => {
    setSelectedPatient(patient);
    setShowPatientList(false);
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => setShowPatientList(!showPatientList)}
          >
            <Text style={styles.headerButtonText}>
              {selectedPatient ? `Patient: ${selectedPatient.name}` : 'Select Patient'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => setShowScheduleForm(!showScheduleForm)}
          >
            <Text style={styles.headerButtonText}>Schedule Event</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {showPatientList && (
            <View style={styles.patientList}>
              {patients.map(patient => (
                <TouchableOpacity
                  key={patient.id}
                  style={styles.patientItem}
                  onPress={() => handlePatientSelect(patient)}
                >
                  <Text style={styles.patientName}>{patient.name}</Text>
                  <Text style={styles.patientRoom}>Room {patient.room}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {showScheduleForm && (
            <View style={styles.scheduleForm}>
              <Text style={styles.formTitle}>Schedule New Event</Text>
              <Text style={styles.formSubtitle}>
                {selectedPatient ? `For: ${selectedPatient.name}` : 'Please select a patient first'}
              </Text>
              {/* Event scheduling form would go here */}
            </View>
          )}

          {selectedPatient && !showPatientList && !showScheduleForm && (
            <View style={styles.patientInfo}>
              <Text style={styles.patientInfoTitle}>Current Patient</Text>
              <Text style={styles.patientInfoName}>{selectedPatient.name}</Text>
              <Text style={styles.patientInfoRoom}>Room {selectedPatient.room}</Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerButton: {
    backgroundColor: '#4a90e2',
    padding: 10,
    borderRadius: 8,
    minWidth: 120,
    alignItems: 'center',
  },
  headerButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 15,
  },
  patientList: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
  },
  patientItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  patientName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  patientRoom: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  scheduleForm: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    marginBottom: 15,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  formSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  patientInfo: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
  },
  patientInfoTitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 10,
  },
  patientInfoName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  patientInfoRoom: {
    fontSize: 16,
    color: '#666',
  },
});
