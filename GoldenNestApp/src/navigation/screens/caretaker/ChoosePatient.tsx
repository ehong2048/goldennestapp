import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, Platform, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { supabase } from '../../../config/supabase';
import { fetchCaretakerId_byUserId } from '../../../utils/supabaseUtils';
import { useAuth } from '../../../context/AuthContext';
import DropDownPicker from 'react-native-dropdown-picker';
import { KeyboardAwareFlatList } from 'react-native-keyboard-aware-scroll-view';

export default function ChoosePatient() {
  const { user } = useAuth();
  const userId = user?.id;

  const [patients, setPatients] = useState<any[]>([]);
  // const [newPatientName, setNewPatientName] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [eventType, setEventType] = useState<'medicine' | 'family_visit' | 'physical_therapy'>('medicine');
  const [medicationName, setMedicationName] = useState('');
  const [dosage, setDosage] = useState('');
  const [visitorNames, setVisitorNames] = useState('');
  const [relationship, setRelationship] = useState('');
  const [therapyType, setTherapyType] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [location, setLocation] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [caretakerId, setCaretakerId] = useState<string | null>(null);
  const [notes, setNotes] = useState('');

  // for dropdown search feature of Select Patient
  const [open, setOpen] = useState(false);
  const [dropdownItems, setDropdownItems] = useState<any[]>([]);

  useEffect(() => {
    const fetchPatients = async () => {
      const { data, error } = await supabase
        .from('residents')
        .select('full_name, resident_id');
      if (error) {
        Alert.alert('Error fetching patients', error.message);
      } else if (data) {
        setPatients(data);
        setDropdownItems(data.map((patient: any) => ({
          label: patient.full_name,
          value: patient.resident_id,
        })));
        // if (data.length > 0) setSelectedPatient(data[0].resident_id);
      }
    };
    fetchPatients();
  }, []);

  useEffect(() => {
    if (userId) {
      fetchCaretakerId_byUserId(userId, setCaretakerId);
    }
  }, [userId]);

  // COMMENTED OUT: Removed functionality to add patient because patients sign up
  // on their own in the resident flow. Including both flows is redundant.

  // const handleAddPatient = async () => {
  //   if (!newPatientName.trim()) {
  //     Alert.alert('Please enter a name');
  //     return;
  //   }
  //   const { data, error } = await supabase
  //     .from('residents')
  //     .insert([{ full_name: newPatientName.trim() }])
  //     .select();
  //   if (error) {
  //     Alert.alert('Error adding patient', error.message);
  //     return;
  //   }
  //   if (data && data.length > 0) {
  //     setPatients([...patients, data[0]]);
  //     setNewPatientName('');
  //     setSelectedPatient(data[0].resident_id);
  //     if (caretakerId) {
  //       const { error: assignError } = await supabase
  //         .from('resident_caretaker_assignments')
  //         .insert([{ resident_id: data[0].resident_id, caretaker_id: caretakerId }]);
  //       if (assignError) {
  //         Alert.alert('Error assigning caretaker', assignError.message);
  //       }
  //     }
  //   }
  // };

  const handleAssign = async () => {
    if (!selectedPatient || (eventType === 'medicine' && (!medicationName || !dosage || !location))) {
      Alert.alert('Please fill out all required fields');
      return;
    }
    const selectedPatientObj = patients.find((p: any) => p.resident_id === selectedPatient);
    if (!selectedPatientObj) return;
    const combinedDateTime = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      time.getHours(),
      time.getMinutes()
    );
    const isoDateTime = combinedDateTime.toISOString();

    const residentCalendarRes = await supabase
          .from('resident_calendars')
          .select('id')
          .eq('resident_id', selectedPatientObj.resident_id);
    if (!residentCalendarRes.data || residentCalendarRes.data.length === 0) {
      Alert.alert('No calendar found for resident:', selectedPatientObj.resident_id);
      return;
    }
    const resident_calendar_id = residentCalendarRes.data[0].id;

    let eventError = null;
    if (eventType === 'medicine') {
      const { error: medError } = await supabase.from('medicines').insert([
        {
          resident_calendar_id,
          medication_name: medicationName,
          dosage,
          location,
          notes,
          caretaker_id: caretakerId,
          time: isoDateTime,
        },
      ]);
      eventError = medError;
    } else if (eventType === 'family_visit') {
      const { error: visitError } = await supabase.from('family_visits').insert([
        {
          resident_calendar_id,
          visitor_names: visitorNames,
          relationships: relationship,
          notes,
          time: isoDateTime,
          caretaker_id: caretakerId,
          location,
        },
      ]);
      eventError = visitError;
    } else if (eventType === 'physical_therapy') {
      const { error: therapyError } = await supabase.from('physical_therapies').insert([
        {
          resident_calendar_id,
          therapy_type: therapyType,
          doctor_name: doctorName,
          notes,
          time: isoDateTime,
          caretaker_id: caretakerId,
          location,
        },
      ]);
      eventError = therapyError;
    }
    if (eventError) {
      Alert.alert('Error adding event details', eventError.message);
      return;
    }

    setMedicationName('');
    setDosage('');
    setVisitorNames('');
    setRelationship('');
    setTherapyType('');
    setDoctorName('');
    setLocation('');
    setNotes('');
    Alert.alert('Success', 'Event assigned!');
  };

  return (
    <KeyboardAwareFlatList
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.container}
      data={[]} // no list data, just form in header
      ListHeaderComponent={
      <View style={{ flex: 1 }}>
      {/* COMMENTED OUT: Removed functionality to add patient because patients sign up
      on their own in the resident flow. Including both flows is redundant. */}
      {/* <Text style={styles.title}>Add or Select Patient</Text>
      
      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Enter new patient name"
          value={newPatientName}
          onChangeText={setNewPatientName}
          style={styles.input}
        />
        <Button title="Add Patient" onPress={handleAddPatient} />
      </View> */}

      {/* <Text style={styles.sectionTitle}>Select Patient</Text>
      <View style={styles.patientList}>
        {patients.map((patient: any) => (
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
      </View> */}

      <Text style={styles.sectionTitle}>Select Patient</Text>
      <View style={{ zIndex: 3000, height: open ? 250 : 50 }}>
      <DropDownPicker
        open={open}
        setOpen={setOpen}
        items={dropdownItems}
        setItems={setDropdownItems}
        value={selectedPatient}
        setValue={setSelectedPatient}
        placeholder=""
        searchable={true}
        searchPlaceholder="Search patient..."
        listMode="SCROLLVIEW"
        zIndex={3000}             
        zIndexInverse={1000} 
        style={{ marginBottom: open ? 150 : 20 }}
        dropDownContainerStyle={{ zIndex: 2999 }}
      />
      </View>

      <Text style={styles.sectionTitle}>Select Event Type</Text>
      <View style={styles.typeContainer}>
        <TouchableOpacity
          onPress={() => setEventType('medicine')}
          style={[styles.typeButton, eventType === 'medicine' && styles.selectedType]}
        >
          <Text style={[styles.typeText, eventType === 'medicine' && styles.selectedTypeText]}>Medicine</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setEventType('family_visit')}
          style={[styles.typeButton, eventType === 'family_visit' && styles.selectedType]}
        >
          <Text style={[styles.typeText, eventType === 'family_visit' && styles.selectedTypeText]}>Family Visit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setEventType('physical_therapy')}
          style={[styles.typeButton, eventType === 'physical_therapy' && styles.selectedType]}
        >
          <Text style={[styles.typeText, eventType === 'physical_therapy' && styles.selectedTypeText]}>Physical Therapy</Text>
        </TouchableOpacity>
      </View>

      {eventType === 'medicine' && (
        <>
          <Text style={styles.instructions}>Please fill out the following details for the medicine event:</Text>
          <Text style={styles.sectionTitle}>Medicine Details</Text>
          <Text style={styles.fieldLabel}>Medication Name:</Text>
          <TextInput
            placeholder="Medication Name"
            value={medicationName}
            onChangeText={setMedicationName}
            style={styles.input}
          />
          <Text style={styles.fieldLabel}>Dosage:</Text>
          <TextInput
            placeholder="Dosage (e.g., 500mg)"
            value={dosage}
            onChangeText={setDosage}
            style={styles.input}
          />
          <Text style={styles.fieldLabel}>Notes (optional):</Text>
          <TextInput
            placeholder="Notes (optional)"
            value={notes}
            onChangeText={setNotes}
            style={styles.input}
          />
        </>
      )}
      {eventType === 'family_visit' && (
        <>
          <Text style={styles.instructions}>Please fill out the following details for the family visit event:</Text>
          <Text style={styles.sectionTitle}>Family Visit Details</Text>
          <Text style={styles.fieldLabel}>Visitor Names:</Text>
          <TextInput
            placeholder="Visitor Names (comma separated)"
            value={visitorNames}
            onChangeText={setVisitorNames}
            style={styles.input}
          />
          <Text style={styles.fieldLabel}>Relationship:</Text>
          <TextInput
            placeholder="Relationship (e.g., Son, Daughter)"
            value={relationship}
            onChangeText={setRelationship}
            style={styles.input}
          />
          <Text style={styles.fieldLabel}>Notes (optional):</Text>
          <TextInput
            placeholder="Notes (optional)"
            value={notes}
            onChangeText={setNotes}
            style={styles.input}
          />
        </>
      )}
      {eventType === 'physical_therapy' && (
        <>
          <Text style={styles.instructions}>Please fill out the following details for the physical therapy event:</Text>
          <Text style={styles.sectionTitle}>Physical Therapy Details</Text>
          <Text style={styles.fieldLabel}>Therapy Type:</Text>
          <TextInput
            placeholder="Therapy Type (e.g., Stretching)"
            value={therapyType}
            onChangeText={setTherapyType}
            style={styles.input}
          />
          <Text style={styles.fieldLabel}>Doctor Name:</Text>
          <TextInput
            placeholder="Doctor Name"
            value={doctorName}
            onChangeText={setDoctorName}
            style={styles.input}
          />
          <Text style={styles.fieldLabel}>Notes (optional):</Text>
          <TextInput
            placeholder="Notes (optional)"
            value={notes}
            onChangeText={setNotes}
            style={styles.input}
          />
        </>
      )}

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
          onChange={(event: any, selectedDate: Date | undefined) => {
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
          onChange={(event: any, selectedTime: Date | undefined) => {
            setShowTimePicker(false);
            if (selectedTime) setTime(selectedTime);
          }}
        />
      )}

      <Text style={styles.fieldLabel}><Text style={{fontWeight: 'bold'}}>Location:</Text></Text>
      <TextInput
        placeholder="Enter location (e.g., Room 102, Garden)"
        value={location}
        onChangeText={setLocation}
        style={styles.input}
      />

      <Button title="Assign" onPress={handleAssign} />
    </View>
    
      }
    renderItem={() => null}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#fff',
    zIndex: 0,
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
  fieldLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 2,
  },
  instructions: {
    fontSize: 15,
    fontWeight: '500',
    color: '#444',
    marginBottom: 8,
    marginTop: 8,
  },
  searchInput: {
  padding: 10,
  marginVertical: 10,
  borderWidth: 1,
  borderColor: '#ccc',
  borderRadius: 10,
  fontSize: 16,
  },
}); 