import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, TouchableOpacity, View, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useAppTheme } from './_layout';
import { useAuth } from './contexts/AuthContext';
import { useUser } from '../components/UserProvider';

export default function IndexScreen() {
  const { colors, isDarkMode } = useAppTheme();
  const { user: authUser, loading: authLoading } = useAuth();
  const { user, continueAsGuest, isGuest, selectClass } = useUser();
  const [pressedClass, setPressedClass] = useState<string | null>(null);
  const loading = authLoading;

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 800, easing: Easing.out(Easing.back(1.7)), useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 800, easing: Easing.out(Easing.back(1.1)), useNativeDriver: true })
    ]).start();

    setTimeout(() => {
      Animated.timing(progressAnim, { toValue: 1, duration: 1200, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
    }, 400);
  }, []);

  // Handle navigation based on authentication and class selection
  useEffect(() => {
    if (!loading) {
      // If not authenticated and not guest, set as guest automatically
      if (!authUser && !isGuest) {
        continueAsGuest();
        router.replace('/(tabs)');
      }
      // If authenticated user has a class, redirect to tabs
      else if (user && user.selectedClass) {
        router.replace('/(tabs)');
      }
      // If guest user, redirect to tabs
      else if (isGuest) {
        router.replace('/(tabs)');
      }
      // If authenticated user has no class, stay on this page for class selection
    }
  }, [loading, authUser, isGuest, user]);

  const handleClassButtonPress = async (classType: 'ns4' | '9af') => {
    if (user) {
      setPressedClass(classType);
      try {
        await selectClass(classType);
        // Navigation will happen automatically via useEffect when class is set
      } catch (error) {
        console.error('Error selecting class:', error);
        setPressedClass(null);
      }
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.homeBackground }]}>
        <View style={[styles.container, { backgroundColor: colors.homeBackground }]}>
          <Text style={[styles.loadingText, { color: colors.text }]}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.homeBackground }]}> 
      <View style={[styles.container, { backgroundColor: colors.homeBackground }]}> 
        <View style={styles.header}>
          <View style={styles.headerSpacer} />
        </View>

        <View style={{ flex: 1 }}>
          <View style={styles.logoSection}>
            <View style={styles.logoContainer}>
              <View style={[styles.logo, { backgroundColor: isDarkMode ? '#6366f1' : '#4A90E2' }]}>
                <Text style={styles.logoIcon}>🎓</Text>
              </View>
              <Text style={[styles.brandName, { color: colors.text }]}>9&Bacc</Text>
            </View>
            <Text style={[styles.title, { color: isDarkMode ? '#818cf8' : colors.primary }]}>Revision</Text>
          </View>

          <Animated.View style={[
            styles.welcomeCard, 
            { 
              backgroundColor: isDarkMode ? '#1e293b' : '#FFFFFF',
              borderColor: isDarkMode ? 'rgba(139, 92, 246, 0.3)' : 'rgba(139, 92, 246, 0.15)',
            }, 
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }, { scale: scaleAnim }] }
          ]}>
            <View style={[
              styles.flagCircle,
              { 
                backgroundColor: isDarkMode ? '#7c3aed' : '#8B5CF6',
                borderColor: isDarkMode ? 'rgba(139, 92, 246, 0.4)' : 'rgba(139, 92, 246, 0.2)',
              }
            ]}>
              <Text style={styles.flagIcon}>🇭🇹</Text>
            </View>
            <Animated.Text style={[styles.welcomeTitle, { color: colors.text }]}>Bienvenue!</Animated.Text>
            <Animated.Text style={[styles.welcomeSubtitle, { color: colors.textSecondary }]}>Choisissez votre classe pour commencer</Animated.Text>
            <View style={[styles.progressBar, { backgroundColor: isDarkMode ? '#374151' : '#E5E7EB' }]}>
              <Animated.View style={[
                styles.progressFill, 
                { 
                  width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
                  backgroundColor: isDarkMode ? '#a78bfa' : '#8B5CF6',
                }
              ]} />
            </View>
          </Animated.View>

          <View style={styles.classOptions}>
            <TouchableOpacity 
              style={[
                styles.classButtonWrapper,
                pressedClass === 'ns4' && styles.classPressed
              ]}
              onPress={() => handleClassButtonPress('ns4')}
              onPressIn={() => setPressedClass('ns4')}
              onPressOut={() => setPressedClass(null)}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={isDarkMode ? ['#7c3aed', '#6d28d9', '#5b21b6'] : ['#9333ea', '#7c3aed', '#6d28d9']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.classButton1}
              >
                <View style={styles.classIconContainer}>
                  <Text style={styles.classIcon}>📚</Text>
                </View>
                <View style={styles.classInfo}>
                  <Text style={[styles.className, { color: '#FFFFFF' }]}>Nouveau Secondaire 4</Text>
                  <Text style={[styles.classLevel, { color: 'rgba(255,255,255,0.9)' }]}>Niveau avancé</Text>
                </View>
                <View style={styles.arrowContainer}>
                  <Text style={styles.arrow}>→</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[
                styles.classButtonWrapper,
                pressedClass === '9af' && styles.classPressed
              ]}
              onPress={() => handleClassButtonPress('9af')}
              onPressIn={() => setPressedClass('9af')}
              onPressOut={() => setPressedClass(null)}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={isDarkMode ? ['#2563eb', '#1d4ed8', '#1e40af'] : ['#3b82f6', '#2563eb', '#1d4ed8']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.classButton2}
              >
                <View style={styles.classIconContainer}>
                  <Text style={styles.classIcon}>🎒</Text>
                </View>
                <View style={styles.classInfo}>
                  <Text style={[styles.className, { color: '#FFFFFF' }]}>9e Année Fondamentale</Text>
                  <Text style={[styles.classLevel, { color: 'rgba(255,255,255,0.9)' }]}>Niveau de base</Text>
                </View>
                <View style={styles.arrowContainer}>
                  <Text style={styles.arrow}>→</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <View style={[
            styles.infoBanner, 
            { 
              backgroundColor: isDarkMode ? '#1e3a5a' : colors.card, 
              borderLeftColor: isDarkMode ? '#60a5fa' : colors.primary,
            }
          ]}> 
            <View style={[styles.infoBadge, { backgroundColor: isDarkMode ? '#1e40af' : '#DBEAFE' }]}>
              <Text style={[styles.infoBadgeText, { color: isDarkMode ? '#bfdbfe' : '#1D4ED8' }]}>Info</Text>
            </View>
            <Text style={[styles.infoBannerText, { color: isDarkMode ? '#bfdbfe' : colors.text }]}>
              Connectez-vous pour accéder aux cours et quiz
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, padding: 16 },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 12,
  },
  headerSpacer: { height: 44, marginTop: 30 },
  loadingText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 100,
  },
  logoSection: { alignItems: 'center', marginBottom: 12 },
  logoContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  logo: { 
    backgroundColor: '#4A90E2', 
    width: 40, 
    height: 40, 
    borderRadius: 12, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginRight: 10,
    shadowColor: '#4A90E2',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  logoIcon: { fontSize: 20, color: '#FFFFFF' },
  brandName: { fontSize: 24, fontWeight: '800', color: '#000000', letterSpacing: 0.5 },
  title: { fontSize: 26, fontWeight: '900', color: '#1D4ED8', letterSpacing: 0.5 },
  welcomeCard: { 
    backgroundColor: '#FFFFFF', 
    borderRadius: 20, 
    padding: 16, 
    alignItems: 'center', 
    marginBottom: 12, 
    shadowColor: '#8B5CF6', 
    shadowOffset: { width: 0, height: 6 }, 
    shadowOpacity: 0.2, 
    shadowRadius: 12, 
    elevation: 8, 
    borderWidth: 1, 
    borderColor: 'rgba(139, 92, 246, 0.15)',
  },
  flagCircle: { 
    backgroundColor: '#8B5CF6', 
    width: 60, 
    height: 60, 
    borderRadius: 30, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 10, 
    shadowColor: '#8B5CF6', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.3, 
    shadowRadius: 8, 
    elevation: 6,
    borderWidth: 3,
    borderColor: 'rgba(139, 92, 246, 0.2)',
  },
  flagIcon: { fontSize: 28 },
  welcomeTitle: { fontSize: 18, fontWeight: '800', color: '#333333', marginBottom: 6, letterSpacing: 0.3 },
  welcomeSubtitle: { fontSize: 13, color: '#888888', marginBottom: 12, fontWeight: '500' },
  progressBar: { 
    width: 120, 
    height: 6, 
    backgroundColor: '#E5E7EB', 
    borderRadius: 3, 
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  progressFill: { 
    height: 6, 
    backgroundColor: '#8B5CF6', 
    borderRadius: 3, 
    shadowColor: '#8B5CF6', 
    shadowOffset: { width: 0, height: 0 }, 
    shadowOpacity: 0.6, 
    shadowRadius: 4,
  },
  classOptions: { marginBottom: 8 },
  classButtonWrapper: {
    marginBottom: 10,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  classButton1: { 
    borderRadius: 16, 
    padding: 16, 
    flexDirection: 'row', 
    alignItems: 'center',
  },
  classButton2: { 
    borderRadius: 16, 
    padding: 16, 
    flexDirection: 'row', 
    alignItems: 'center',
  },
  classIconContainer: { 
    backgroundColor: 'rgba(255, 255, 255, 0.25)', 
    width: 44, 
    height: 44, 
    borderRadius: 12, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  classIcon: { fontSize: 22 },
  classInfo: { flex: 1 },
  className: { 
    fontSize: 15, 
    fontWeight: '800', 
    color: '#FFFFFF', 
    marginBottom: 3,
    letterSpacing: 0.3,
  },
  classLevel: { 
    fontSize: 12, 
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
  },
  arrowContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrow: { 
    fontSize: 18, 
    color: '#FFFFFF', 
    fontWeight: '800',
  },
  classPressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.95,
  },
  infoBanner: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#FFFFFF', 
    marginHorizontal: 8, 
    marginTop: 4, 
    padding: 10, 
    borderRadius: 12, 
    borderLeftWidth: 3, 
    borderLeftColor: '#3B82F6', 
    shadowColor: '#3B82F6', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 4, 
    elevation: 3,
  },
  infoBadge: { 
    backgroundColor: '#DBEAFE', 
    paddingHorizontal: 8, 
    paddingVertical: 4, 
    borderRadius: 8, 
    marginRight: 8,
  },
  infoBadgeText: { 
    color: '#1D4ED8', 
    fontWeight: '800', 
    fontSize: 10,
    letterSpacing: 0.5,
  },
  infoBannerText: { 
    flex: 1, 
    color: '#374151', 
    fontSize: 11, 
    lineHeight: 16,
    fontWeight: '600',
  },
});
