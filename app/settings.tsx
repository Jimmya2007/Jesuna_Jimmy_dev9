import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import React from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUser } from '../components/UserProvider';
import { useAuth } from './contexts/AuthContext';
import { useAppTheme } from './_layout';
import LanguageSelector from './components/LanguageSelector';
import { Language, useLanguage } from './contexts/LanguageContext';
import BackButton from '../components/BackButton';

const SettingsPage = () => {
  const { colors, isDarkMode, toggleTheme } = useAppTheme();
  const { logout: authLogout } = useAuth();
  const { clearAllData } = useUser();
  const { language, t } = useLanguage();
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [showLanguageModal, setShowLanguageModal] = React.useState(false);
  const [showStorageModal, setShowStorageModal] = React.useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = React.useState(false);
  const [showAboutModal, setShowAboutModal] = React.useState(false);

  const getLanguageName = (lang: Language): string => {
    const names = {
      en: 'English',
      fr: 'Français',
      ht: 'Kreyòl Ayisyen',
      es: 'Español'
    };
    return names[lang];
  };

  const handleClearCache = () => {
    Alert.alert(
      t('confirmClearCache'),
      'Cette action va supprimer toutes les données locales, le cache et redémarrer l\'application. Continuer?',
      [
        {
          text: t('cancel'),
          style: 'cancel',
        },
        {
          text: t('clearCache'),
          style: 'destructive',
          onPress: async () => {
            try {
              // Clear all AsyncStorage data
              await AsyncStorage.clear();
              
              // Clear user data from context
              await clearAllData();
              
              // Show success message and navigate to home
              Alert.alert(
                t('success'),
                'Cache vidé avec succès. Veuillez redémarrer l\'application manuellement.',
                [
                  { 
                    text: t('ok'), 
                    onPress: () => {
                      // Navigate to root
                      router.replace('/');
                    }
                  }
                ]
              );
            } catch (error) {
              console.error('Clear cache error:', error);
              Alert.alert(t('error'), 'Impossible de vider le cache. Veuillez réessayer.');
            }
          },
        },
      ]
    );
  };

  const settingsOptions = [
    { id: 2, title: t('language'), icon: '🌐', description: `${t('selectLanguage')}: ${getLanguageName(language)}`, action: () => setShowLanguageModal(true) },
    { id: 4, title: t('clearCache'), icon: '💾', description: t('clearCacheDescription'), action: handleClearCache },
    { id: 5, title: 'Confidentialité', icon: '🔒', description: 'Paramètres de confidentialité', action: () => setShowPrivacyModal(true) },
    { id: 6, title: 'À propos', icon: 'ℹ️', description: 'Informations sur l\'application', action: () => setShowAboutModal(true) },
  ];

  const handleSignOut = () => {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter?',
      [
        {
          text: t('cancel'),
          style: 'cancel',
        },
        {
          text: 'Se déconnecter',
          style: 'destructive',
          onPress: async () => {
            try {
              await authLogout();
              // La redirection sera gérée automatiquement par ProtectedRoute
              router.replace('/(auth)/login');
            } catch (error) {
              Alert.alert(t('error'), 'Impossible de se déconnecter. Veuillez réessayer.');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <BackButton />
          <Text style={[styles.headerTitle, { color: colors.text }]}>Paramètres</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Settings List */}
        <View style={styles.settingsList}>
          {/* Section: Préférences */}
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>PRÉFÉRENCES</Text>
          
          {/* Notifications Toggle */}
          <View style={[styles.settingItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.settingIcon, { backgroundColor: colors.primary + '20' }]}>
              <Text style={styles.iconText}>🔔</Text>
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingTitle, { color: colors.text }]}>Notifications</Text>
              <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>
                {notificationsEnabled ? 'Activées' : 'Désactivées'}
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={notificationsEnabled ? '#FFFFFF' : '#F3F4F6'}
            />
          </View>

          {/* Dark Mode Toggle */}
          <View style={[styles.settingItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.settingIcon, { backgroundColor: colors.primary + '20' }]}>
              <Text style={styles.iconText}>🌙</Text>
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingTitle, { color: colors.text }]}>Mode sombre</Text>
              <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>
                {isDarkMode ? 'Activé' : 'Désactivé'}
              </Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={isDarkMode ? '#FFFFFF' : '#F3F4F6'}
            />
          </View>

          {/* Section: Général */}
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>GÉNÉRAL</Text>

          {settingsOptions.map((option) => (
            <TouchableOpacity 
              key={option.id} 
              style={[styles.settingItem, { backgroundColor: colors.card, borderColor: colors.border }]} 
              onPress={option.action}
              activeOpacity={0.7}
            >
              <View style={[styles.settingIcon, { backgroundColor: colors.primary + '20' }]}>
                <Text style={styles.iconText}>{option.icon}</Text>
              </View>
              <View style={styles.settingInfo}>
                <Text style={[styles.settingTitle, { color: colors.text }]}>{option.title}</Text>
                <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>{option.description}</Text>
              </View>
              <View style={[styles.arrowContainer, { backgroundColor: colors.primary + '15' }]}>
                <Text style={[styles.arrow, { color: colors.primary }]}>→</Text>
              </View>
            </TouchableOpacity>
          ))}

          {/* Section: Compte */}
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>COMPTE</Text>
          
          {/* Sign Out Button */}
          <TouchableOpacity 
            style={[
              styles.signOutButton, 
              { 
                backgroundColor: isDarkMode ? '#1F2937' : '#FEF2F2',
                borderColor: isDarkMode ? '#EF4444' : '#DC2626'
              }
            ]} 
            onPress={handleSignOut}
            activeOpacity={0.7}
          >
            <View style={[
              styles.signOutIcon, 
              { backgroundColor: isDarkMode ? '#EF4444' + '20' : '#DC2626' + '20' }
            ]}>
              <Text style={styles.signOutIconText}>🚪</Text>
            </View>
            <View style={styles.signOutInfo}>
              <Text style={[
                styles.signOutTitle, 
                { color: isDarkMode ? '#EF4444' : '#DC2626' }
              ]}>
                Se déconnecter
              </Text>
              <Text style={[
                styles.signOutDescription, 
                { color: isDarkMode ? '#9CA3AF' : '#991B1B' }
              ]}>
                Fermer votre session
              </Text>
            </View>
            <View style={[styles.arrowContainer, { backgroundColor: isDarkMode ? '#EF4444' + '15' : '#DC2626' + '15' }]}>
              <Text style={[styles.arrow, { color: isDarkMode ? '#EF4444' : '#DC2626' }]}>→</Text>
            </View>
          </TouchableOpacity>
          
          <View style={styles.bottomSpacing} />
        </View>
      </ScrollView>

        {/* Language Modal */}
        <Modal visible={showLanguageModal} transparent animationType="slide">
          <TouchableOpacity 
            style={styles.modalOverlay} 
            activeOpacity={1} 
            onPress={() => setShowLanguageModal(false)}
          >
            <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
              <LanguageSelector onClose={() => setShowLanguageModal(false)} />
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>

        {/* Storage Modal */}
        <Modal visible={showStorageModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Stockage</Text>
              <View style={styles.storageInfo}>
                <Text style={[styles.storageText, { color: colors.text }]}>Données locales: ~2.5 MB</Text>
                <Text style={[styles.storageText, { color: colors.text }]}>Cache: ~1.2 MB</Text>
                <Text style={[styles.storageText, { color: colors.text }]}>Total: ~3.7 MB</Text>
              </View>
              <TouchableOpacity 
                style={[
                  styles.clearCacheButton, 
                  { 
                    backgroundColor: isDarkMode ? '#1F2937' : '#FEF2F2',
                    borderColor: isDarkMode ? '#374151' : '#FECACA'
                  }
                ]} 
                onPress={() => {
                  setShowStorageModal(false);
                  handleClearCache();
                }}
              >
                <Text style={[
                  styles.clearCacheText, 
                  { color: isDarkMode ? '#EF4444' : '#DC2626' }
                ]}>
                  Vider le cache
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.closeButton, { backgroundColor: colors.primary }]} 
                onPress={() => setShowStorageModal(false)}
              >
                <Text style={styles.closeButtonText}>Fermer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Privacy Modal */}
        <Modal visible={showPrivacyModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Confidentialité</Text>
              <ScrollView style={styles.privacyContent}>
                <Text style={[styles.privacyText, { color: colors.text }]}>• Toutes vos données sont stockées localement sur votre appareil</Text>
                <Text style={[styles.privacyText, { color: colors.text }]}>• Aucune donnée n'est partagée avec des tiers</Text>
                <Text style={[styles.privacyText, { color: colors.text }]}>• L'application fonctionne 100% hors ligne</Text>
                <Text style={[styles.privacyText, { color: colors.text }]}>• Vos progrès et préférences restent privés</Text>
              </ScrollView>
              <TouchableOpacity 
                style={[styles.closeButton, { backgroundColor: colors.primary }]} 
                onPress={() => setShowPrivacyModal(false)}
              >
                <Text style={styles.closeButtonText}>Fermer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* About Modal */}
        <Modal visible={showAboutModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>À propos</Text>
              <View style={styles.aboutContent}>
                <Text style={[styles.aboutText, { color: colors.text }]}>9&Bacc - Application de révision</Text>
                <Text style={[styles.aboutVersion, { color: colors.textSecondary }]}>Version 1.0.0</Text>
                <Text style={[styles.aboutDescription, { color: colors.text }]}>
                  Une application complète pour réviser vos cours de 9ème Année Fondamentale et Nouveau Secondaire 4.
                </Text>
                <Text style={[styles.aboutCopyright, { color: colors.textSecondary }]}>© 2025 9&Bacc. Tous droits réservés.</Text>
              </View>
              <TouchableOpacity 
                style={[styles.closeButton, { backgroundColor: colors.primary }]} 
                onPress={() => setShowAboutModal(false)}
              >
                <Text style={styles.closeButtonText}>Fermer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  settingsList: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginTop: 12,
    marginBottom: 10,
    marginLeft: 4,
    opacity: 0.6,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  iconText: {
    fontSize: 20,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 3,
  },
  settingDescription: {
    fontSize: 13,
    opacity: 0.7,
  },
  arrow: {
    fontSize: 18,
    fontWeight: '700',
  },
  arrowContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 12,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  signOutIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  signOutIconText: {
    fontSize: 20,
  },
  signOutInfo: {
    flex: 1,
    marginRight: 8,
  },
  signOutTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 3,
  },
  signOutDescription: {
    fontSize: 13,
    opacity: 0.8,
  },
  themeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    borderRadius: 16,
    padding: 20,
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  languageOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#F3F4F6',
  },
  selectedOption: {
    backgroundColor: '#E0E7FF',
  },
  languageText: {
    fontSize: 16,
    fontWeight: '500',
  },
  checkmark: {
    fontSize: 18,
    color: '#3B82F6',
  },
  closeButton: {
    marginTop: 16,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  storageInfo: {
    marginBottom: 20,
  },
  storageText: {
    fontSize: 16,
    marginBottom: 12,
    paddingVertical: 8,
  },
  clearCacheButton: {
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
  },
  clearCacheText: {
    fontSize: 16,
    fontWeight: '600',
  },
  privacyContent: {
    maxHeight: 300,
    marginBottom: 20,
  },
  privacyText: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 12,
  },
  aboutContent: {
    alignItems: 'center',
    marginBottom: 20,
  },
  aboutText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  aboutVersion: {
    fontSize: 14,
    marginBottom: 16,
  },
  aboutDescription: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 16,
  },
  aboutCopyright: {
    fontSize: 12,
    marginTop: 8,
  },
  bottomSpacing: {
    height: 100,
  },
});

export default SettingsPage;