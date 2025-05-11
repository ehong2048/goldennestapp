import { Text } from '@react-navigation/elements';
import { StyleSheet, View } from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';

type ProfileScreenRouteProp = RouteProp<RootStackParamList, 'Profile'>; // Define the type for the route

type Props = {
  route: ProfileScreenRouteProp; // Use RouteProp for the route
};

export function Profile({ route }: Props) {
  return (
    <View style={styles.container}>
      <Text>{route.params.user}'s Profile</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
});
