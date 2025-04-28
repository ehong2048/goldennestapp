import { ScrollView, StyleSheet, View } from 'react-native';
import SeniorLanding from '../../components/SeniorLanding';

export default function HomeScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <SeniorLanding name="Grace" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 40,
    paddingHorizontal: 16,
    backgroundColor: '#f9f9f9',
    flexGrow: 1,
  },
});


