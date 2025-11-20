import { router, useLocalSearchParams } from 'expo-router'
import React, { useState } from 'react'
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import BackButton from '../components/BackButton'
import { useAppTheme } from './_layout'
import { useUser } from '../components/UserProvider'

const ProgrammeOverviewPage = () => {
  const { colors, isDarkMode } = useAppTheme()
  const { user } = useUser()
  const [searchText, setSearchText] = useState('')

  // Determine which subjects to show based on selected class
  const className = user?.selectedClass || '9af'
  const isNS4 = className === 'ns4'

  // Block access if no class selected
  if (!user?.selectedClass) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📚</Text>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>Aucune classe sélectionnée</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Veuillez choisir une classe sur la page d'accueil pour accéder aux programmes.
          </Text>
          <TouchableOpacity 
            style={[styles.emptyButton, { backgroundColor: colors.primary }]} 
            onPress={() => router.push('/')}
          >
            <Text style={styles.emptyButtonText}>Aller à l'accueil</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  const subjects = isNS4 ? ns4Subjects : nineAFSubjects

  // Filter subjects based on search
  const filteredSubjects = searchText.trim() === '' 
    ? subjects 
    : subjects.filter(subject => 
        subject.name.toLowerCase().includes(searchText.toLowerCase()) ||
        subject.description.toLowerCase().includes(searchText.toLowerCase())
      )

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header with Gradient */}
        <LinearGradient
          colors={isDarkMode 
            ? ['#6366f1', '#4f46e5', '#4338ca'] 
            : ['#a5b4fc', '#818cf8', '#6366f1']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <BackButton />
          <View style={styles.headerContent}>
            <Text style={styles.headerIcon}>📋</Text>
            <Text style={styles.headerTitle}>Programmes Scolaires</Text>
            <Text style={styles.headerSubtitle}>
              {isNS4 ? 'Nouveau Secondaire 4' : '9ème Année Fondamentale'}
            </Text>
          </View>
        </LinearGradient>

        {/* Info Card */}
        <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.infoTitle, { color: colors.text }]}>
            Explorez les programmes
          </Text>
          <Text style={[styles.infoDescription, { color: colors.textSecondary }]}>
            Consultez les objectifs d'apprentissage, les sujets abordés et les compétences à acquérir pour chaque matière.
          </Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={[styles.searchContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Rechercher une matière..."
              value={searchText}
              onChangeText={setSearchText}
              placeholderTextColor={colors.textSecondary}
            />
            {searchText.length > 0 && (
              <TouchableOpacity onPress={() => setSearchText('')}>
                <Text style={[styles.clearIcon, { color: colors.textTertiary }]}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Subjects Grid */}
        <View style={styles.subjectsContainer}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {filteredSubjects.length} matière{filteredSubjects.length > 1 ? 's' : ''} disponible{filteredSubjects.length > 1 ? 's' : ''}
          </Text>
          
          {filteredSubjects.length > 0 ? (
            <View style={styles.subjectsGrid}>
              {filteredSubjects.map((subject) => (
                <TouchableOpacity
                  key={subject.id}
                  style={[
                    styles.subjectCard,
                    { 
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    }
                  ]}
                  onPress={() => router.push(`/programme?subject=${subject.slug}&class=${className}` as any)}
                  activeOpacity={0.7}
                >
                  {/* Subject Header */}
                  <View style={styles.subjectHeader}>
                    <View style={[styles.subjectIconContainer, { backgroundColor: subject.color }]}>
                      <Text style={styles.subjectIcon}>{subject.icon}</Text>
                    </View>
                    <View style={styles.subjectInfo}>
                      <Text style={[styles.subjectName, { color: colors.text }]}>
                        {subject.name}
                      </Text>
                      <Text style={[styles.subjectDescription, { color: colors.textSecondary }]}>
                        {subject.description}
                      </Text>
                    </View>
                  </View>

                  {/* Subject Footer */}
                  <View style={styles.subjectFooter}>
                    <View style={[styles.badge, { backgroundColor: subject.color + '20' }]}>
                      <Text style={[styles.badgeText, { color: subject.color }]}>
                        {subject.chapters} chapitres
                      </Text>
                    </View>
                    <View style={[styles.arrowContainer, { backgroundColor: subject.color + '15' }]}>
                      <Text style={[styles.arrow, { color: subject.color }]}>→</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View style={styles.noResults}>
              <Text style={styles.noResultsIcon}>🔍</Text>
              <Text style={[styles.noResultsText, { color: colors.text }]}>
                Aucune matière trouvée
              </Text>
              <Text style={[styles.noResultsSubtext, { color: colors.textSecondary }]}>
                Essayez un autre terme de recherche
              </Text>
            </View>
          )}
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  )
}

// 9AF Subjects Data
const nineAFSubjects = [
  {
    id: 1,
    name: 'Mathématiques',
    slug: 'mathematiques',
    description: 'Algèbre, géométrie et arithmétique',
    chapters: 8,
    icon: '📐',
    color: '#3B82F6',
  },
  {
    id: 2,
    name: 'Physique',
    slug: 'physique',
    description: 'Mécanique et électricité',
    chapters: 6,
    icon: '⚛️',
    color: '#8B5CF6',
  },
  {
    id: 3,
    name: 'Kreyòl',
    slug: 'kreyol',
    description: 'Langue et littérature créole',
    chapters: 5,
    icon: '🇭🇹',
    color: '#10B981',
  },
  {
    id: 4,
    name: 'Sciences Naturelles',
    slug: 'sciences-naturelles',
    description: 'Biologie et environnement',
    chapters: 7,
    icon: '🌿',
    color: '#059669',
  },
  {
    id: 5,
    name: 'Français',
    slug: 'francais',
    description: 'Grammaire et littérature',
    chapters: 9,
    icon: '📖',
    color: '#DC2626',
  },
  {
    id: 6,
    name: 'Sciences Sociales',
    slug: 'sciences-sociales',
    description: 'Histoire et géographie',
    chapters: 6,
    icon: '🌍',
    color: '#D97706',
  },
  {
    id: 7,
    name: 'Espagnol',
    slug: 'espagnol',
    description: 'Langue et culture hispanophone',
    chapters: 4,
    icon: '🇪🇸',
    color: '#7C3AED',
  },
  {
    id: 8,
    name: 'Anglais',
    slug: 'anglais',
    description: 'Grammaire et conversation',
    chapters: 5,
    icon: '🇺🇸',
    color: '#0891B2',
  }
]

// NS4 Subjects Data
const ns4Subjects = [
  {
    id: 1,
    name: 'Mathématiques',
    slug: 'mathematiques',
    description: 'Algèbre avancée et calcul',
    chapters: 12,
    icon: '📐',
    color: '#3B82F6',
  },
  {
    id: 2,
    name: 'Philosophie',
    slug: 'philosophie',
    description: 'Pensée critique et éthique',
    chapters: 8,
    icon: '💭',
    color: '#7C3AED',
  },
  {
    id: 3,
    name: 'Physique',
    slug: 'physique',
    description: 'Mécanique et optique',
    chapters: 10,
    icon: '⚛️',
    color: '#8B5CF6',
  },
  {
    id: 4,
    name: 'Chimie',
    slug: 'chimie',
    description: 'Chimie organique et inorganique',
    chapters: 8,
    icon: '🧪',
    color: '#10B981',
  },
  {
    id: 5,
    name: 'Biologie',
    slug: 'biologie',
    description: 'Biologie cellulaire et génétique',
    chapters: 9,
    icon: '🧬',
    color: '#059669',
  },
  {
    id: 6,
    name: 'Géographie',
    slug: 'geographie',
    description: 'Géographie physique et humaine',
    chapters: 11,
    icon: '🌍',
    color: '#DC2626',
  },
  {
    id: 7,
    name: 'Histoire',
    slug: 'histoire',
    description: 'Histoire contemporaine',
    chapters: 8,
    icon: '🏛️',
    color: '#D97706',
  },
  {
    id: 8,
    name: 'Anglais',
    slug: 'anglais',
    description: 'Littérature anglaise avancée',
    chapters: 7,
    icon: '🇬🇧',
    color: '#0891B2',
  },
  {
    id: 9,
    name: 'Économie',
    slug: 'economie',
    description: 'Micro et macroéconomie',
    chapters: 5,
    icon: '💼',
    color: '#F59E0B',
  }
]

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  headerGradient: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 32,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    marginBottom: 20,
  },
  headerContent: {
    alignItems: 'center',
    marginTop: 12,
  },
  headerIcon: {
    fontSize: 56,
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#ffffff',
    marginBottom: 6,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
  },
  infoCard: {
    marginHorizontal: 24,
    borderRadius: 18,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: 0.2,
  },
  infoDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  searchSection: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1.5,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 10,
    opacity: 0.5,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  clearIcon: {
    fontSize: 18,
    fontWeight: '600',
    paddingHorizontal: 8,
  },
  subjectsContainer: {
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
    letterSpacing: 0.2,
  },
  subjectsGrid: {
    gap: 16,
  },
  subjectCard: {
    borderRadius: 18,
    padding: 18,
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  subjectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
  },
  subjectIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  subjectIcon: {
    fontSize: 24,
  },
  subjectInfo: {
    flex: 1,
  },
  subjectName: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  subjectDescription: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  subjectFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  arrowContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrow: {
    fontSize: 16,
    fontWeight: '700',
  },
  noResults: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  noResultsIcon: {
    fontSize: 56,
    marginBottom: 16,
  },
  noResultsText: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  noResultsSubtext: {
    fontSize: 15,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  emptyButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  bottomSpacing: {
    height: 40,
  },
})

export default ProgrammeOverviewPage
