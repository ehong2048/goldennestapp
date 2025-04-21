import React, { useState } from 'react';
import { 
  Text, 
  TextInput, 
  StyleSheet, 
  View, 
  TouchableOpacity 
} from 'react-native';
import { Button } from '@react-navigation/elements';

export function Login() {
  const [name, setName] = useState('');
  const [role, setRole] = useState<'resident' | 'caregiver' | null>(null);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>
      
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Your Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your name"
          value={name}
          onChangeText={setName}
        />
      </View>

      <View style={styles.roleContainer}>
        <Text style={styles.label}>I am a:</Text>
        <View style={styles.roleButtons}>
          <TouchableOpacity
            style={[
              styles.roleButton,
              role === 'resident' && styles.selectedRole
            ]}
            onPress={() => setRole('resident')}
          >
            <Text style={[
              styles.roleText, 
              role === 'resident' && styles.selectedRoleText
            ]}>
              Resident
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.roleButton,
              role === 'caregiver' && styles.selectedRole
            ]}
            onPress={() => setRole('caregiver')}
          >
            <Text style={[
              styles.roleText,
              role === 'caregiver' && styles.selectedRoleText
            ]}>
              Care Giver
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <Button
        screen={role === 'resident' ? 'ResidentWelcome' : 'CaregiverWelcome'}
        params={{ name: name }}
        disabled={!name || !role}
        style={[
          styles.loginButton,
          (!name || !role) && styles.disabledButton
        ]}
      >
        <Text style={styles.loginButtonText}>
          Login
        </Text>
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    gap: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  inputContainer: {
    width: '100%',
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    width: '100%',
    fontSize: 16,
  },
  roleContainer: {
    width: '100%',
    marginTop: 10,
  },
  roleButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  roleButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  selectedRole: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  roleText: {
    fontSize: 16,
  },
  selectedRoleText: {
    color: 'white',
    fontWeight: '500',
  },
  loginButton: {
    marginTop: 20,
    width: '100%',
  },
  disabledButton: {
    opacity: 0.5,
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: '500',
  }
});