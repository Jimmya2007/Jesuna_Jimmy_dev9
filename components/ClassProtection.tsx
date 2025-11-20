import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useUser } from './UserProvider';
import { router } from 'expo-router';

interface ClassProtectionProps {
  children: React.ReactNode;
  requiredClass?: string;
}

const ClassProtection: React.FC<ClassProtectionProps> = ({ children, requiredClass }) => {
  const { user } = useUser();

  // If no user or no class selected, show prompt
  if (!user || !user.selectedClass) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Accès Restreint</Text>
        <Text style={styles.message}>
          Veuillez sélectionner une classe pour accéder à ce contenu.
        </Text>
        <TouchableOpacity 
          style={styles.button}
          onPress={() => router.push('/')}
        >
          <Text style={styles.buttonText}>Retour à l'accueil</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // If specific class is required and doesn't match
  if (requiredClass && user.selectedClass !== requiredClass) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Classe Incorrecte</Text>
        <Text style={styles.message}>
          Ce contenu est réservé aux étudiants de {requiredClass}.
        </Text>
        <TouchableOpacity 
          style={styles.button}
          onPress={() => router.push('/')}
        >
          <Text style={styles.buttonText}>Retour à l'accueil</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // User has access
  return <>{children}</>;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ClassProtection;
