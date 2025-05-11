import { Text, Button } from '@react-navigation/elements';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../App';

type NotFoundNavigationProp = StackNavigationProp<RootStackParamList, 'AuthScreen'>;

export function NotFound() {
  const navigation = useNavigation<NotFoundNavigationProp>();

  return (
    <View style={styles.container}>
      <Text>404 - Page Not Found</Text>
      <Button
        onPress={() => navigation.navigate('AuthScreen')}
      >
        Go to login page!
      </Button>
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
