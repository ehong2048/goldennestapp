import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Image,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const fancyFont = Platform.select({
  ios: "Snell Roundhand",
  android: "cursive",
});

type Event = {
  emoji: string;
  name: string;
  time: string;
  location: string;
};

const todayAgenda: Event[] = [
  { emoji: "💊", name: "Take medication", time: "8:00 AM", location: "Room 202" },
  { emoji: "👨‍👩‍👧", name: "Family Visit", time: "10:00 AM", location: "Lobby" },
  { emoji: "🎨", name: "Painting Class", time: "2:00 PM", location: "Art Room" },
  { emoji: "🧘", name: "Physical Therapy", time: "4:00 PM", location: "Therapy Center" },
];

const suggestedActivities = ["📚 Library", "🌸 Garden Walk", "🧩 Puzzle Room"];

export function SeniorLanding() {
  return (
    <SafeAreaView style={styles.wrapper}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* <Image source={require("./pic.png")} style={styles.welcomeImage} /> */}
        <Text style={styles.welcomeText}>Welcome, Grace!</Text>
        <View style={styles.separator} />
        <Text style={styles.sectionTitle1}>Today's Agenda</Text>
        <Text style={styles.dateText}>
          {new Date().toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}{" "}
          {new Date().toLocaleDateString("en-US", { weekday: "long" })}
        </Text>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.headerCell}>Event</Text>
            <Text style={styles.headerCell}>Time</Text>
            <Text style={styles.headerCell}>Location</Text>
          </View>
          {todayAgenda.map((event, index) => (
            <View key={index} style={styles.tableRow}>
              <Text style={styles.cell}>{`${event.emoji} ${event.name}`}</Text>
              <Text style={styles.cell}>{event.time}</Text>
              <Text style={styles.cell}>{event.location}</Text>
            </View>
          ))}
        </View>
        <View style={styles.separator} />
        <Text style={styles.sectionTitle2}>You Might Be Interested In</Text>
        <View style={styles.suggestionsRow}>
          {suggestedActivities.map((activity, index) => (
            <Text key={index} style={styles.suggestionItem}>{activity}</Text>
          ))}
        </View>
      </ScrollView>
      <TouchableOpacity style={styles.emergencyButton}>
      <Ionicons name="alert-circle" size={16} color="white" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const shadowStyle = {
  textShadowColor: "#aaa",
  textShadowOffset: { width: 1, height: 1 },
  textShadowRadius: 2,
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    padding: 20,
    paddingBottom: 100,
    alignItems: "center",
  },
  // emergencyButton: {
  //   position: "absolute",
  //   bottom: 30,
  //   left: 20,
  //   backgroundColor: "red",
  //   borderRadius: 20,
  //   padding: 12,
  //   zIndex: 10,
  // },
  // welcomeImage: {
  //   width: "100%",
  //   height: 180,
  //   borderRadius: 12,
  //   marginBottom: 15,
  // },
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
  sectionTitle2: {
  fontSize: 16, // smaller than sectionTitle
  //fontFamily: fancyFont,
  fontWeight: "bold",
  alignSelf: "center",
  marginTop: 40, // more space before this section
  marginBottom: 20,
  color: "#333",
  ...shadowStyle,
  },
  dateText: {
    fontSize: 12,
    //fontFamily: fancyFont,
    marginBottom: 20,
    color: "#333",
  },
  emergencyButton: {
  position: "absolute",
  bottom: 30,
  left: 20,
  backgroundColor: "red",
  borderRadius: 6,          // square-ish with a soft curve
  width: 30,
  height: 30,
  justifyContent: "center",
  alignItems: "center",
  zIndex: 10,
  },
  table: {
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
  },
  headerCell: {
    flex: 1,
    padding: 10,
    textAlign: "center",
    //fontFamily: fancyFont,
    fontWeight: "bold",
    ...shadowStyle,
  },
  cell: {
    flex: 1,
    padding: 10,
    textAlign: "center",
    //fontFamily: fancyFont,
  },
  suggestionsRow: {
    flexDirection: "row",
    justifyContent: "flex-start",
    flexWrap: "wrap",
    gap: 10,
  },
  suggestionItem: {
    fontSize: 14,
    marginRight: 12,
    //fontFamily: fancyFont,
  },
});

