// SeniorLanding.styles.ts centralized style sheet used for Senior pages
// to keep Senior UI styling reusable and consistent
import { StyleSheet } from 'react-native';

const shadowStyle = {
  textShadowColor: "#aaa",
  textShadowOffset: { width: 1, height: 1 },
  textShadowRadius: 2,
};

export const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container1: {
    padding: 20,
    paddingBottom: 150,
    alignItems: "center",
  },
  container2: {
    flex: 1,
    backgroundColor: '#fff',
  },
  welcomeImage: {
    width: "100%",
    height: 180,
    borderRadius: 12,
    marginBottom: 15,
  },
  welcomeText: {
    fontSize: 42,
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
    fontSize: 28,
    marginVertical: 10,
    alignSelf: "center",
    fontWeight: "bold",
    color: "#333",
    ...shadowStyle,
  },
  sectionTitle2: {
    fontSize: 28,
    fontWeight: "bold",
    alignSelf: "center",
    marginTop: 40,
    marginBottom: 20,
    color: "#333",
    ...shadowStyle,
  },
  dateText: {
    fontSize: 16,
    marginBottom: 20,
    color: "#333",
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
    fontWeight: "bold",
    fontSize: 22,
    ...shadowStyle,
  },
  cell: {
    flex: 1,
    padding: 10,
    fontSize: 18,
    textAlign: "center",
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    paddingHorizontal: 8,
    marginTop: 8,
    //marginBottom: 20,
  },
  centeredCalendarWrapper: {
    flex: 1,
    alignItems: 'center',
  },
  calendarUnderTableButton: {
    marginTop: 30,
    marginBottom: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#21B6A8',
    borderRadius: 20,
    alignItems: 'center',
    alignSelf: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  calendarButtonText: {
    fontSize: 15,
    color: 'white',
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  emergencyFloatingButton: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    zIndex: 999,
    flexDirection: 'column',
    alignItems: 'center',
  },
  emergencyButton: {
    backgroundColor: '#d9534f',
    padding: 12,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  emergencyLabel: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '500',
    color: 'black',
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
  },
  noEventsRow: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  backButton: {
    padding: 10,
  },
  backButtonText: {
    fontSize: 18,
    color: '#4682B4',
  },
  calendar: {
    marginTop: 30,
    marginBottom: 40,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    width: '95%',
    height: 290,
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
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

  // Activity button related
  buttonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: 0,
    rowGap: 20,
    marginTop: 10,
    paddingBottom: 100,
    justifyContent: 'space-between',
    alignItems: 'flex-start',

  },

  activityButton: {
    backgroundColor: 'transparent',
    paddingVertical: 12,
      paddingHorizontal: 2,
      borderRadius: 12,
      marginBottom: 6,
      marginHorizontal: 2,
      width: '32%',
      alignItems: 'center',
      justifyContent: 'center',
    },

  activityIcon: {
    width: 90,
    height: 90,
    resizeMode: 'contain',
    marginRight: 3,
  },

  activityButtonText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
    textAlign: 'center',
  },

  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    width: '100%',
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 16,
    width: '85%',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  modalText: {
    fontSize: 16,
    marginVertical: 4,
  },
  modalButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    backgroundColor: '#00796b',
    padding: 10,
    borderRadius: 8,
    flex: 1,
    marginRight: 8,
  },
  modalCancelButton: {
    backgroundColor: '#b0bec5',
    padding: 10,
    borderRadius: 8,
    flex: 1,
    marginLeft: 8,
  },
  modalButtonText: {
    color: 'white',
    fontWeight: '600',
    textAlign: 'center',
  },

});
