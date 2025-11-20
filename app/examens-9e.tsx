import { StyleSheet, Text, View, TouchableOpacity, TextInput, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import React, { useState } from 'react'
import { Link } from 'expo-router'
import { useAppTheme } from './_layout'
import BackButton from '../components/BackButton'

const Examens9ePage = () => {
  const [searchText, setSearchText] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('Mathématiques')
  const { colors } = useAppTheme()

  const subjects = ['Mathématiques', 'Français', 'Sciences Sociales', 'Sciences Naturelles','Anglais','Espagnol','Kreyol', 'Physique']

  const exams = [
    {
      year: '2023',
      title: 'Examen officiel – Mathématiques',
      available: true,
      downloaded: false
    },
    {
      year: '2022',
      title: 'Examen officiel – Mathématiques',
      available: true,
      downloaded: false
    },
    {
      year: '2021',
      title: 'Examen officiel – Mathématiques',
      available: true,
      downloaded: true
    },
    {
      year: '2020',
      title: 'Examen officiel – Mathématiques',
      available: true,
      downloaded: false
    },
    {
      year: '2019',
      title: 'Examen officiel – Mathématiques',
      available: false,
      downloaded: false
    }
  ]

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.card }]}>
          <BackButton />
          <View style={styles.headerCenter}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Examens passés</Text>
          </View>
          <TouchableOpacity style={styles.filterButton}>
            <Text style={[styles.filterIcon, { color: colors.text }]}>☰</Text>
          </TouchableOpacity>
        </View>


        {/* Search Bar */}
        <View style={[styles.searchContainer, { backgroundColor: colors.card }]}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Rechercher un examen par année ou matière.."
            value={searchText}
            onChangeText={setSearchText}
            placeholderTextColor={colors.textSecondary}
          />
        </View>

        {/* Subject Tabs */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.subjectTabsContainer}
          contentContainerStyle={styles.subjectTabs}
        >
          {subjects.map((subject) => (
            <TouchableOpacity
              key={subject}
              style={[
                styles.subjectTab,
                { backgroundColor: colors.card },
                selectedSubject === subject && [styles.activeSubjectTab, { backgroundColor: colors.primary }]
              ]}
              onPress={() => setSelectedSubject(subject)}
            >
              <Text style={[
                styles.subjectTabText,
                { color: colors.text },
                selectedSubject === subject && [styles.activeSubjectTabText, { color: '#ffffff' }]
              ]}>
                {subject}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Offline Mode Notice */}
        <View style={[styles.offlineNotice, { backgroundColor: colors.card }]}>
          <Text style={[styles.offlineText, { color: colors.textSecondary }]}>
            Mode hors-ligne activé — certains examens sont disponibles localement.
          </Text>
        </View>

        {/* Exams List */}
        <View style={styles.examsList}>
          {exams.map((exam, index) => (
            <View key={`exam-${exam.year}-${index}`} style={[styles.examItem, { backgroundColor: colors.card }]}>
              <View style={styles.examHeader}>
                <View style={styles.examInfo}>
                  <Text style={[styles.examYear, { color: colors.primary }]}>{exam.year}</Text>
                  <Text style={[styles.examTitle, { color: colors.text }]}>{exam.title}</Text>
                </View>
                {exam.downloaded && (
                  <View style={styles.downloadedIcon}>
                    <Text style={styles.checkmark}>✓</Text>
                  </View>
                )}
              </View>
              
              <View style={styles.examActions}>
                <TouchableOpacity 
                  style={[
                    styles.actionButton, 
                    styles.viewButton,
                    { backgroundColor: exam.available ? colors.primary : colors.border }
                  ]}
                  disabled={!exam.available}
                >
                  <Text style={styles.viewButtonIcon}>📄</Text>
                  <Text style={[
                    styles.actionButtonText,
                    { color: exam.available ? '#ffffff' : colors.textSecondary }
                  ]}>
                    Voir PDF
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[
                    styles.actionButton, 
                    styles.downloadButton,
                    { backgroundColor: exam.available ? colors.card : colors.border, borderColor: colors.border }
                  ]}
                  disabled={!exam.available}
                >
                  <Text style={styles.downloadButtonIcon}>⬇</Text>
                  <Text style={[
                    styles.actionButtonText,
                    { color: exam.available ? colors.text : colors.textSecondary }
                  ]}>
                    Télécharger
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Bottom spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  )
}

export default Examens9ePage

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingTop: 40,
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 24,
    color: '#333333',
    fontWeight: 'bold',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
  },
  filterButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterIcon: {
    fontSize: 18,
    color: '#333333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginHorizontal: 20,
    marginTop: 20,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 10,
    color: '#999',
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  subjectTabsContainer: {
    marginTop: 20,
  },
  subjectTabs: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingRight: 40,
  },
  subjectTab: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
  },
  activeSubjectTab: {
    backgroundColor: '#3B82F6',
  },
  subjectTabText: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  activeSubjectTabText: {
    color: '#FFFFFF',
  },
  offlineNotice: {
    backgroundColor: '#FEF3C7',
    marginHorizontal: 20,
    marginTop: 20,
    padding: 12,
    borderRadius: 8,
  },
  offlineText: {
    fontSize: 12,
    color: '#92400E',
    textAlign: 'center',
  },
  examsList: {
    padding: 20,
  },
  examItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  examHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  examInfo: {
    flex: 1,
  },
  examYear: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 4,
  },
  examTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  downloadedIcon: {
    backgroundColor: '#10B981',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: 'bold',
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
    borderRadius: 8,
  },
  viewButton: {
    backgroundColor: '#EBF4FF',
  },
  downloadButton: {
    backgroundColor: '#F3F4F6',
  },
  viewButtonIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  downloadButtonIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333333',
  },
  disabledText: {
    color: '#9CA3AF',
  },
  bottomSpacing: {
    height: 100,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  navItem: {
    alignItems: 'center',
    flex: 1,
  },
  activeNavItem: {
    // Active state styling
  },
  navIcon: {
    fontSize: 20,
    marginBottom: 3,
  },
  navLabel: {
    fontSize: 10,
    color: '#666666',
    fontWeight: '500',
  },
  activeNavLabel: {
    color: '#4A90E2',
    fontWeight: 'bold',
  },
})
