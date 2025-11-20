import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppTheme } from '../app/_layout';
import { useDrawer } from './DrawerProvider';

const { width } = Dimensions.get('window');

export default function NotificationDrawer() {
  const { 
    isNotificationOpen, 
    closeNotificationDrawer, 
    notifications, 
    markAsRead, 
    markAllAsRead 
  } = useDrawer();
  const { colors, isDarkMode } = useAppTheme();
  const [showUnread, setShowUnread] = useState(true);
  const [pressedItem, setPressedItem] = useState<string | null>(null);
  const translateX = useRef(new Animated.Value(width)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isNotificationOpen) {
      Animated.parallel([
        Animated.timing(translateX, { toValue: 0, duration: 250, useNativeDriver: true }),
        Animated.timing(backdropOpacity, { toValue: 0.35, duration: 250, useNativeDriver: true })
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateX, { toValue: width, duration: 250, useNativeDriver: true }),
        Animated.timing(backdropOpacity, { toValue: 0, duration: 250, useNativeDriver: true })
      ]).start();
    }
  }, [isNotificationOpen]);

  const filteredNotifications = showUnread ? notifications.filter(n => n.unread) : notifications;
  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <Modal transparent visible={isNotificationOpen} animationType="none" onRequestClose={closeNotificationDrawer}>
      <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}> 
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={closeNotificationDrawer} />
      </Animated.View>

      <Animated.View style={[styles.drawer, { transform: [{ translateX }], backgroundColor: colors.card }]}> 
        {/* Header with Gradient */}
        <LinearGradient
          colors={isDarkMode ? ['#7c3aed', '#4c1d95'] : ['#8b5cf6', '#6d28d9']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <View style={styles.headerLeft}>
              <Text style={styles.headerText}>Notifications</Text>
              {unreadCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{unreadCount}</Text>
                </View>
              )}
            </View>
            <TouchableOpacity 
              onPress={closeNotificationDrawer}
              style={styles.closeButton}
            >
              <Text style={styles.close}>✕</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Toolbar */}
        <View style={[styles.toolbar, { backgroundColor: colors.card }]}>
          <View style={[styles.segmentedControl, { backgroundColor: isDarkMode ? '#1f2937' : '#f3f4f6' }]}>
            <TouchableOpacity 
              style={[styles.segment, showUnread && [styles.segmentActive, { backgroundColor: isDarkMode ? '#374151' : '#ffffff' }]]} 
              onPress={() => setShowUnread(true)}
              activeOpacity={0.7}
            >
              <Text style={[styles.segmentText, { color: colors.textSecondary }, showUnread && [styles.segmentTextActive, { color: colors.text }]]}>
                Non lues
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.segment, !showUnread && [styles.segmentActive, { backgroundColor: isDarkMode ? '#374151' : '#ffffff' }]]} 
              onPress={() => setShowUnread(false)}
              activeOpacity={0.7}
            >
              <Text style={[styles.segmentText, { color: colors.textSecondary }, !showUnread && [styles.segmentTextActive, { color: colors.text }]]}>
                Toutes
              </Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity activeOpacity={0.7} onPress={markAllAsRead}>
            <Text style={[styles.markAll, { color: isDarkMode ? '#a78bfa' : '#7c3aed' }]}>Tout marquer</Text>
          </TouchableOpacity>
        </View>

        {/* Notifications List */}
        <ScrollView 
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        >
          {filteredNotifications.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🔔</Text>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>Aucune notification</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                {showUnread ? 'Vous êtes à jour !' : 'Aucune notification pour le moment'}
              </Text>
            </View>
          ) : (
            filteredNotifications.map((n) => (
              <TouchableOpacity
                key={n.id}
                activeOpacity={0.7}
                onPress={() => markAsRead(n.id)}
                onPressIn={() => setPressedItem(n.id)}
                onPressOut={() => setPressedItem(null)}
                style={[
                  styles.card,
                  { 
                    backgroundColor: n.unread 
                      ? (isDarkMode ? '#1e1b4b' : '#f5f3ff')
                      : colors.surface,
                    borderColor: n.unread
                      ? (isDarkMode ? '#4c1d95' : '#e9d5ff')
                      : colors.border
                  },
                  pressedItem === n.id && styles.cardPressed
                ]}
              >
                {n.unread && <View style={styles.unreadDot} />}
                
                <View style={[styles.iconContainer, { backgroundColor: n.iconBg }]}>
                  <Text style={styles.cardIcon}>{n.icon}</Text>
                </View>
                
                <View style={styles.cardContent}>
                  <View style={styles.cardHeader}>
                    <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>
                      {n.title}
                    </Text>
                    <Text style={[styles.cardTime, { color: colors.textTertiary }]}>{n.time}</Text>
                  </View>
                  <Text style={[styles.cardBody, { color: colors.textSecondary }]} numberOfLines={2}>
                    {n.body}
                  </Text>
                  {n.category && (
                    <View style={[styles.categoryBadge, { backgroundColor: isDarkMode ? '#374151' : '#f3f4f6' }]}>
                      <Text style={[styles.categoryText, { color: colors.textTertiary }]}>{n.category}</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            ))
          )}
          <View style={{ height: 20 }} />
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

const DRAWER_WIDTH = Math.min(width * 0.86, 360);

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000'
  },
  drawer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: DRAWER_WIDTH,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 10,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 16,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#ffffff',
  },
  badge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    minWidth: 24,
    alignItems: 'center',
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  closeButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  close: {
    fontSize: 20,
    color: '#ffffff',
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  segmentedControl: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 3,
  },
  segment: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  segmentActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '500',
  },
  segmentTextActive: {
    fontWeight: '700',
  },
  markAll: {
    fontSize: 13,
    fontWeight: '600',
  },
  list: {
    padding: 16,
    paddingTop: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
    opacity: 0.5,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  cardPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  unreadDot: {
    position: 'absolute',
    top: 18,
    left: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#8b5cf6',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardIcon: {
    fontSize: 22,
  },
  cardContent: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  cardBody: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 6,
  },
  cardTime: {
    fontSize: 12,
    fontWeight: '500',
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 6,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
