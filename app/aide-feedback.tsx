import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from './_layout';
import { useUser } from '../components/UserProvider';

const AideFeedback = () => {
  const { colors, isDarkMode } = useAppTheme();
  const { user } = useUser();
  
  const [selectedCategory, setSelectedCategory] = useState('question');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = [
    { id: 'question', label: 'Question', icon: '❓' },
    { id: 'bug', label: 'Signaler un bug', icon: '🐛' },
    { id: 'suggestion', label: 'Suggestion', icon: '💡' },
    { id: 'autre', label: 'Autre', icon: '💬' },
  ];

  const faqItems = [
    {
      question: 'Comment changer ma classe ?',
      answer: 'Allez dans votre profil et sélectionnez "Changer de classe". Attention : l\'autre classe sera verrouillée.'
    },
    {
      question: 'Puis-je utiliser l\'app hors ligne ?',
      answer: 'Oui, certains contenus sont disponibles hors ligne une fois téléchargés.'
    },
    {
      question: 'Comment télécharger les examens ?',
      answer: 'Cliquez sur le bouton "Télécharger" à côté de chaque examen dans la section Examens passés.'
    },
    {
      question: 'Mes notes ne se sauvegardent pas',
      answer: 'Assurez-vous d\'être connecté à internet. Les invités ne peuvent pas sauvegarder leurs données.'
    },
  ];

  const handleSubmitFeedback = async () => {
    if (!message.trim()) {
      Alert.alert('Message requis', 'Veuillez écrire votre message avant d\'envoyer.');
      return;
    }

    if (!email.trim()) {
      Alert.alert('Email requis', 'Veuillez entrer votre adresse email pour que nous puissions vous répondre.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Simulate API call - replace with actual implementation
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      Alert.alert(
        'Message envoyé !',
        'Merci pour votre retour. Nous vous répondrons dans les plus brefs délais.',
        [{ text: 'OK', onPress: () => {
          setMessage('');
          setSelectedCategory('question');
        }}]
      );
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d\'envoyer le message. Veuillez réessayer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContactSupport = () => {
    const subject = encodeURIComponent('Support 9&Bacc - Aide');
    const body = encodeURIComponent('Bonjour,\n\nJ\'ai besoin d\'aide concernant l\'application 9&Bacc.\n\nMon problème :\n\n\nMerci.');
    const mailtoUrl = `mailto:support@9bacc.com?subject=${subject}&body=${body}`;
    
    Linking.openURL(mailtoUrl).catch(() => {
      Alert.alert('Erreur', 'Impossible d\'ouvrir l\'application email.');
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header with Gradient */}
      <LinearGradient
        colors={isDarkMode ? ['#1e3a8a', '#1e293b'] : ['#4A90E2', '#357ABD']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Aide & Feedback</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.headerSubtitle}>
          <Text style={styles.headerSubtitleText}>
            Nous sommes là pour vous aider
          </Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* FAQ Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Questions fréquentes</Text>
          {faqItems.map((item, index) => (
            <View key={index} style={[styles.faqItem, { backgroundColor: colors.card }]}>
              <Text style={[styles.faqQuestion, { color: colors.text }]}>{item.question}</Text>
              <Text style={[styles.faqAnswer, { color: colors.textSecondary }]}>{item.answer}</Text>
            </View>
          ))}
        </View>

        {/* Contact Support */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Contact direct</Text>
          <TouchableOpacity 
            style={[styles.contactButton, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={handleContactSupport}
          >
            <Text style={styles.contactIcon}>📧</Text>
            <View style={styles.contactInfo}>
              <Text style={[styles.contactTitle, { color: colors.text }]}>Contacter le support</Text>
              <Text style={[styles.contactSubtitle, { color: colors.textSecondary }]}>
                Réponse sous 24h
              </Text>
            </View>
            <Text style={[styles.chevron, { color: colors.textSecondary }]}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Feedback Form */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Envoyer un feedback</Text>
          
          {/* Category Selection */}
          <Text style={[styles.label, { color: colors.text }]}>Catégorie</Text>
          <View style={styles.categoryContainer}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryButton,
                  {
                    backgroundColor: selectedCategory === category.id ? colors.primary : colors.card,
                    borderColor: colors.border,
                  }
                ]}
                onPress={() => setSelectedCategory(category.id)}
              >
                <Text style={styles.categoryIcon}>{category.icon}</Text>
                <Text style={[
                  styles.categoryText,
                  { color: selectedCategory === category.id ? '#ffffff' : colors.text }
                ]}>
                  {category.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Email Input */}
          <Text style={[styles.label, { color: colors.text }]}>Votre email</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
            placeholder="votre@email.com"
            placeholderTextColor={colors.textSecondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          {/* Message Input */}
          <Text style={[styles.label, { color: colors.text }]}>Votre message</Text>
          <TextInput
            style={[styles.messageInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
            placeholder="Décrivez votre question, problème ou suggestion..."
            placeholderTextColor={colors.textSecondary}
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
          />

          {/* Submit Button */}
          <TouchableOpacity
            style={[
              styles.submitButton,
              { backgroundColor: colors.primary },
              isSubmitting && styles.disabledButton
            ]}
            onPress={handleSubmitFeedback}
            disabled={isSubmitting}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting ? 'Envoi en cours...' : 'Envoyer le message'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={[styles.section, styles.appInfo]}>
          <Text style={[styles.appInfoTitle, { color: colors.textSecondary }]}>9&Bacc v1.0.0</Text>
          <Text style={[styles.appInfoText, { color: colors.textSecondary }]}>
            Application d'aide à la révision pour les étudiants haïtiens
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AideFeedback;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerGradient: {
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
  },
  backButtonText: {
    fontSize: 24,
    fontWeight: '300',
    color: '#ffffff',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerSubtitleText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  faqItem: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#4A90E2',
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
    letterSpacing: 0.3,
  },
  faqAnswer: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  contactIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  contactSubtitle: {
    fontSize: 14,
  },
  chevron: {
    fontSize: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 16,
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    borderWidth: 2,
    borderRadius: 16,
    padding: 18,
    fontSize: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  messageInput: {
    borderWidth: 2,
    borderRadius: 16,
    padding: 18,
    fontSize: 16,
    height: 140,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  submitButton: {
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    marginTop: 12,
    shadowColor: '#4A90E2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  appInfoTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  appInfoText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
