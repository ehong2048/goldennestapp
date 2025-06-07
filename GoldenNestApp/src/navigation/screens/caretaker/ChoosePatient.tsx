import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, Platform, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { supabase } from '../../../config/supabase';
import { fetchCaretakerId_byUserId } from '../../../utils/supabaseUtils';
import { useAuth } from '../../../context/AuthContext';
import DropDownPicker from 'react-native-dropdown-picker';
import { KeyboardAwareFlatList } from 'react-native-keyboard-aware-scroll-view';

// for PDF generation and sharing.
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { Asset } from 'expo-asset';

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

    // First, check if a resident calendar exists
    let residentCalendarRes = await supabase
      .from('resident_calendars')
      .select('id')
      .eq('resident_id', selectedPatientObj.resident_id);

    let resident_calendar_id;

    // If no calendar exists, create one
    if (!residentCalendarRes.data || residentCalendarRes.data.length === 0) {
      const { data: newCalendar, error: calendarError } = await supabase
        .from('resident_calendars')
        .insert([{ resident_id: selectedPatientObj.resident_id }])
        .select('id')
        .single();

      if (calendarError) {
        Alert.alert('Error creating calendar', calendarError.message);
        return;
      }
      resident_calendar_id = newCalendar.id;
    } else {
      resident_calendar_id = residentCalendarRes.data[0].id;
    }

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

