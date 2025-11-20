import { Link, router } from 'expo-router'
import React, { useState } from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Image, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import * as ImagePicker from 'expo-image-picker'
import { useAppTheme } from '../_layout'
import { useAuth } from '../contexts/AuthContext'
import { useUser } from '../../components/UserProvider'

const ProfileScreen = () => {
  const { colors, isDarkMode } = useAppTheme();
  const { user } = useAuth();
  const { user: userData, getSubjectProgress } = useUser();
  const [profileImage, setProfileImage] = useState<string | null>(null);

  // Subjects based on user's class
  const ns4SubjectsBase = [
    { name: 'Mathématiques', icon: '📐', color: '#3B82F6' },
    { name: 'Philosophie', icon: '💭', color: '#7C3AED' },
    { name: 'Physique', icon: '⚛️', color: '#8B5CF6' },
    { name: 'Chimie', icon: '🧪', color: '#10B981' },
    { name: 'Biologie', icon: '🧬', color: '#059669' },
    { name: 'Géographie', icon: '🌍', color: '#DC2626' },
    { name: 'Histoire', icon: '🏛️', color: '#D97706' },
    { name: 'Anglais', icon: '🇬🇧', color: '#0891B2' },
    { name: 'Économie', icon: '💼', color: '#F59E0B' }
  ];

  const nineAFSubjectsBase = [
    { name: 'Mathématiques', icon: '📐', color: '#3B82F6' },
    { name: 'Physique', icon: '⚛️', color: '#8B5CF6' },
    { name: 'Kreyòl', icon: '🇭🇹', color: '#10B981' },
    { name: 'Sciences Naturelles', icon: '🌿', color: '#059669' },
    { name: 'Français', icon: '📖', color: '#DC2626' },
    { name: 'Sciences Sociales', icon: '🌍', color: '#D97706' },
    { name: 'Espagnol', icon: '🇪🇸', color: '#7C3AED' },
    { name: 'Anglais', icon: '🇺🇸', color: '#0891B2' }
  ];

  const subjectsBase = userData?.selectedClass === 'ns4' ? ns4SubjectsBase : nineAFSubjectsBase;
  
  // Merge with progress from database
  const subjects = subjectsBase.map(subject => {
    const progressData = getSubjectProgress(subject.name);
    return {
      ...subject,
      progress: progressData?.progress || 0
    };
  });

  // Fonction pour obtenir les initiales de l'utilisateur
  const getInitials = (name?: string) => {
    if (!name) return '?';
    const names = name.trim().split(' ');
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

  const pickImage = async () => {
    // Request permission
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert('Permission requise', 'Vous devez autoriser l\'acc\u00e8s \u00e0 vos photos pour changer votre photo de profil.');
      return;
    }

    // Open image picker
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setProfileImage(result.assets[0].uri);
    }
  };
  
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>

        {/* Header Banner with Gradient */}
        <LinearGradient
          colors={isDarkMode ? ['#4338ca', '#6366f1'] : ['#a5b4fc', '#c7d2fe']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerBanner}
        >
          <TouchableOpacity 
            style={styles.settingsButton}
            onPress={() => router.push('/settings')}
            activeOpacity={0.7}
          >
            <Text style={styles.settingsIcon}>⚙️</Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* Profile Info Card */}
        <View style={styles.profileCard}>
          <View style={[styles.avatarWrapper, { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }]}>
            <View style={[styles.avatarCircle, { backgroundColor: isDarkMode ? '#6366f1' : '#c7d2fe' }]}>
              {profileImage ? (
                <Image source={{ uri: profileImage }} style={styles.avatarImage} />
              ) : (
                <Text style={[styles.avatarInitials, { color: isDarkMode ? '#ffffff' : '#4338ca' }]}>
                  {getInitials(user?.name)}
                </Text>
              )}
            </View>
            <TouchableOpacity 
              style={[styles.editAvatarButton, { backgroundColor: isDarkMode ? '#6366f1' : '#818cf8' }]}
              onPress={pickImage}
              activeOpacity={0.8}
            >
              <Text style={styles.editAvatarIcon}>📷</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.infoCard, { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }]}>
            <Text style={[styles.userName, { color: colors.text }]}>
              {user?.name || 'Utilisateur'}
            </Text>
            <Text style={[styles.userEmail, { color: colors.textSecondary }]}>
              {user?.email || 'Non connecté'}
            </Text>
            {user?.selectedClass && (
              <View style={[styles.classBadge, { backgroundColor: isDarkMode ? '#312e81' : '#f3f4f6' }]}>
                <Text style={[styles.classBadgeText, { color: isDarkMode ? '#a78bfa' : '#6b7280' }]}>
                  🎓 {user.selectedClass === 'ns4' ? 'Nouveau Secondaire 4' : 
                       user.selectedClass === '9af' ? '9ème Année Fondamentale' : 
                       user.selectedClass}
                </Text>
              </View>
            )}
            {!user && (
              <TouchableOpacity 
                style={[styles.loginPrompt, { backgroundColor: isDarkMode ? '#6366f1' : '#818cf8' }]}
                onPress={() => router.push('/(auth)/login')}
                activeOpacity={0.8}
              >
                <Text style={styles.loginPromptText}>Se connecter</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: isDarkMode ? '#1e293b' : '#f9fafb' }]}>
            <View style={[styles.statIconContainer, { backgroundColor: isDarkMode ? '#1e3a8a' : '#eff6ff' }]}>
              <Text style={styles.statIcon}>🕐</Text>
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>0h</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Temps d'étude</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: isDarkMode ? '#1e293b' : '#f9fafb' }]}>
            <View style={[styles.statIconContainer, { backgroundColor: isDarkMode ? '#14532d' : '#f0fdf4' }]}>
              <Text style={styles.statIcon}>✅</Text>
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>0</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Cours terminés</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: isDarkMode ? '#1e293b' : '#f9fafb' }]}>
            <View style={[styles.statIconContainer, { backgroundColor: isDarkMode ? '#78350f' : '#fefce8' }]}>
              <Text style={styles.statIcon}>🎯</Text>
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>0%</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Progression</Text>
          </View>
        </View>

        {/* Progress by Subject */}
        <View style={styles.progressSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Progression par matière</Text>
          
          <View style={styles.subjectsStack}>
            {subjects.map((subject, index) => (
              <View 
                key={index}
                style={[
                  styles.subjectProgressCard,
                  { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }
                ]}
              >
                <View style={styles.subjectCardContent}>
                  <View style={styles.subjectInfo}>
                    <View style={[styles.subjectIconCircle, { backgroundColor: subject.color + '20' }]}>
                      <Text style={styles.subjectIconText}>{subject.icon}</Text>
                    </View>
                    <View style={styles.subjectTextContainer}>
                      <Text style={[styles.subjectNameText, { color: colors.text }]}>{subject.name}</Text>
                      <Text style={[styles.subjectProgressText, { color: colors.textSecondary }]}>
                        {subject.progress}% complété
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.subjectPercentageText, { color: subject.color }]}>
                    {subject.progress}%
                  </Text>
                </View>
                
                {/* Progress Bar */}
                <View style={[styles.progressBarContainer, { backgroundColor: isDarkMode ? '#334155' : '#e2e8f0' }]}>
                  <LinearGradient
                    colors={[subject.color, subject.color + 'dd']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[styles.progressBarFill, { width: `${subject.progress}%` }]}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.bottomSpacing} />

        {/* Bottom Navigation removed; Tabs provide navigation */}
      </ScrollView>
    </SafeAreaView>
  )
}

