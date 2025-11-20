import { router } from 'expo-router';
import React, { useState, useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme } from './_layout';

const ExamensNS4 = () => {
  const { colors, isDarkMode } = useAppTheme();
  
  const [selectedSubject, setSelectedSubject] = useState('Mathématiques');
  const [searchQuery, setSearchQuery] = useState('');

  // Sample exam data for NS4
  const sampleExams = [
    {
      id: '1',
      year: '2023',
      title: 'Examen officiel - Mathématiques',
      subject: 'Mathématiques',
      hasCorrection: true,
    },
    {
      id: '2',
      year: '2022',
      title: 'Examen officiel - Mathématiques',
      subject: 'Mathématiques',
      hasCorrection: true,
    },
    {
      id: '3',
      year: '2021',
      title: 'Examen officiel - Mathématiques',
      subject: 'Mathématiques',
      hasCorrection: true,
    },
    {
      id: '4',
      year: '2020',
      title: 'Examen officiel - Mathématiques',
      subject: 'Mathématiques',
      hasCorrection: true,
    },
    {
      id: '5',
      year: '2023',
      title: 'Examen officiel - Français',
      subject: 'Français',
      hasCorrection: true,
    },
    {
      id: '6',
      year: '2022',
      title: 'Examen officiel - Français',
      subject: 'Français',
      hasCorrection: true,
    },
    {
      id: '7',
      year: '2023',
      title: 'Examen officiel - Sciences',
      subject: 'Sciences',
      hasCorrection: false,
    },
    {
      id: '8',
      year: '2022',
      title: 'Examen officiel - Sciences',
      subject: 'Sciences',
      hasCorrection: true,
    }
  ];

  const filteredExams = useMemo(() => {
    return sampleExams
      .filter(exam => {
        const matchesSubject = exam.subject === selectedSubject;
        const matchesSearch = searchQuery === '' || 
          exam.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
          exam.year.includes(searchQuery);
        return matchesSubject && matchesSearch;
      })
      .sort((a, b) => parseInt(b.year) - parseInt(a.year));
  }, [sampleExams, selectedSubject, searchQuery]);

  const subjects = ['Mathématiques', 'Français', 'Sciences'];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={[styles.backButtonText, { color: colors.text }]}>←</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Examens passés - NS4</Text>
        <TouchableOpacity style={styles.menuButton}>
          <Text style={[styles.menuButtonText, { color: colors.text }]}>☰</Text>
        </TouchableOpacity>
      </View>


      {/* Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: colors.card }]}>
        <Text style={[styles.searchIcon, { color: colors.textSecondary }]}>🔍</Text>
        <TextInput 
          style={[styles.searchInput, { color: colors.text }]} 
          placeholder="Rechercher un examen par année ou matière..." 
          placeholderTextColor={colors.textSecondary} 
          value={searchQuery} 
          onChangeText={setSearchQuery} 
        />
      </View>

      {/* Subject Tabs */}
      <View style={{ flexDirection: 'row', marginHorizontal: 20, marginBottom: 16 }}>
        {subjects.map((subject) => (
          <TouchableOpacity 
            key={subject} 
            style={[
              styles.tab, 
              { 
                backgroundColor: selectedSubject === subject ? colors.primary : colors.card,
              }
            ]} 
            onPress={() => setSelectedSubject(subject)}
          >
            <Text style={[
              styles.tabText, 
              { color: selectedSubject === subject ? '#ffffff' : colors.text }
            ]}>
              {subject}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Info Text */}
      <View style={styles.infoContainer}>
        <Text style={[styles.infoText, { color: colors.textSecondary }]}>
          Mode hors ligne activé — certains examens NS4 sont disponibles localement.
        </Text>
      </View>

      {/* Exam List */}
      <ScrollView style={styles.examsList} showsVerticalScrollIndicator={false}>
        {filteredExams.map((exam) => (
          <View key={exam.id} style={[styles.examCard, { backgroundColor: colors.card }]}>
            <View style={styles.examHeader}>
              <Text style={[styles.examYear, { color: colors.primary }]}>{exam.year}</Text>
              {exam.hasCorrection && (
                <View style={styles.correctionBadge}>
                  <Text style={styles.correctionIcon}>✓</Text>
                </View>
              )}
            </View>
            <Text style={[styles.examTitle, { color: colors.text }]}>{exam.title}</Text>
            <View style={styles.examActions}>
              <TouchableOpacity 
                style={[styles.actionButton, { backgroundColor: colors.background, borderColor: colors.border }]}
              >
                <Text style={[styles.actionIcon, { color: colors.primary }]}>👁️</Text>
                <Text style={[styles.actionText, { color: colors.text }]}>Voir PDF</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.actionButton, { backgroundColor: colors.background, borderColor: colors.border }]}
              >
                <Text style={[styles.actionIcon, { color: colors.primary }]}>⬇️</Text>
                <Text style={[styles.actionText, { color: colors.text }]}>Télécharger</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default ExamensNS4;

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  },
  backButtonText: {
    fontSize: 24,
    fontWeight: '300',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  menuButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuButtonText: {
    fontSize: 20,
    fontWeight: '300',
  },
  subtitleContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '400',
    textAlign: 'center',
    lineHeight: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '400',
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  infoContainer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  infoText: {
    fontSize: 13,
    fontWeight: '400',
    textAlign: 'center',
  },
  examsList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  examCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  examHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  examYear: {
    fontSize: 16,
    fontWeight: '700',
  },
  correctionBadge: {
    backgroundColor: '#10b981',
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  correctionIcon: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '700',
  },
  examTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
    lineHeight: 22,
  },
  examActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  actionIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
