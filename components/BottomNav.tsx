import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useAppTheme } from '../app/_layout';

const BottomNav = () => {
  const { colors } = useAppTheme();
  
  const navItems = [
    { label: 'Accueil', route: '/', icon: '🏠' },
    { label: 'Cours', route: '/subjects', icon: '📚' },
    { label: 'Notes', route: '/(tabs)/grades', icon: '📊' },
    { label: 'Planning', route: '/planning', icon: '📅' },
    { label: 'Profil', route: '/profile', icon: '👤' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
      {navItems.map((item) => (
        <TouchableOpacity
          key={item.route}
          style={styles.navItem}
          onPress={() => router.push(item.route as any)}
        >
          <Text style={styles.icon}>{item.icon}</Text>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{item.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingVertical: 10,
    paddingBottom: 20,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 24,
    marginBottom: 4,
  },
  label: {
    fontSize: 12,
  },
});

export default BottomNav;
