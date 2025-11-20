import { Link } from 'expo-router'
import React, { useState } from 'react'
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAppTheme } from '../_layout'
import { useAuth } from '../contexts/AuthContext'

const Login = () => {
  const { login } = useAuth();
  const { colors } = useAppTheme();
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async () => {
    // Validation des champs
    if (!email.trim() || !password.trim()) {
      Alert.alert(
        '❌ Champs manquants', 
        'Veuillez remplir votre email et votre mot de passe.',
        [{ text: 'OK' }]
      )
      return
    }

    // Validation basique du format email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      Alert.alert(
        '❌ Email invalide', 
        'Veuillez entrer une adresse email valide (ex: exemple@email.com)',
        [{ text: 'OK' }]
      )
      return
    }

    setIsLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
      // La navigation sera gérée automatiquement par le _layout.tsx
    } catch (error: any) {
      console.error("Erreur de connexion:", error);
      
      // Gestion détaillée des erreurs Firebase
      let errorTitle = '❌ Erreur de connexion';
      let errorMessage = '';
      
      switch (error.code) {
        case 'auth/invalid-credential':
        case 'auth/wrong-password':
          errorTitle = '❌ Mot de passe incorrect';
          errorMessage = 'Le mot de passe que vous avez entré est incorrect. Veuillez réessayer.';
          break;
          
        case 'auth/user-not-found':
          errorTitle = '❌ Email introuvable';
          errorMessage = 'Aucun compte n\'existe avec cet email. Vérifiez l\'orthographe ou inscrivez-vous.';
          break;
          
        case 'auth/invalid-email':
          errorTitle = '❌ Email invalide';
          errorMessage = 'L\'adresse email que vous avez entrée n\'est pas valide.';
          break;
          
        case 'auth/too-many-requests':
          errorTitle = '⚠️ Trop de tentatives';
          errorMessage = 'Vous avez fait trop de tentatives. Veuillez attendre quelques minutes avant de réessayer.';
          break;
          
        case 'auth/network-request-failed':
          errorTitle = '📶 Pas de connexion';
          errorMessage = 'Impossible de se connecter au serveur. Vérifiez votre connexion internet et réessayez.';
          break;
          
        case 'auth/timeout':
          errorTitle = '⏱️ Temps d\'attente dépassé';
          errorMessage = 'La connexion a pris trop de temps. Vérifiez votre connexion internet.';
          break;
          
        default:
          if (error.message && error.message.includes('network')) {
            errorTitle = '📶 Problème de connexion';
            errorMessage = 'Vérifiez votre connexion internet et réessayez.';
          } else if (error.message && error.message.includes('offline')) {
            errorTitle = '📶 Hors ligne';
            errorMessage = 'Vous êtes hors ligne. Connectez-vous à internet pour continuer.';
          } else {
            errorMessage = 'Une erreur inattendue s\'est produite. Veuillez réessayer.';
          }
      }
      
      Alert.alert(errorTitle, errorMessage, [{ text: 'OK' }]);
      setIsLoading(false);
    }
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          {/* Logo and Title */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <View style={styles.logo}>
                <Text style={styles.logoIcon}>🎓</Text>
              </View>
              <Text style={[styles.brandName, { color: colors.text }]}>9&Bacc</Text>
            </View>
            
            <Text style={[styles.title, { color: colors.text }]}>Connexion</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Connectez-vous à votre compte</Text>
          </View>
          
          {/* Form */}
          <View style={styles.formContainer}>
            <Text style={[styles.label, { color: colors.text }]}>Adresse e-mail</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              placeholder="Entrez votre e-mail"
              placeholderTextColor={colors.textTertiary}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              editable={!isLoading}
            />
            
            <Text style={[styles.label, { color: colors.text }]}>Mot de passe</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              placeholder="••••••••"
              placeholderTextColor={colors.textTertiary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
              editable={!isLoading}
              onSubmitEditing={handleLogin}
            />
            
            <TouchableOpacity 
              style={[styles.loginButton, { backgroundColor: colors.primary }, isLoading && styles.disabledButton]} 
              onPress={handleLogin}
              disabled={isLoading}
              activeOpacity={0.8}
            >
              <Text style={styles.loginButtonText}>
                {isLoading ? 'Connexion...' : 'Se connecter'}
              </Text>
            </TouchableOpacity>
            
            <View style={styles.signupLinkContainer}>
              <Text style={[styles.signupText, { color: colors.textSecondary }]}>Pas encore de compte ? </Text>
              <Link href="/(auth)/register">
                <Text style={[styles.signupLink, { color: colors.primary }]}>S'inscrire</Text>
              </Link>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  )
}

export default Login

// --- Styles are unchanged ---
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    borderRadius: 20,
    padding: 30,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  logo: {
    backgroundColor: '#4A90E2',
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  logoIcon: {
    fontSize: 20,
    color: '#FFFFFF',
  },
  brandName: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  formContainer: {
    width: '100%',
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    marginBottom: 20,
  },
  loginButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 10,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  disabledButton: {
    opacity: 0.6,
  },
  signupLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupText: {
    fontSize: 14,
  },
  signupLink: {
    fontSize: 14,
    fontWeight: '500',
  },
})
