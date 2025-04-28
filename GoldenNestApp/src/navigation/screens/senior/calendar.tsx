
import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { Calendar } from "react-native-calendars";

const CalendarPage: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState("2025-04-24");

  const activityData: Record<string, any[]> = {
    "2025-04-24": [
      { emoji: "💊", name: "Take medication", time: "8:00 AM", location: "Room 202" },
      { emoji: "👪", name: "Family Visit", time: "10:00 AM", location: "Lobby" },
      { emoji: "🎨", name: "Painting Class", time: "2:00 PM", location: "Art Room" },
      { emoji: "🧘", name: "Physical Therapy", time: "4:00 PM", location: "Therapy Center" },
    ],
    "2025-04-25": [
      { emoji: "🎵", name: "Music Session", time: "11:00 AM", location: "Hall" },
    ],
  };

  const activities = activityData[selectedDate] || [];

  return (
    <View style={styles.container}>
      <Calendar
        current={selectedDate}
        minDate={"2025-01-01"}
        maxDate={"2025-12-31"}
        onDayPress={(day) => setSelectedDate(day.dateString)}
        markedDates={{
          [selectedDate]: {
            selected: true,
            marked: true,
            selectedColor: "#6C63FF",
          },
        }}
      />

      <Text style={styles.agendaTitle}>Activities for {selectedDate}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.activityRow}>
        {activities.length > 0 ? (
          activities.map((activity, index) => (
            <View key={index} style={styles.activityItemHorizontal}>
              <Text style={styles.activityText}>{activity.emoji} {activity.name}</Text>
              <Text style={styles.activityText}>Time: {activity.time}</Text>
              <Text style={styles.activityText}>Location: {activity.location}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.noActivity}>No activities for this day.</Text>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
  },
  agendaTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 10,
    color: "#333",
  },
  activityRow: {
    flexGrow: 0,
  },
  activityItemHorizontal: {
    backgroundColor: "#f2f2f2",
    padding: 12,
    borderRadius: 10,
    marginRight: 10,
    minWidth: 180,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  activityText: {
    fontSize: 12,
    color: "#333",
  },
  noActivity: {
    fontStyle: "italic",
    color: "#888",
    marginTop: 20,
    textAlign: "center",
  },
});

export default CalendarPage;
