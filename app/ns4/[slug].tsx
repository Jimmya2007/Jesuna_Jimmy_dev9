import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme } from '../_layout';

const TITLE_MAP: Record<string, { title: string; icon: string; color: string }> = {
  'mathematiques-ns4': { title: 'Mathématiques NS4', icon: '📐', color: '#3B82F6' },
  'philosophie': { title: 'Philosophie', icon: '💭', color: '#7C3AED' },
  'kreyol-ayisyen': { title: 'Kreyòl Ayisyen', icon: '🇭🇹', color: '#DC2626' },
  'francais': { title: 'Français', icon: '🇫🇷', color: '#059669' },
  'anglais': { title: 'Anglais', icon: '🇺🇸', color: '#0891B2' },
  'espagnol': { title: 'Espagnol', icon: '🇪🇸', color: '#F59E0B' },
  'physique': { title: 'Physique', icon: '⚛️', color: '#8B5CF6' },
  'chimie': { title: 'Chimie', icon: '🧪', color: '#10B981' },
  'biologie': { title: 'Biologie', icon: '🧬', color: '#059669' },
  'histoire': { title: 'Histoire', icon: '🏛️', color: '#D97706' },
  'economie': { title: 'Économie', icon: '💼', color: '#F59E0B' },
  'informatique': { title: 'Informatique', icon: '💻', color: '#6366F1' },
  'arts-plastiques': { title: 'Arts Plastiques', icon: '🎨', color: '#EC4899' },
  'geographie': { title: 'Géographie', icon: '🌍', color: '#DC2626' },
};

export default function NS4CoursePage() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { colors } = useAppTheme();
  const meta = TITLE_MAP[String(slug)] || { title: String(slug), icon: '📘', color: '#3B82F6' };

  const chapters = [
    { id: 1, title: 'Introduction', subtitle: 'Objectifs et notions clés', icon: '📘' },
    { id: 2, title: 'Chapitre 1', subtitle: 'Fondamentaux', icon: '📗' },
    { id: 3, title: 'Chapitre 2', subtitle: 'Applications', icon: '📙' },
    { id: 4, title: 'Chapitre 3', subtitle: 'Exercices pratiques', icon: '📒' },
  ];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { backgroundColor: colors.card }] }>
          <View style={styles.headerTop}>
            <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.surface }]} onPress={() => router.back()}>
              <Text style={[styles.backIcon, { color: colors.text } ]}>←</Text>
            </TouchableOpacity>
            <View style={styles.headerCenter}>
              <Text style={[styles.headerTitle, { color: colors.text }]}>{meta.title}</Text>
              <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>Nouveau Secondaire 4</Text>
            </View>
            <View style={styles.headerRight}>
              <Text style={[styles.gradeText, { color: colors.primary }]}>NS4</Text>
            </View>
          </View>

          <View style={styles.quickRow}>
            <TouchableOpacity style={[styles.quickItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.quickIcon, { backgroundColor: meta.color }]}>
                <Text style={styles.quickEmoji}>{meta.icon}</Text>
              </View>
              <View style={styles.quickInfo}>
                <Text style={[styles.quickTitle, { color: colors.text }]}>Aperçu du cours</Text>
                <Text style={[styles.quickSubtitle, { color: colors.textSecondary }]}>Chapitres, quiz, ressources</Text>
              </View>
              <Text style={[styles.arrow, { color: colors.textTertiary }]}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.quickItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.quickIcon, { backgroundColor: '#F59E0B' }]}>
                <Text style={styles.quickEmoji}>📋</Text>
              </View>
              <View style={styles.quickInfo}>
                <Text style={[styles.quickTitle, { color: colors.text }]}>Examens passés</Text>
                <Text style={[styles.quickSubtitle, { color: colors.textSecondary }]}>Révisez efficacement</Text>
              </View>
              <Text style={[styles.arrow, { color: colors.textTertiary }]}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Chapitres</Text>
          {chapters.map((c) => (
            <TouchableOpacity key={c.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.cardIcon, { backgroundColor: meta.color }]}>
                <Text style={styles.cardEmoji}>{c.icon}</Text>
              </View>
              <View style={styles.cardInfo}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>{c.title}</Text>
                <Text style={[styles.cardSub, { color: colors.textSecondary }]}>{c.subtitle}</Text>
              </View>
              <Text style={[styles.arrow, { color: colors.textTertiary }]}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Ressources</Text>
          <View style={[styles.resourceCard, { backgroundColor: colors.card, borderColor: colors.border }]}> 
            <Text style={[styles.resourceText, { color: colors.text }]}>Ressources à venir…</Text>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 5,
  },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  backButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  backIcon: { fontSize: 18 },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  headerSubtitle: { fontSize: 12, marginTop: 2 },
  headerRight: { width: 40, alignItems: 'center' },
  gradeText: { fontSize: 16, fontWeight: '700' },
  quickRow: { gap: 12 },
  quickItem: {
    flexDirection: 'row', alignItems: 'center', borderRadius: 18,
    padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06,
    shadowRadius: 6, elevation: 3, borderWidth: 1,
  },
  quickIcon: { width: 52, height: 52, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  quickEmoji: { fontSize: 26, color: '#FFFFFF' },
  quickInfo: { flex: 1 },
  quickTitle: { fontSize: 16, fontWeight: '700' },
  quickSubtitle: { fontSize: 12, marginTop: 2 },
  arrow: { fontSize: 22, fontWeight: '600' },

  section: { padding: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  card: {
    flexDirection: 'row', alignItems: 'center', borderRadius: 16, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, borderWidth: 1,
  },
  cardIcon: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  cardEmoji: { fontSize: 22, color: '#FFFFFF' },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  cardSub: { fontSize: 12 },

  resourceCard: { borderRadius: 16, padding: 16, borderWidth: 1 },
  resourceText: {},
});
