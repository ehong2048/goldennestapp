// Caretaker landing page: first page caretakers go to once logged in

import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, Button, ScrollView, Image, Dimensions} from 'react-native';
import { TouchableOpacity } from 'react-native';
import Checkbox from 'expo-checkbox';
import { useNavigation } from '@react-navigation/native';

type Event = {
    emoji: string;
    name: string;
    time: string;
    location: string;
    checkbox: boolean;
  };
  
const todayAgenda = [
{ emoji: "", name: "Give Mike 2mg of Lorazepam", time: "8:00 AM", location: "Room 202", checkbox: false},
{ emoji: "", name: "Serve breakfast", time: "10:00 AM", location: "Cafeteria", checkbox: false },
{ emoji: "", name: "Give Emie 5mg of Amlodipine", time: "2:00 PM", location: "Art Room", checkbox: false },
{ emoji: "", name: "Physical Therapy Community Session", time: "4:00 PM", location: "Therapy Center", checkbox: false},
];

export function CaretakerLanding() {
    const navigation = useNavigation(); 
    const [agenda, setAgenda] = useState(todayAgenda);

    // Handle checkbox toggle
    const toggleCheckbox = (index: number, value: boolean) => {
        const updatedAgenda = [...agenda];
        updatedAgenda[index].checkbox = value; // Set the checkbox state to the new value
        setAgenda(updatedAgenda); // Update the state
    };

    return (
        <ScrollView style={styles.container}>
            <Image source={require("./images/welcomeimg.png")} style={styles.welcomeImage} />
            <Text style={styles.welcomeText}>Welcome, Katie! </Text>
            <View style={styles.separator} />

            <Text style={styles.sectionTitle1}>What would you like to do? </Text>
            <View style={styles.buttonRow}>
                <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => navigation.navigate('ChoosePatient')}
                >
                <Text style={styles.emojiButton}>👥</Text>
                <Text style={styles.buttonText}>Choose a Patient</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => navigation.navigate('AddEventDisplay')}
                >
                <Text style={styles.emojiButton}>🎉</Text>
                <Text style={styles.buttonText}>Plan an Event</Text>
                </TouchableOpacity>
            </View>
            <View style={styles.buttonRow}>
                <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => navigation.navigate('MasterCalendar')}
                >
                <Text style={styles.emojiButton}>🗓️</Text>
                <Text style={styles.buttonText}>Go to Master Calendar</Text>
                </TouchableOpacity>
            </View>
            <View style={styles.separator} />
            <Text style={styles.sectionTitle1}> Your Agenda Today </Text>
            <View style={styles.table}>
                <View style={styles.tableHeader}>
                    <Text style={styles.headerCell}>Event</Text>
                    <Text style={styles.headerCell}>Time</Text>
                    <Text style={styles.headerCell}>Location</Text>
                    <Text style={styles.headerCell}>Done</Text>
                </View>
                {agenda.map((event, index) => (
                    <View key={index} style={styles.tableRow}>
                        <Text style={styles.cell}>{`${event.emoji} ${event.name}`}</Text>
                        <Text style={styles.cell}>{event.time}</Text>
                        <Text style={styles.locationCell}>{event.location}</Text>
                        <View style={styles.cellcheckbox}>
                            <Checkbox
                                value={event.checkbox}
                                onValueChange={(newValue) => toggleCheckbox(index, newValue)}
                                color={event.checkbox ? '#0d98ba' : undefined}
                            />
                        </View>
                    </View>
                ))}
            </View>

            <View style={styles.bottomSpacing} />
        </ScrollView>
    );
}

const shadowStyle = {
    textShadowColor: "#aaa",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  };

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 16,
        backgroundColor: 'white',
        padding: 20,
    },
    welcomeImage: {
        width: "100%",
        height: 180,
        borderRadius: 12,
        marginBottom: 15,
    },
    welcomeText: {
        fontSize: 28,
        //fontFamily: fancyFont,
        textAlign: "center",
        marginBottom: 10,
        fontWeight: "bold",
        ...shadowStyle,
    },
    separator: {
        height: 1,
        backgroundColor: "#ccc",
        marginVertical: 10,
        alignSelf: "stretch",
    },
    sectionTitle1: {
        fontSize: 22,
        //fontFamily: fancyFont,
        marginVertical: 10,
        alignSelf: "center",
        fontWeight: "bold",
        color: "#333",
        ...shadowStyle,
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    actionButton: {
        width: 140,
        height: 100,
        backgroundColor: "#e4edec",
        borderRadius: 30,
        paddingVertical: 12,
        margin: 10,
        alignItems: 'center',
        justifyContent: 'center',
        borderColor: "#ccc",
        borderWidth: 1,
    },
    buttonText: {
        fontSize: 14,
        color: "#333",
        fontWeight: '600',
        textAlign: 'center',
    },
    emojiButton: {
        marginBottom: 5,
        fontSize: 40,
        ...shadowStyle,
    },
    table: {
        marginTop: 10,
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        overflow: "hidden",
        width: "100%",
    },
    tableHeader: {
        flexDirection: "row",
        backgroundColor: "#f2f2f2",
    },
    tableRow: {
        flexDirection: "row",
        borderTopWidth: 1,
        borderTopColor: "#e0e0e0",
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerCell: {
        flex: 1,
        padding: 10,
        textAlign: "center",
        fontWeight: "bold",
        ...shadowStyle,
    },
    cell: {
        flex: 1,
        padding: 10,
        textAlign: "center",
        alignItems: 'center',
        justifyContent: 'center',
    },
    locationCell: {
        flex: 1,
        paddingRight: 0,
        textAlign: "center",
        alignItems: 'center',
        justifyContent: 'center',
    },
    cellcheckbox: {
        flex: 1,
        textAlign: "center",
        alignItems: 'center',
        justifyContent: 'center',
    },
    bottomSpacing: {
        height: 50, // Add extra space at the bottom for scrolling
    },
});