export default ProfileScreen

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  headerBanner: {
    height: 120,
    paddingHorizontal: 20,
    paddingTop: 20,
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
  },
  profileCard: {
    marginTop: -50,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  avatarWrapper: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: -50,
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  infoCard: {
    borderRadius: 20,
    padding: 24,
    paddingTop: 60,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    paddingTop: 40,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  backIcon: {
    fontSize: 20,
    color: '#333333',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsIcon: {
    fontSize: 20,
  },
  avatarCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
  },
  avatarIcon: {
    fontSize: 44,
  },
  avatarInitials: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: 1,
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#ffffff',
  },
  editAvatarIcon: {
    fontSize: 14,
  },
  userName: {
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 6,
    letterSpacing: 0.3,
  },
  userEmail: {
    fontSize: 14,
    marginBottom: 16,
    fontWeight: '500',
  },
  classBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  classBadgeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  loginPrompt: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  loginPromptText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  badgeChip: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  badgeChipAlt: {
    backgroundColor: '#ECFDF5',
  },
  badgeChipText: {
    color: '#3730A3',
    fontSize: 12,
    fontWeight: '600',
  },
  badgeChipTextAlt: {
    color: '#065F46',
  },
  quickActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  quickBtn: {
    flex: 1,
    backgroundColor: '#3B82F6',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  quickBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  quickBtnSecondary: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  quickBtnSecondaryText: {
    color: '#374151',
    fontWeight: '700',
    fontSize: 13,
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  statIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  statIcon: {
    fontSize: 22,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  sectionHeader: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  achievementsContainer: {
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 24,
  },
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  achievementLocked: {
    opacity: 0.6,
  },
  achievementIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  achievementEmoji: {
    fontSize: 28,
  },
  achievementEmojiLocked: {
    opacity: 0.4,
  },
  achievementContent: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  achievementTextLocked: {
    opacity: 0.6,
  },
  achievementDescription: {
    fontSize: 13,
    fontWeight: '500',
  },
  lockedBadge: {
    marginLeft: 8,
  },
  lockedIcon: {
    fontSize: 20,
  },
  progressSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 16,
    letterSpacing: 0.3,
  },
  subjectsStack: {
    gap: 12,
  },
  subjectProgressCard: {
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  subjectCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  subjectInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  subjectIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  subjectIconText: {
    fontSize: 24,
  },
  subjectTextContainer: {
    flex: 1,
  },
  subjectNameText: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  subjectProgressText: {
    fontSize: 13,
    fontWeight: '500',
  },
  subjectPercentageText: {
    fontSize: 24,
    fontWeight: '900',
    marginLeft: 12,
  },
  progressBarContainer: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  subjectsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  subjectCard: {
    width: '48%',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  subjectIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  subjectIcon: {
    fontSize: 28,
  },
  subjectName: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
    textAlign: 'center',
  },
  subjectPercentage: {
    fontSize: 18,
    fontWeight: '800',
  },
  bottomSpacing: {
    height: 24,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 8,
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  navItem: {
    alignItems: 'center',
    flex: 1,
  },
  navItemActive: {
    alignItems: 'center',
    flex: 1,
  },
  navIcon: {
    fontSize: 20,
    marginBottom: 3,
    color: '#9CA3AF',
  },
  navIconActive: {
    fontSize: 20,
    marginBottom: 3,
    color: '#3B82F6',
  },
  navLabel: {
    fontSize: 10,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  navLabelActive: {
    fontSize: 10,
    color: '#3B82F6',
    fontWeight: '600',
  },
})