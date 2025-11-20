import React, { useEffect, useRef, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, Animated, Dimensions, StyleSheet, ScrollView, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useDrawer } from './DrawerProvider';
import { router } from 'expo-router';
import { useUser } from './UserProvider';
import { useAppTheme } from '../app/_layout';

const { width } = Dimensions.get('window');

export default function MenuDrawer() {
  const { isMenuOpen, closeMenuDrawer } = useDrawer();
  const { user, logout, isGuest } = useUser();
  const { colors, isDarkMode, toggleTheme } = useAppTheme();
  const translateX = useRef(new Animated.Value(-width)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const [pressedItem, setPressedItem] = useState<string | null>(null);

  useEffect(() => {
    if (isMenuOpen) {
      Animated.parallel([
        Animated.timing(translateX, { toValue: 0, duration: 250, useNativeDriver: true }),
        Animated.timing(backdropOpacity, { toValue: 0.35, duration: 250, useNativeDriver: true })
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateX, { toValue: -width, duration: 250, useNativeDriver: true }),
        Animated.timing(backdropOpacity, { toValue: 0, duration: 250, useNativeDriver: true })
      ]).start();
    }
  }, [isMenuOpen]);

  const handleLogout = async () => {
    closeMenuDrawer();
    await logout();
    // Redirect to login page
    router.replace('/(auth)/login');
  };

  const go = (href: string) => {
    closeMenuDrawer();
    router.push(href as any);
  };

  const classType = user?.selectedClass; // 'ns4' | '9af' | undefined
  const isNS4 = classType === 'ns4';

  const programHref = '/programme-overview'; // Universal programme overview page
  const examsHref = isNS4 ? '/examens-ns4' : '/examens-9e';
  const coursesHref = isNS4 ? '/ns4-courses' : '/subjects';
  const gradesHref = '/(tabs)/grades'; // Same grades page for both classes

  return (
    <Modal transparent visible={isMenuOpen} animationType="none" onRequestClose={closeMenuDrawer}>
      <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}> 
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={closeMenuDrawer} />
      </Animated.View>

      <Animated.View style={[styles.drawer, { transform: [{ translateX }], backgroundColor: colors.card }]}> 
        {/* User Header with Gradient */}
        <LinearGradient
          colors={isDarkMode ? ['#1e3a8a', '#1e293b'] : ['#4A90E2', '#357ABD']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.userHeader}
        >
          <LinearGradient
            colors={['#ffffff', '#e0e7ff']}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>{(user?.fullName || 'U').slice(0,1).toUpperCase()}</Text>
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <Text style={[styles.userName, { color: '#ffffff' }]}>{user?.fullName || 'Invité'}</Text>
            {isGuest && (
              <Text style={[styles.guestBadge, { color: '#fbbf24' }]}>⭐ Mode Invité</Text>
            )}
            <Text style={[styles.userSub, { color: 'rgba(255,255,255,0.85)' }]}>
              {classType ? (isNS4 ? 'NS4 sélectionné' : '9e AF sélectionné') : 'Aucune classe sélectionnée'}
            </Text>
          </View>
          <TouchableOpacity 
            onPress={closeMenuDrawer}
            style={styles.closeButton}
          >
            <Text style={[styles.close, { color: '#ffffff' }]}>✕</Text>
          </TouchableOpacity>
        </LinearGradient>

        <ScrollView contentContainerStyle={styles.menuItems}>
          {/* Quick Actions */}
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Accès rapide</Text>

          <TouchableOpacity 
            style={[
              styles.item, 
              pressedItem === 'courses' && styles.itemPressed,
              { backgroundColor: pressedItem === 'courses' ? colors.border : 'transparent' }
            ]} 
            onPress={() => go(coursesHref)}
            onPressIn={() => setPressedItem('courses')}
            onPressOut={() => setPressedItem(null)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, { backgroundColor: isDarkMode ? '#1e3a8a' : '#EBF4FF' }]}>
              <Text style={styles.itemIcon}>📚</Text>
            </View>
            <View style={styles.itemCol}>
              <Text style={[styles.itemText, { color: colors.text }]}>Mes Cours</Text>
              <Text style={[styles.itemSub, { color: colors.textTertiary }]}>
                {isNS4 ? 'Nouveau Secondaire 4' : '9ème Année Fondamentale'}
              </Text>
            </View>
            <Text style={[styles.chevron, { color: colors.textTertiary }]}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.item, 
              pressedItem === 'grades' && styles.itemPressed,
              { backgroundColor: pressedItem === 'grades' ? colors.border : 'transparent' }
            ]} 
            onPress={() => go(gradesHref)}
            onPressIn={() => setPressedItem('grades')}
            onPressOut={() => setPressedItem(null)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, { backgroundColor: isDarkMode ? '#1e3a5a' : '#FFF4E6' }]}>
              <Text style={styles.itemIcon}>📊</Text>
            </View>
            <View style={styles.itemCol}>
              <Text style={[styles.itemText, { color: colors.text }]}>Notes</Text>
              <Text style={[styles.itemSub, { color: colors.textTertiary }]}>Voir votre progression</Text>
            </View>
            <Text style={[styles.chevron, { color: colors.textTertiary }]}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.item, 
              pressedItem === 'exams' && styles.itemPressed,
              { backgroundColor: pressedItem === 'exams' ? colors.border : 'transparent' }
            ]} 
            onPress={() => go(examsHref)}
            onPressIn={() => setPressedItem('exams')}
            onPressOut={() => setPressedItem(null)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, { backgroundColor: isDarkMode ? '#2d1e3a' : '#F3E8FF' }]}>
              <Text style={styles.itemIcon}>📝</Text>
            </View>
            <View style={styles.itemCol}>
              <Text style={[styles.itemText, { color: colors.text }]}>Examens</Text>
              <Text style={[styles.itemSub, { color: colors.textTertiary }]}>Examens passés</Text>
            </View>
            <Text style={[styles.chevron, { color: colors.textTertiary }]}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.item, 
              pressedItem === 'program' && styles.itemPressed,
              { backgroundColor: pressedItem === 'program' ? colors.border : 'transparent' }
            ]} 
            onPress={() => go(programHref)}
            onPressIn={() => setPressedItem('program')}
            onPressOut={() => setPressedItem(null)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, { backgroundColor: isDarkMode ? '#1e3a2d' : '#E8F5E9' }]}>
              <Text style={styles.itemIcon}>📄</Text>
            </View>
            <View style={styles.itemCol}>
              <Text style={[styles.itemText, { color: colors.text }]}>Programme</Text>
              <Text style={[styles.itemSub, { color: colors.textTertiary }]}>Objectifs et compétences</Text>
            </View>
            <Text style={[styles.chevron, { color: colors.textTertiary }]}>›</Text>
          </TouchableOpacity>

          {/* Appearance */}
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Apparence</Text>
          <TouchableOpacity 
            style={[
              styles.item, 
              pressedItem === 'theme' && styles.itemPressed,
              { backgroundColor: pressedItem === 'theme' ? colors.border : 'transparent' }
            ]} 
            onPress={() => { toggleTheme(); }}
            onPressIn={() => setPressedItem('theme')}
            onPressOut={() => setPressedItem(null)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, { backgroundColor: isDarkMode ? '#3a2d1e' : '#FFF9E6' }]}>
              <Text style={styles.itemIcon}>{isDarkMode ? '🌙' : '☀️'}</Text>
            </View>
            <View style={styles.itemCol}>
              <Text style={[styles.itemText, { color: colors.text }]}>Mode sombre</Text>
              <Text style={[styles.itemSub, { color: colors.textTertiary }]}>{isDarkMode ? 'Activé' : 'Désactivé'}</Text>
            </View>
            <View style={[
              styles.toggleIndicator,
              { backgroundColor: isDarkMode ? '#4A90E2' : '#E0E0E0' }
            ]}>
              <View style={[
                styles.toggleCircle,
                { transform: [{ translateX: isDarkMode ? 14 : 0 }] }
              ]} />
            </View>
          </TouchableOpacity>

          {/* Settings & Help */}
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Préférences</Text>
          <TouchableOpacity 
            style={[
              styles.item, 
              pressedItem === 'settings' && styles.itemPressed,
              { backgroundColor: pressedItem === 'settings' ? colors.border : 'transparent' }
            ]} 
            onPress={() => go('/settings')}
            onPressIn={() => setPressedItem('settings')}
            onPressOut={() => setPressedItem(null)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, { backgroundColor: isDarkMode ? '#2d2d3a' : '#F5F5F5' }]}>
              <Text style={styles.itemIcon}>⚙️</Text>
            </View>
            <View style={styles.itemCol}>
              <Text style={[styles.itemText, { color: colors.text }]}>Paramètres</Text>
              <Text style={[styles.itemSub, { color: colors.textTertiary }]}>Langue, stockage, app</Text>
            </View>
            <Text style={[styles.chevron, { color: colors.textTertiary }]}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.item, 
              pressedItem === 'help' && styles.itemPressed,
              { backgroundColor: pressedItem === 'help' ? colors.border : 'transparent' }
            ]} 
            onPress={() => go('/aide-feedback')}
            onPressIn={() => setPressedItem('help')}
            onPressOut={() => setPressedItem(null)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, { backgroundColor: isDarkMode ? '#1e3a3a' : '#E0F2F1' }]}>
              <Text style={styles.itemIcon}>❓</Text>
            </View>
            <View style={styles.itemCol}>
              <Text style={[styles.itemText, { color: colors.text }]}>Aide & Feedback</Text>
              <Text style={[styles.itemSub, { color: colors.textTertiary }]}>Nous contacter</Text>
            </View>
            <Text style={[styles.chevron, { color: colors.textTertiary }]}>›</Text>
          </TouchableOpacity>

          {/* Logout */}
          <TouchableOpacity 
            style={[
              styles.item, 
              styles.logoutItem,
              pressedItem === 'logout' && styles.itemPressed,
              { backgroundColor: pressedItem === 'logout' ? '#FEE2E2' : 'transparent' }
            ]} 
            onPress={handleLogout}
            onPressIn={() => setPressedItem('logout')}
            onPressOut={() => setPressedItem(null)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, { backgroundColor: '#FEE2E2' }]}>
              <Text style={styles.itemIcon}>🚪</Text>
            </View>
            <Text style={[styles.itemText, { color: '#DC2626', fontWeight: '600' }]}>Se déconnecter</Text>
          </TouchableOpacity>

          <View style={{ height: 12 }} />
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