// Function to get logo as base64 for PDF generation
    function formatEventDate(dateString: string) {
      const date = new Date(dateString);
      // Round to nearest half hour
      let minutes = date.getMinutes();
      if (minutes < 15) minutes = 0;
      else if (minutes < 45) minutes = 30;
      else {
        minutes = 0;
        date.setHours(date.getHours() + 1);
      }
      date.setMinutes(minutes, 0, 0);

      const options: Intl.DateTimeFormatOptions = {
        year: 'numeric', month: 'long', day: 'numeric',
        hour: 'numeric', minute: '2-digit', hour12: true,
      };
      // Remove ":00" if on the hour, else show ":30"
      let formatted = date.toLocaleString('en-US', options);
      if (minutes === 0) formatted = formatted.replace(':00', '');
      return formatted.replace(',', ' |');
    }

    function getEventCategory(event: any) {
      if (event.medication_name) return 'Medicine';
      if (event.therapy_type) return 'Physical Therapy';
      if (event.visitor_names) return 'Family Visit';
      return 'Other Event';
    }

    function getEventName(event: any) {
      return event.medication_name || event.therapy_type || event.visitor_names || 'Event';
    }
  // generating report for weekly summary
  const handleWeeklySummary = async () => {
    if (!selectedPatient) {
      Alert.alert('Please select a patient');
      return;
    }

    // Fetch patient name
    const patient = patients.find(p => p.resident_id === selectedPatient);
    const patientName = patient ? patient.full_name : 'Patient';

    // Calculate date ranges
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastWeekStart = new Date(today);
    lastWeekStart.setDate(today.getDate() - 7);

    const nextWeekEnd = new Date(today);
    nextWeekEnd.setDate(today.getDate() + 6);

    // Fetch events from your tables
    const [meds, visits, therapies] = await Promise.all([
      supabase
        .from('medicines')
        .select('*')
        .eq('resident_calendar_id', await getCalendarId(selectedPatient))
        .gte('time', lastWeekStart.toISOString())
        .lte('time', nextWeekEnd.toISOString()),
      supabase
        .from('family_visits')
        .select('*')
        .eq('resident_calendar_id', await getCalendarId(selectedPatient))
        .gte('time', lastWeekStart.toISOString())
        .lte('time', nextWeekEnd.toISOString()),
      supabase
        .from('physical_therapies')
        .select('*')
        .eq('resident_calendar_id', await getCalendarId(selectedPatient))
        .gte('time', lastWeekStart.toISOString())
        .lte('time', nextWeekEnd.toISOString()),
    ]);

    // Filter past and upcoming events
    const pastEvents: Array<{
      time: string;
      medication_name?: string;
      therapy_type?: string;
      visitor_names?: string;
    }> = [];
    const upcomingEvents: Array<{
      time: string;
      medication_name?: string;
      therapy_type?: string;
      visitor_names?: string;
    }> = [];
    const allEvents = [
      ...(meds.data || []),
      ...(visits.data || []),
      ...(therapies.data || []),
    ];

    allEvents.forEach(event => {
      const eventDate = new Date(event.time);
      if (eventDate < today) {
        pastEvents.push(event);
      } else {
        upcomingEvents.push(event);
      }
    });

      // Stylized HTML
      const html = `
        <html>
          <body style="font-family: 'Arial Rounded MT Bold', Arial, sans-serif; margin:0; padding:0; background:#f7f7f7;">
            <div style="display:flex;justify-content:center;align-items:center;background:#21B6A8;padding:48px 0 36px 0;border-radius:0 0 32px 32px;">
              <div style="
                background:rgb(219, 168, 0);
                color:rgb(14, 118, 107);
                padding: 22px 44px;
                border-radius: 40px;
                font-size: 2.4em;
                font-weight: bold;
                box-shadow: 0 4px 16px rgba(33,182,168,0.13);
                letter-spacing: 1.5px;
                text-align: center;
                border: 3px solid #fff;
              ">
                Weekly Summary for ${patientName}
              </div>
            </div>
            <div style="margin:36px 24px 24px 24px;background:#fff;border-radius:18px;box-shadow:0 2px 8px rgba(33,182,168,0.10);padding:28px;">
              <div style="background:#21B6A8;color:#fff;padding:14px 22px;border-radius:10px;font-size:1.35em;margin-bottom:22px;font-weight:bold;letter-spacing:1.2px;box-shadow:0 2px 8px rgba(33,182,168,0.10);">
                Past Week's Agenda
              </div>
              <ul style="padding-left:0;list-style:none;font-size:1.13em;">
                ${
                  pastEvents.length > 0
                    ? pastEvents.map(e =>
                        `<li style="margin-bottom:14px;padding:12px 18px;border-radius:8px;background:#f7f7f7;">
                          <span style="color:rgb(14, 118, 107);;font-weight:bold;">${formatEventDate(e.time)}</span>
                          <span style="font-weight:600; color:#222;">: ${getEventName(e)}</span>
                          <span style="color:rgb(219, 168, 0); font-weight:600;"> — ${getEventCategory(e)}</span>
                        </li>`
                      ).join('')
                    : '<li style="color:#888;">No events in the past week.</li>'
                }
              </ul>
            </div>
            <div style="margin:0 24px 36px 24px;background:#fff;border-radius:18px;box-shadow:0 2px 8px rgba(33,182,168,0.10);padding:28px;">
              <div style="background:#21B6A8;color:#fff;padding:14px 22px;border-radius:10px;font-size:1.35em;margin-bottom:22px;font-weight:bold;letter-spacing:1.2px;box-shadow:0 2px 8px rgba(33,182,168,0.10);">
                Upcoming Agenda
              </div>
              <ul style="padding-left:0;list-style:none;font-size:1.13em;">
                ${
                  upcomingEvents.length > 0
                    ? upcomingEvents.map(e =>
                        `<li style="margin-bottom:14px;padding:12px 18px;border-radius:8px;background:#f7f7f7;">
                          <span style="color:#21B6A8;font-weight:bold;">${formatEventDate(e.time)}</span>
                          <span style="font-weight:600; color:#222;">: ${getEventName(e)}</span>
                          <span style="color:#ebc034; font-weight:600;"> — ${getEventCategory(e)}</span>
                        </li>`
                      ).join('')
                    : '<li style="color:#888;">No upcoming events.</li>'
                }
              </ul>
            </div>
          </body>
        </html>
      `;


    // Create PDF and share
    const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri);
    };

  // Helper to get calendar id
  const getCalendarId = async (residentId: string) => {
    const { data } = await supabase
      .from('resident_calendars')
      .select('id')
      .eq('resident_id', residentId)
      .maybeSingle();
    return data?.id;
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
          <Text style={[styles.typeText, eventType === 'medicine' && styles.selectedTypeText]}>Add Medicine</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setEventType('family_visit')}
          style={[styles.typeButton, eventType === 'family_visit' && styles.selectedType]}
        >
          <Text style={[styles.typeText, eventType === 'family_visit' && styles.selectedTypeText]}>Add Family Visit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setEventType('physical_therapy')}
          style={[styles.typeButton, eventType === 'physical_therapy' && styles.selectedType]}
        >
          <Text style={[styles.typeText, eventType === 'physical_therapy' && styles.selectedTypeText]}>Add Physical Therapy</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleWeeklySummary}
          style={styles.typeButton}
        >
          <Text style={styles.typeText}>Prepare Weekly Summary to Family</Text>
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
  flexWrap: 'wrap',
  marginBottom: 20,
  justifyContent: 'flex-start',
},
typeButton: {
  backgroundColor: '#eee',
  padding: 12,
  borderRadius: 8,
  marginRight: 10,
  marginBottom: 10,
  width: '47%', // Two per row with a little gap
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