import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function Questionnaire({ navigation }: { navigation: any }) {
  const [isLoading, setIsLoading] = useState(false);
  
  const handleComplete = () => {
    setIsLoading(true);
    
    // Mock API call
    setTimeout(() => {
      setIsLoading(false);
      
      Alert.alert(
        'Questionnaire Completed',
        'Thank you for completing the questionnaire. Your account has been created.',
        [
          {
            text: 'Continue',
            onPress: () => {
              // Navigate to senior landing page
              navigation.reset({
                index: 0,
                routes: [{ name: 'SeniorLanding' }],
              });
            },
          },
        ]
      );
    }, 1000);
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.headerText}>Senior Questionnaire</Text>
          <Text style={styles.subtitle}>
            Please answer a few questions to help us personalize your experience.
          </Text>
        </View>
        
        <View style={styles.questionContainer}>
          <Text style={styles.questionText}>
            This is a placeholder for the senior questionnaire.
          </Text>
          <Text style={styles.instructionText}>
            You can add your specific questions here. For example:
          </Text>
          
          <View style={styles.questionsPlaceholder}>
            <Text style={styles.placeholderItem}>
              • Do you have any mobility limitations?
            </Text>
            <Text style={styles.placeholderItem}>
              • What activities do you enjoy?
            </Text>
            <Text style={styles.placeholderItem}>
              • Do you have any medical conditions we should be aware of?
            </Text>
            <Text style={styles.placeholderItem}>
              • What is your preferred method of communication?
            </Text>
            <Text style={styles.placeholderItem}>
              • How often would you like to receive notifications?
            </Text>
          </View>
        </View>
        
        <TouchableOpacity
          style={styles.completeButton}
          onPress={handleComplete}
          disabled={isLoading}
        >
          <Text style={styles.completeButtonText}>
            {isLoading ? 'Submitting...' : 'Complete & Continue'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
  },
  header: {
    marginBottom: 32,
  },
  headerText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  questionContainer: {
    marginBottom: 32,
  },
  questionText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#333',
  },
  instructionText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  questionsPlaceholder: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 10,
  },
  placeholderItem: {
    fontSize: 16,
    color: '#333',
    marginBottom: 12,
  },
  completeButton: {
    backgroundColor: '#21B6A8',
    borderRadius: 10,
    padding: 18,
    alignItems: 'center',
    marginTop: 16,
  },
  completeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});