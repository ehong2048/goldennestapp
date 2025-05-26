import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Easing,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { supabase } from '../../../config/supabaseClient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../App';
import { fetchSessionUserId, fetchResidentId, fetchResidentInfo, fetchResidentName } from '../../utils/supabaseUtils';

type QuestionnaireNavigationProp = StackNavigationProp<RootStackParamList, 'Questionnaire'>;

export function Questionnaire() {
  const navigation = useNavigation<QuestionnaireNavigationProp>();
  const [sliderValues, setSliderValues] = useState([0.5, 0.5, 0.5, 0.5, 0.5, 0.5]); // multiple slider values
  const [userId, setUserId] = useState<string | null>(null);
  const [residentId, setResidentId] = useState<string | null>(null);

  useEffect(() => {
    fetchSessionUserId(setUserId);
  }, []);

  useEffect(() => {
    if (userId) {
      fetchResidentId(userId, setResidentId);
    }
  }, [userId]);

  const welcomeAnim = useRef(new Animated.Value(-300)).current;

  useEffect(() => {
    Animated.timing(welcomeAnim, {
      toValue: 0,
      duration: 800,
      easing: Easing.out(Easing.back(1.5)),
      useNativeDriver: true,
    }).start();
  }, []);

  const handleSliderChange = (index: number, value: number) => {
    const updated = [...sliderValues];
    updated[index] = value;
    setSliderValues(updated);
  };

  const handleComplete = async () => {
    // Round values to 2 decimal places
    const roundedValues = sliderValues.map(val => Number(val.toFixed(2)));

    // Insert into Supabase
    const { data, error } = await supabase
      .from('residents')
      .update({ questionnare_responses: roundedValues })
      .eq('resident_id', residentId);

    if (error) {
      console.error('Failed to save to Supabase:', error);
      return;
    }

    console.log('Saved slider values to Supabase:', roundedValues);
    navigation.navigate('SeniorLanding');
  };

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View
        style={[
          styles.welcomeContainer,
          { transform: [{ translateX: welcomeAnim }] }
        ]}
      >
        <Text style={styles.welcomeText}>Welcome to GoldenNest</Text>
      </Animated.View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.contentContainer}>
          <Text style={styles.subtitle}>
            Let's customize your experience with a few quick questions!
          </Text>

          {/* Slider 1: Socialness */}
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderLabel}>Do you enjoy group social events? </Text>
            <View style={styles.sliderLabelsRow}>
              <Text style={styles.sliderLabelText}>Hate</Text>
              <Text style={styles.sliderLabelText}>Okay</Text>
              <Text style={styles.sliderLabelText}>Love</Text>
            </View>
            <Slider
              style={{ width: '100%', height: 40 }}
              minimumValue={0}
              maximumValue={1}
              step={0.01}
              value={sliderValues[0]}
              onValueChange={(val) => handleSliderChange(0, val)}
              minimumTrackTintColor="#21B6A8"
              maximumTrackTintColor="#ccc"
              thumbTintColor="#21B6A8"
            />
          </View>

          {/* Slider 2: Outside */}
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderLabel}>Do you like being outside? </Text>
            <View style={styles.sliderLabelsRow}>
              <Text style={styles.sliderLabelText}>Hate</Text>
              <Text style={styles.sliderLabelText}>Okay</Text>
              <Text style={styles.sliderLabelText}>Love</Text>
            </View>
            <Slider
              style={{ width: '100%', height: 40 }}
              minimumValue={0}
              maximumValue={1}
              step={0.01}
              value={sliderValues[1]}
              onValueChange={(val) => handleSliderChange(1, val)}
              minimumTrackTintColor="#21B6A8"
              maximumTrackTintColor="#ccc"
              thumbTintColor="#21B6A8"
            />
          </View>

          {/* Slider 3: Time of Energy */}
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderLabel}>When do you have the most energy? </Text>
            <View style={styles.sliderLabelsRow}>
              <Text style={styles.sliderLabelText}>Morning</Text>
              <Text style={styles.sliderLabelText}>Afternoon</Text>
              <Text style={styles.sliderLabelText}>Night</Text>
            </View>
            <Slider
              style={{ width: '100%', height: 40 }}
              minimumValue={0}
              maximumValue={1}
              step={0.01}
              value={sliderValues[2]}
              onValueChange={(val) => handleSliderChange(2, val)}
              minimumTrackTintColor="#21B6A8"
              maximumTrackTintColor="#ccc"
              thumbTintColor="#21B6A8"
            />
          </View>

          {/* Slider 4: Creative */}
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderLabel}>Do you like creative events? </Text>
            <View style={styles.sliderLabelsRow}>
              <Text style={styles.sliderLabelText}>Hate</Text>
              <Text style={styles.sliderLabelText}>Okay</Text>
              <Text style={styles.sliderLabelText}>Love</Text>
            </View>
            <Slider
              style={{ width: '100%', height: 40 }}
              minimumValue={0}
              maximumValue={1}
              step={0.01}
              value={sliderValues[3]}
              onValueChange={(val) => handleSliderChange(3, val)}
              minimumTrackTintColor="#21B6A8"
              maximumTrackTintColor="#ccc"
              thumbTintColor="#21B6A8"
            />
          </View>

          {/* Slider 5: Movement */}
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderLabel}>Do you prefer physical movement? </Text>
            <View style={styles.sliderLabelsRow}>
              <Text style={styles.sliderLabelText}>Hate</Text>
              <Text style={styles.sliderLabelText}>Okay</Text>
              <Text style={styles.sliderLabelText}>Love</Text>
            </View>
            <Slider
              style={{ width: '100%', height: 40 }}
              minimumValue={0}
              maximumValue={1}
              step={0.01}
              value={sliderValues[4]}
              onValueChange={(val) => handleSliderChange(4, val)}
              minimumTrackTintColor="#21B6A8"
              maximumTrackTintColor="#ccc"
              thumbTintColor="#21B6A8"
            />
          </View>

          {/* Slider 6: Comfortable Outside */}
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderLabel}>How comfortable are you with guests (e.g., family or volunteers) at events? </Text>
            <View style={styles.sliderLabelsRow}>
              <Text style={styles.sliderLabelText}>Not Comfortable</Text>
              <Text style={styles.sliderLabelText}>No Preference</Text>
              <Text style={styles.sliderLabelText}>Very Comfortable</Text>
            </View>
            <Slider
              style={{ width: '100%', height: 40 }}
              minimumValue={0}
              maximumValue={1}
              step={0.01}
              value={sliderValues[5]}
              onValueChange={(val) => handleSliderChange(5, val)}
              minimumTrackTintColor="#21B6A8"
              maximumTrackTintColor="#ccc"
              thumbTintColor="#21B6A8"
            />
          </View>


          {/* Complete button */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.completeButton}
              onPress={handleComplete}
            >
              <Text style={styles.completeButtonText}>Complete & Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  welcomeContainer: {
    paddingHorizontal: 24,
    paddingBottom: 5,
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#21B6A8',
  },
  scrollContent: {
    flexGrow: 1,
  },
  contentContainer: {
    padding: 24,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
  },
  sliderContainer: {
    marginBottom: 40,
  },
  sliderLabel: {
    fontSize: 16,
    marginBottom: 10,
    color: '#21B6A8',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  sliderLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
    paddingHorizontal: 4,
  },
  sliderLabelText: {
    margin: 5,
    fontSize: 14,
    color: '#666',
    width: 80,
    textAlign: 'center',
  },
  buttonContainer: {
    marginTop: 20,
    marginBottom: 40,
  },
  completeButton: {
    backgroundColor: '#21B6A8',
    borderRadius: 10,
    padding: 18,
    alignItems: 'center',
  },
  completeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  }
});