const DRAWER_WIDTH = Math.min(width * 0.84, 340);

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000'
  },
  drawer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: DRAWER_WIDTH,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 10,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 20,
    paddingTop: 50,
  },
  closeButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarText: { color: '#4A90E2', fontWeight: '800', fontSize: 20 },
  userName: { fontSize: 17, fontWeight: '700', marginBottom: 2 },
  guestBadge: { fontSize: 11, fontWeight: '600', marginBottom: 2 },
  userSub: { fontSize: 13, fontWeight: '500' },
  close: { fontSize: 20 },

  menuItems: { paddingVertical: 8, paddingBottom: 16 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 8,
    marginVertical: 2,
    borderRadius: 12,
  },
  itemPressed: {
    transform: [{ scale: 0.98 }],
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  itemCol: { flex: 1 },
  itemIcon: { fontSize: 20 },
  itemText: { fontSize: 15, fontWeight: '600', marginBottom: 2 },
  itemSub: { fontSize: 12, fontWeight: '400' },
  chevron: { fontSize: 24, fontWeight: '300' },
  toggleIndicator: {
    width: 44,
    height: 24,
    borderRadius: 12,
    padding: 2,
    justifyContent: 'center',
  },
  toggleCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  logoutItem: {
    marginTop: 12,
  }
});
