// import React, { useState } from 'react';
// import {
//   View,
//   Text,
//   ScrollView,
//   StyleSheet,
//   TouchableOpacity,
//   Alert,
// } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';

// export function Questionnaire({ navigation }: { navigation: any }) {
//   const [isLoading, setIsLoading] = useState(false);
  
//   const handleComplete = () => {
//     setIsLoading(true);
    
//     // Mock API call
//     setTimeout(() => {
//       setIsLoading(false);
      
//       Alert.alert(
//         'Questionnaire Completed',
//         'Thank you for completing the questionnaire. Your account has been created.',
//         [
//           {
//             text: 'Continue',
//             onPress: () => {
//               // Navigate to senior landing page
//               navigation.reset({
//                 index: 0,
//                 routes: [{ name: 'SeniorLanding' }],
//               });
//             },
//           },
//         ]
//       );
//     }, 1000);
//   };
  
//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView contentContainerStyle={styles.scrollContent}>
//         <View style={styles.header}>
//           <Text style={styles.headerText}>Senior Questionnaire</Text>
//           <Text style={styles.subtitle}>
//             Please answer a few questions to help us personalize your experience.
//           </Text>
//         </View>
        
//         <View style={styles.questionContainer}>
//           <Text style={styles.questionText}>
//             This is a placeholder for the senior questionnaire.
//           </Text>
//           <Text style={styles.instructionText}>
//             You can add your specific questions here. For example:
//           </Text>
          
//           <View style={styles.questionsPlaceholder}>
//             <Text style={styles.placeholderItem}>
//               • Do you have any mobility limitations?
//             </Text>
//             <Text style={styles.placeholderItem}>
//               • What activities do you enjoy?
//             </Text>
//             <Text style={styles.placeholderItem}>
//               • Do you have any medical conditions we should be aware of?
//             </Text>
//             <Text style={styles.placeholderItem}>
//               • What is your preferred method of communication?
//             </Text>
//             <Text style={styles.placeholderItem}>
//               • How often would you like to receive notifications?
//             </Text>
//           </View>
//         </View>
        
//         <TouchableOpacity
//           style={styles.completeButton}
//           onPress={handleComplete}
//           disabled={isLoading}
//         >
//           <Text style={styles.completeButtonText}>
//             {isLoading ? 'Submitting...' : 'Complete & Continue'}
//           </Text>
//         </TouchableOpacity>
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//   },
//   scrollContent: {
//     flexGrow: 1,
//     padding: 24,
//   },
//   header: {
//     marginBottom: 32,
//   },
//   headerText: {
//     fontSize: 28,
//     fontWeight: 'bold',
//     color: '#333',
//     marginBottom: 8,
//   },
//   subtitle: {
//     fontSize: 16,
//     color: '#666',
//   },
//   questionContainer: {
//     marginBottom: 32,
//   },
//   questionText: {
//     fontSize: 18,
//     fontWeight: '600',
//     marginBottom: 16,
//     color: '#333',
//   },
//   instructionText: {
//     fontSize: 16,
//     color: '#666',
//     marginBottom: 16,
//   },
//   questionsPlaceholder: {
//     backgroundColor: '#f5f5f5',
//     padding: 16,
//     borderRadius: 10,
//   },
//   placeholderItem: {
//     fontSize: 16,
//     color: '#333',
//     marginBottom: 12,
//   },
//   completeButton: {
//     backgroundColor: '#21B6A8',
//     borderRadius: 10,
//     padding: 18,
//     alignItems: 'center',
//     marginTop: 16,
//   },
//   completeButtonText: {
//     color: '#fff',
//     fontSize: 18,
//     fontWeight: '600',
//   },
// });

import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Animated,
  Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@react-navigation/elements';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../App';

type QuestionnaireNavigationProp = StackNavigationProp<RootStackParamList, 'Questionnaire'>;

export function Questionnaire() {
  const navigation = useNavigation<QuestionnaireNavigationProp>();

  // Animation value for welcome text
  const welcomeAnim = new Animated.Value(-300);
  
  // Start animation when component mounts
  useEffect(() => {
    Animated.timing(welcomeAnim, {
      toValue: 0,
      duration: 800,
      easing: Easing.out(Easing.back(1.5)),
      useNativeDriver: true,
    }).start();
  }, []);
  
  const handleComplete = () => {
    // Navigate to senior landing page
    navigation.navigate('SeniorLanding');
  };
  
  return (
    <SafeAreaView style={styles.container}>
      {/* Animated welcome header */}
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
            Let's customize your experience with a few quick questions
          </Text>
          
          {/* Question 1 */}
          <View style={styles.questionCard}>
            <Text style={styles.questionText}>What activities do you enjoy?</Text>
            <View style={styles.optionsContainer}>
              <TouchableOpacity style={styles.optionButton}>
                <Text style={styles.optionText}>Reading</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.optionButton}>
                <Text style={styles.optionText}>Gardening</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.optionButton}>
                <Text style={styles.optionText}>Cooking</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.optionButton}>
                <Text style={styles.optionText}>Arts & Crafts</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.optionButton}>
                <Text style={styles.optionText}>Music</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.optionButton}>
                <Text style={styles.optionText}>Exercise</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          {/* Question 2 */}
          <View style={styles.questionCard}>
            <Text style={styles.questionText}>How often would you like to receive reminders?</Text>
            <View style={styles.optionsContainer}>
              <TouchableOpacity style={[styles.optionButton, styles.optionSelected]}>
                <Text style={[styles.optionText, styles.optionTextSelected]}>Daily</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.optionButton}>
                <Text style={styles.optionText}>Weekly</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.optionButton}>
                <Text style={styles.optionText}>Only for important events</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          {/* Question 3 */}
          <View style={styles.questionCard}>
            <Text style={styles.questionText}>What time of day do you prefer for activities?</Text>
            <View style={styles.optionsContainer}>
              <TouchableOpacity style={styles.optionButton}>
                <Text style={styles.optionText}>Morning</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.optionButton, styles.optionSelected]}>
                <Text style={[styles.optionText, styles.optionTextSelected]}>Afternoon</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.optionButton}>
                <Text style={styles.optionText}>Evening</Text>
              </TouchableOpacity>
            </View>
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
    paddingTop: 20,
    paddingBottom: 10,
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
  questionCard: {
    backgroundColor: '#f8f8f8',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#21B6A8',
  },
  questionText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -5,
  },
  optionButton: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    paddingVertical: 10,
    paddingHorizontal: 15,
    margin: 5,
  },
  optionSelected: {
    backgroundColor: '#21B6A8',
    borderColor: '#21B6A8',
  },
  optionText: {
    color: '#333',
    fontSize: 14,
  },
  optionTextSelected: {
    color: '#fff',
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