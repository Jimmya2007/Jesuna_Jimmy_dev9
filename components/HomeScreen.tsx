import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme } from '../app/_layout';
import { useDrawer } from './DrawerProvider';
import { useUser } from './UserProvider';

const HomeScreen = () => {
  const { colors, isDarkMode } = useAppTheme();
  const { openMenuDrawer, openNotificationDrawer, unreadCount } = useDrawer();
  const { user, selectClass, isClassLocked, loading } = useUser();
  const [showClassSelectionModal, setShowClassSelectionModal] = useState(false);
  const [pendingClass, setPendingClass] = useState<'ns4' | '9af' | null>(null);
  const [pressedClass, setPressedClass] = useState<string | null>(null);
  

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const nameSlideAnim = useRef(new Animated.Value(0)).current;

  // Function to capitalize first letter of each word
  const capitalizeName = (name?: string) => {
    if (!name) return 'Élève';
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 800, easing: Easing.out(Easing.back(1.7)), useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 800, easing: Easing.out(Easing.back(1.1)), useNativeDriver: true })
    ]).start();

    setTimeout(() => {
      Animated.timing(progressAnim, { toValue: 1, duration: 1200, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
    }, 400);

    // Animate name: slide in from right, slide out to left, slide back in from right
    setTimeout(() => {
      Animated.loop(
        Animated.sequence([
          // Slide in from right (0 to 1)
          Animated.timing(nameSlideAnim, { 
            toValue: 1, 
            duration: 1500, 
            easing: Easing.out(Easing.ease),
            useNativeDriver: true 
          }),
          // Stay visible for 15 seconds
          Animated.delay(15000),
          // Slide out to left (1 to 2)
          Animated.timing(nameSlideAnim, { 
            toValue: 2, 
            duration: 1500, 
            easing: Easing.in(Easing.ease),
            useNativeDriver: true 
          }),
          // Wait 2 seconds before next cycle
          Animated.delay(2000),
          // Reset to right (2 to 0)
          Animated.timing(nameSlideAnim, { 
            toValue: 0, 
            duration: 0, 
            useNativeDriver: true 
          }),
        ])
      ).start();
    }, 500);
  }, []);

  const handleClassButtonPress = (classType: 'ns4' | '9af') => {
    if (!user) {
      // Show authentication options
      Alert.alert(
        'Authentification Requise',
        'Veuillez vous connecter ou créer un compte pour continuer',
        [
          {
            text: 'Annuler',
            style: 'cancel'
          },
          {
            text: 'Se connecter',
            onPress: () => router.push('/(auth)/login')
          },
          {
            text: 'S\'inscrire',
            onPress: () => router.push('/(auth)/register')
          }
        ]
      );
      return;
    }
    
    // If this class is already selected, go directly to subjects
    if (user.selectedClass === classType) {
      router.push('/(tabs)/subjects');
      return;
    }
    
    // If no class selected yet, show confirmation modal
    if (!user.selectedClass) {
      setPendingClass(classType);
      setShowClassSelectionModal(true);
      return;
    }
    
    // If trying to access a locked class, do nothing
    if (isClassLocked(classType)) {
      return;
    }
  };

  const handleConfirmClass = async () => {
    if (!pendingClass || !user) {
      return;
    }
    
    // Close modal immediately for better UX
    setShowClassSelectionModal(false);
    
    try {
      // Select the class
      await selectClass(pendingClass);
    } catch (error) {
      // Handle error silently
    }
    
    // Clear pending class
    setPendingClass(null);
    
    // Navigate to subjects page
    router.push('/(tabs)/subjects');
  };
  
  const handleCancelClassSelection = () => {
    setShowClassSelectionModal(false);
    setPendingClass(null);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.homeBackground }]}> 
      <View style={[styles.container, { backgroundColor: colors.homeBackground }]}> 
        <View style={styles.header}>
          <TouchableOpacity 
            style={[
              styles.menuButton, 
              { backgroundColor: isDarkMode ? '#374151' : colors.primary }
            ]} 
            onPress={openMenuDrawer}
            activeOpacity={0.8}
          > 
            <Text style={[styles.menuIcon, { color: isDarkMode ? colors.primary : '#FFFFFF' }]}>☰</Text>
          </TouchableOpacity>
          <View style={styles.headerRight}>
            <View>
              <TouchableOpacity 
                style={[
                  styles.notificationButton, 
                  { backgroundColor: isDarkMode ? '#374151' : '#FFFFFF' }
                ]} 
                onPress={openNotificationDrawer}
                activeOpacity={0.8}
              >
                <Text style={styles.notificationIcon}>🔔</Text>
              </TouchableOpacity>
              {unreadCount > 0 && (
                <View style={[styles.notificationBadge, { borderColor: isDarkMode ? colors.background : '#FFFFFF' }]}>
                  <Text style={styles.notificationBadgeText}>{unreadCount}</Text>
                </View>
              )}
            </View>
          </View>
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
            <Animated.Text 
              style={[
                styles.welcomeTitle,
                { 
                  color: colors.text,
                  transform: [
                    { 
                      translateX: nameSlideAnim.interpolate({
                        inputRange: [0, 1, 2],
                        outputRange: [300, 0, -300]  // Start right, center, exit left
                      })
                    }
                  ],
                  opacity: nameSlideAnim.interpolate({
                    inputRange: [0, 0.3, 1, 1.7, 2],
                    outputRange: [0, 1, 1, 1, 0]  // Fade in and fade out
                  })
                }
              ]}
            >
              Bonjour {capitalizeName(user?.fullName)}!
            </Animated.Text>
            <Animated.Text style={[styles.welcomeSubtitle, { color: colors.textSecondary }]}>
              {user?.selectedClass 
                ? 'Continuez votre parcours d\'excellence!' 
                : 'Choisissez votre classe pour commencer'}
            </Animated.Text>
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
                isClassLocked('ns4') && styles.lockedClass,
                pressedClass === 'ns4' && styles.classPressed
              ]}
              onPress={() => handleClassButtonPress('ns4')}
              onPressIn={() => setPressedClass('ns4')}
              onPressOut={() => setPressedClass(null)}
              disabled={isClassLocked('ns4') && user?.selectedClass !== 'ns4'}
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
                  <Text style={[styles.className, { color: '#FFFFFF' }, isClassLocked('ns4') && user?.selectedClass !== 'ns4' && styles.lockedText]}>Nouveau Secondaire 4</Text>
                  <Text style={[styles.classLevel, { color: 'rgba(255,255,255,0.9)' }, isClassLocked('ns4') && user?.selectedClass !== 'ns4' && styles.lockedText]}>{user?.selectedClass && user.selectedClass !== 'ns4' ? 'Verrouillé' : 'Niveau avancé'}</Text>
                </View>
                <View style={styles.arrowContainer}>
                  <Text style={[styles.arrow, isClassLocked('ns4') && user?.selectedClass !== 'ns4' && styles.lockedText]}>{user?.selectedClass === 'ns4' ? '✓' : isClassLocked('ns4') ? '🔒' : '→'}</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[
                styles.classButtonWrapper,
                isClassLocked('9af') && styles.lockedClass,
                pressedClass === '9af' && styles.classPressed
              ]}
              onPress={() => handleClassButtonPress('9af')}
              onPressIn={() => setPressedClass('9af')}
              onPressOut={() => setPressedClass(null)}
              disabled={isClassLocked('9af') && user?.selectedClass !== '9af'}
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
                  <Text style={[styles.className, { color: '#FFFFFF' }, isClassLocked('9af') && user?.selectedClass !== '9af' && styles.lockedText]}>9e Année Fondamentale</Text>
                  <Text style={[styles.classLevel, { color: 'rgba(255,255,255,0.9)' }, isClassLocked('9af') && user?.selectedClass !== '9af' && styles.lockedText]}>{user?.selectedClass && user.selectedClass !== '9af' ? 'Verrouillé' : 'Niveau de base'}</Text>
                </View>
                <View style={styles.arrowContainer}>
                  <Text style={[styles.arrow, isClassLocked('9af') && user?.selectedClass !== '9af' && styles.lockedText]}>{user?.selectedClass === '9af' ? '✓' : isClassLocked('9af') ? '🔒' : '→'}</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Info message positioned just a few pixels below the class selection */}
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
              {user?.selectedClass 
                ? 'Vous êtes inscrit en ' + (user.selectedClass === 'ns4' ? 'Nouveau Secondaire 4' : '9e Année Fondamentale') + '. Continuez à travailler dur pour atteindre vos objectifs!' 
                : 'Choisissez une seule classe. L\'autre sera verrouillée pour éviter la confusion.'}
            </Text>
          </View>
        </View>

        {showClassSelectionModal && (
          <View style={styles.sheetOverlay}>
            <TouchableOpacity 
              style={StyleSheet.absoluteFill} 
              activeOpacity={1} 
              onPress={handleCancelClassSelection}
            />
            <View style={[styles.sheet, { backgroundColor: isDarkMode ? '#1e293b' : '#FFFFFF' }]}>
              <View style={[styles.sheetHandle, { backgroundColor: isDarkMode ? '#475569' : '#D1D5DB' }]} />
              <Text style={[styles.sheetTitle, { color: colors.text }]}>Confirmer votre choix</Text>
              <Text style={[styles.sheetSubtitle, { color: colors.textSecondary }]}>Êtes-vous sûr de vouloir choisir {pendingClass === 'ns4' ? 'Nouveau Secondaire 4' : '9e Année Fondamentale'} ? L'autre classe sera verrouillée.</Text>
              <View style={styles.sheetOptions}>
                <TouchableOpacity 
                  style={[
                    styles.confirmButton, 
                    { backgroundColor: pendingClass === 'ns4' ? '#7C3AED' : '#3B82F6' }
                  ]} 
                  onPress={handleConfirmClass}
                  activeOpacity={0.8}
                >
                  <Text style={styles.confirmButtonText}>✓ Confirmer</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity 
                style={styles.sheetCancel} 
                onPress={handleCancelClassSelection}
                activeOpacity={0.8}
              >
                <Text style={[styles.sheetCancelText, { color: colors.textSecondary }]}>Annuler</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, padding: 16 },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 12,
  },
  menuButton: { 
    width: 44, 
    height: 44, 
    borderRadius: 12, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginTop: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  menuIcon: { fontSize: 18, fontWeight: '600' },
  notificationButton: { 
    width: 44, 
    height: 44, 
    borderRadius: 12, 
    justifyContent: 'center', 
    alignItems: 'center', 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.15, 
    shadowRadius: 8, 
    elevation: 5, 
    marginTop: 30,
  },
  notificationIcon: { fontSize: 18 },
  headerRight: { margin: 10, flexDirection: 'row', alignItems: 'center' },
  notificationBadge: { 
    position: 'absolute', 
    top: 25, 
    right: -5, 
    backgroundColor: '#ef4444', 
    borderRadius: 10, 
    minWidth: 20, 
    height: 20, 
    justifyContent: 'center', 
    alignItems: 'center', 
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  notificationBadgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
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
    overflow: 'hidden',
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
  welcomeTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  welcomeTitle: { fontSize: 18, fontWeight: '800', color: '#333333', letterSpacing: 0.3 },
  animatedName: {
    fontWeight: '900',
    textShadowColor: 'rgba(124, 58, 237, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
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
  lockedClass: { 
    opacity: 0.6,
    shadowOpacity: 0.1,
  },
  lockedText: { color: '#D1D5DB' },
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
  sheetOverlay: { 
    position: 'absolute', 
    left: 0, 
    right: 0, 
    top: 0, 
    bottom: 0, 
    backgroundColor: 'rgba(0,0,0,0.4)', 
    justifyContent: 'flex-end',
  },
  sheet: { 
    backgroundColor: '#FFFFFF', 
    borderTopLeftRadius: 24, 
    borderTopRightRadius: 24, 
    padding: 24, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: -4 }, 
    shadowOpacity: 0.2, 
    shadowRadius: 12, 
    elevation: 16,
  },
  sheetHandle: { 
    alignSelf: 'center', 
    width: 40, 
    height: 5, 
    borderRadius: 3, 
    backgroundColor: '#D1D5DB', 
    marginBottom: 16,
  },
  sheetTitle: { 
    fontSize: 20, 
    fontWeight: '800', 
    color: '#111827',
    marginBottom: 6,
    letterSpacing: 0.3,
  },
  sheetSubtitle: { 
    fontSize: 14, 
    color: '#6B7280', 
    marginBottom: 20,
    fontWeight: '500',
  },
  sheetOptions: { gap: 12 },
  sheetOption: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 16, 
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  sheetOptionEmoji: { 
    marginRight: 14, 
    fontSize: 24,
  },
  sheetOptionText: { 
    fontSize: 16, 
    fontWeight: '700', 
    color: '#111827',
    letterSpacing: 0.2,
  },
  confirmButton: {
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  sheetCancel: { 
    marginTop: 12, 
    alignSelf: 'center', 
    paddingVertical: 12, 
    paddingHorizontal: 24,
  },
  sheetCancelText: { 
    color: '#6B7280', 
    fontWeight: '700',
    fontSize: 15,
  },
});
