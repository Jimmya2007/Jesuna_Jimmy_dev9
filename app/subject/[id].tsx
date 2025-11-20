import { router, useLocalSearchParams } from 'expo-router'
import React from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import BackButton from '../../components/BackButton'
import { useAppTheme } from '../_layout'

const SubjectDetailPage = () => {
  const { colors } = useAppTheme()
  const params = useLocalSearchParams()
  const subjectName = params.subject as string
  const className = params.class as string

  // Get subject data based on params
  const subjectData = getSubjectData(subjectName, className)

  if (!subjectData) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>❌</Text>
          <Text style={[styles.errorText, { color: colors.text }]}>Matière non trouvée</Text>
          <TouchableOpacity 
            style={[styles.backButton, { backgroundColor: colors.primary }]}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Retour</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Simple Header */}
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <BackButton />
          <View style={styles.headerCenter}>
            <Text style={styles.headerIcon}>{subjectData.icon}</Text>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              {subjectData.name}
            </Text>
          </View>
          <View style={styles.placeholder} />
        </View>
        
        {/* Stats Overview */}
        <View style={styles.statsContainer}>
          <View style={[styles.statBadge, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statNumber, { color: subjectData.color }]}>
              {subjectData.chapters.length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Chapitres
            </Text>
          </View>
          <View style={[styles.statBadge, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statNumber, { color: subjectData.color }]}>
              {subjectData.totalHours}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Heures
            </Text>
          </View>
          <View style={[styles.statBadge, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statNumber, { color: subjectData.color }]}>
              {subjectData.quizzes.length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Quiz
            </Text>
          </View>
        </View>

        {/* Programme Button */}
        <View style={styles.programmeButtonContainer}>
          <TouchableOpacity
            style={[styles.programmeButton, { backgroundColor: subjectData.color }]}
            onPress={() => router.push(`/programme?subject=${subjectName}&class=${className}` as any)}
            activeOpacity={0.8}
          >
            <Text style={styles.programmeButtonIcon}>📋</Text>
            <View style={styles.programmeButtonTextContainer}>
              <Text style={styles.programmeButtonTitle}>Voir le Programme Complet</Text>
              <Text style={styles.programmeButtonSubtitle}>
                Objectifs, sujets et compétences à acquérir
              </Text>
            </View>
            <Text style={styles.programmeButtonArrow}>→</Text>
          </TouchableOpacity>
        </View>

        {/* Chapters Section */}
        <View style={styles.sectionsContainer}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <Text style={[styles.sectionIcon, { color: subjectData.color }]}>📚</Text>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Chapitres du Cours
                </Text>
              </View>
              <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                {subjectData.chapters.length} chapitres • {subjectData.totalHours} heures
              </Text>
            </View>
            
            <View style={styles.chaptersList}>
              {subjectData.chapters.map((chapter: any, index: number) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.chapterCard, { 
                    backgroundColor: colors.card,
                    borderLeftColor: subjectData.color,
                  }]}
                  activeOpacity={0.8}
                  onPress={() => {
                    // Navigate to chapter detail page with chapter ID
                    if (chapter.id) {
                      router.push(`/chapter/${chapter.id}` as any)
                    }
                  }}
                >
                  <View style={styles.chapterHeader}>
                    <View style={styles.chapterNumberContainer}>
                      <View style={[styles.chapterNumber, { backgroundColor: subjectData.color + '20' }]}>
                        <Text style={[styles.chapterNumberText, { color: subjectData.color }]}>
                          {index + 1}
                        </Text>
                      </View>
                      <View style={styles.chapterInfo}>
                        <Text style={[styles.chapterTitle, { color: colors.text }]}>
                          {chapter.title}
                        </Text>
                        <Text style={[styles.chapterDescription, { color: colors.textSecondary }]}>
                          {chapter.description}
                        </Text>
                      </View>
                    </View>
                    <View style={[styles.chapterArrow, { backgroundColor: subjectData.color + '15' }]}>
                      <Text style={[styles.arrowText, { color: subjectData.color }]}>→</Text>
                    </View>
                  </View>
                  
                  <View style={styles.chapterMeta}>
                    <View style={[styles.metaItem, { backgroundColor: colors.surface }]}>
                      <Text style={[styles.metaIcon, { color: subjectData.color }]}>📖</Text>
                      <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                        {chapter.lessons} leçons
                      </Text>
                    </View>
                    <View style={[styles.metaItem, { backgroundColor: colors.surface }]}>
                      <Text style={[styles.metaIcon, { color: subjectData.color }]}>⏱️</Text>
                      <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                        {chapter.duration}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Quiz Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <Text style={[styles.sectionIcon, { color: subjectData.color }]}>🎯</Text>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Quiz & Évaluations
                </Text>
              </View>
              <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                Testez vos connaissances
              </Text>
            </View>
            
            <View style={styles.quizzesGrid}>
              {subjectData.quizzes.map((quiz: any, index: number) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.quizCard, { 
                    backgroundColor: colors.card,
                    borderColor: subjectData.color + '30',
                  }]}
                  activeOpacity={0.8}
                >
                  <View style={styles.quizHeader}>
                    <View style={[styles.quizIconContainer, { backgroundColor: subjectData.color + '15' }]}>
                      <Text style={[styles.quizIcon, { color: subjectData.color }]}>
                        {quiz.icon}
                      </Text>
                    </View>
                    <View style={styles.quizInfo}>
                      <Text style={[styles.quizTitle, { color: colors.text }]}>
                        {quiz.title}
                      </Text>
                      <Text style={[styles.quizDescription, { color: colors.textSecondary }]}>
                        {quiz.description}
                      </Text>
                    </View>
                  </View>
                  
                  <View style={styles.quizFooter}>
                    <View style={styles.quizMeta}>
                      <View style={[styles.quizBadge, { backgroundColor: colors.surface }]}>
                        <Text style={[styles.quizBadgeText, { color: colors.textSecondary }]}>
                          ❓ {quiz.questions}
                        </Text>
                      </View>
                      <View style={[styles.quizBadge, { backgroundColor: colors.surface }]}>
                        <Text style={[styles.quizBadgeText, { color: colors.textSecondary }]}>
                          ⏱️ {quiz.duration}
                        </Text>
                      </View>
                    </View>
                    
                    <View style={styles.quizRight}>
                      {quiz.difficulty && (
                        <View style={[
                          styles.difficultyBadge, 
                          { backgroundColor: getDifficultyColor(quiz.difficulty) + '20' }
                        ]}>
                          <Text style={[
                            styles.difficultyText, 
                            { color: getDifficultyColor(quiz.difficulty) }
                          ]}>
                            {quiz.difficulty}
                          </Text>
                        </View>
                      )}
                      <View style={[styles.quizArrow, { backgroundColor: subjectData.color + '20' }]}>
                        <Text style={[styles.arrowText, { color: subjectData.color }]}>▶</Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  )
}

// Helper function for difficulty colors
function getDifficultyColor(difficulty: string): string {
  switch (difficulty.toLowerCase()) {
    case 'facile':
      return '#10B981'
    case 'moyen':
      return '#F59E0B'
    case 'difficile':
      return '#EF4444'
    default:
      return '#6B7280'
  }
}

// Helper function to get subject data (keep your existing data)
function getSubjectData(subject: string, className: string) {
  // Your existing getSubjectData function remains the same
  const subjectsData: any = {
    'mathematiques': {
      name: 'Mathématiques',
      icon: '📐',
      color: '#3B82F6',
      totalHours: className === 'ns4' ? '120' : '80',
      chapters: className === 'ns4' ? [
        { id: 'math-ns4-fonctions', title: 'Fonctions et limites', description: 'Étude des fonctions continues et limites', lessons: 8, duration: '12h' },
        { id: 'math-ns4-derivees', title: 'Dérivées', description: 'Calcul différentiel et applications', lessons: 10, duration: '15h' },
        { id: 'math-ns4-integrales', title: 'Intégrales', description: 'Calcul intégral et primitives', lessons: 9, duration: '14h' },
        { id: 'math-ns4-suites', title: 'Suites numériques', description: 'Convergence et divergence', lessons: 7, duration: '10h' },
        { id: 'math-ns4-probabilites', title: 'Probabilités', description: 'Lois de probabilité et statistiques', lessons: 8, duration: '12h' },
        { id: 'math-ns4-geometrie', title: 'Géométrie analytique', description: 'Vecteurs et géométrie dans l\'espace', lessons: 9, duration: '13h' },
      ] : [
        { title: 'Algèbre', description: 'Équations et inéquations', lessons: 6, duration: '10h' },
        { title: 'Géométrie', description: 'Figures planes et solides', lessons: 7, duration: '12h' },
        { title: 'Arithmétique', description: 'Nombres et opérations', lessons: 5, duration: '8h' },
        { title: 'Fonctions linéaires', description: 'Fonctions affines et proportionnalité', lessons: 6, duration: '10h' },
      ],
      quizzes: className === 'ns4' ? [
        { title: 'Quiz: Fonctions', description: 'Testez vos connaissances sur les fonctions', icon: '📝', questions: 15, duration: '20 min', difficulty: 'Moyen' },
        { title: 'Quiz: Dérivées', description: 'Évaluation sur le calcul différentiel', icon: '✏️', questions: 20, duration: '30 min', difficulty: 'Difficile' },
        { title: 'Quiz: Intégrales', description: 'Exercices sur les primitives', icon: '📊', questions: 18, duration: '25 min', difficulty: 'Difficile' },
        { title: 'Examen Blanc', description: 'Simulation d\'examen complet', icon: '🎯', questions: 40, duration: '2h', difficulty: 'Difficile' },
      ] : [
        { title: 'Quiz: Algèbre', description: 'Questions sur les équations', icon: '📝', questions: 10, duration: '15 min', difficulty: 'Facile' },
        { title: 'Quiz: Géométrie', description: 'Figures et calculs', icon: '📐', questions: 12, duration: '18 min', difficulty: 'Moyen' },
        { title: 'Quiz: Arithmétique', description: 'Opérations et nombres', icon: '🔢', questions: 10, duration: '15 min', difficulty: 'Facile' },
        { title: 'Examen Final', description: 'Évaluation complète', icon: '🎯', questions: 30, duration: '1h30', difficulty: 'Moyen' },
      ]
    },
    // ... keep all your existing subject data objects exactly as they are
    'physique': {
      name: 'Physique',
      icon: '⚛️',
      color: '#8B5CF6',
      totalHours: className === 'ns4' ? '100' : '60',
      chapters: className === 'ns4' ? [
        { id: 'physique-ns4-mecanique', title: 'Mécanique', description: 'Cinématique et dynamique', lessons: 10, duration: '15h' },
        { id: 'physique-ns4-optique', title: 'Optique', description: 'Lumière et lentilles', lessons: 8, duration: '12h' },
        { id: 'physique-ns4-electricite', title: 'Électricité', description: 'Circuits et courants', lessons: 9, duration: '14h' },
        { id: 'physique-ns4-ondes', title: 'Ondes', description: 'Ondes mécaniques et sonores', lessons: 7, duration: '11h' },
      ] : [
        { title: 'Mécanique de base', description: 'Forces et mouvements', lessons: 6, duration: '10h' },
        { title: 'Électricité simple', description: 'Circuits électriques de base', lessons: 5, duration: '8h' },
        { title: 'Énergie', description: 'Formes et transformations d\'énergie', lessons: 5, duration: '8h' },
      ],
      quizzes: [
        { title: 'Quiz: Mécanique', description: 'Forces et mouvements', icon: '⚡', questions: 12, duration: '18 min', difficulty: 'Moyen' },
        { title: 'Quiz: Électricité', description: 'Circuits et courants', icon: '🔌', questions: 10, duration: '15 min', difficulty: 'Facile' },
        { title: 'Examen Pratique', description: 'Expériences et calculs', icon: '🎯', questions: 25, duration: '1h', difficulty: 'Moyen' },
      ]
    },
    'kreyol': {
      name: 'Kreyòl',
      icon: '🇭🇹',
      color: '#10B981',
      totalHours: '60',
      chapters: [
        { title: 'Grammaire créole', description: 'Structure et règles grammaticales', lessons: 6, duration: '10h' },
        { title: 'Géographie d\'Haïti', description: 'Territoire et régions d\'Haïti', lessons: 7, duration: '12h' },
        { title: 'Expression écrite', description: 'Rédaction et composition', lessons: 5, duration: '8h' },
        { title: 'Expression orale', description: 'Communication et débat', lessons: 4, duration: '7h' },
        { title: 'Culture haïtienne', description: 'Histoire et traditions', lessons: 5, duration: '8h' },
      ],
      quizzes: [
        { title: 'Quiz: Grammaire', description: 'Règles et structures', icon: '📝', questions: 15, duration: '20 min', difficulty: 'Moyen' },
        { title: 'Quiz: Géographie', description: 'Territoire d\'Haïti', icon: '🌍', questions: 12, duration: '18 min', difficulty: 'Facile' },
        { title: 'Examen Final', description: 'Évaluation complète', icon: '🎯', questions: 30, duration: '1h30', difficulty: 'Moyen' },
      ]
    },
    'sciences-naturelles': {
      name: 'Sciences Naturelles',
      icon: '🌿',
      color: '#059669',
      totalHours: '70',
      chapters: [
        { title: 'Biologie cellulaire', description: 'Structure et fonction des cellules', lessons: 8, duration: '12h' },
        { title: 'Écologie', description: 'Écosystèmes et environnement', lessons: 7, duration: '11h' },
        { title: 'Botanique', description: 'Étude des plantes', lessons: 6, duration: '10h' },
        { title: 'Zoologie', description: 'Règne animal', lessons: 6, duration: '10h' },
        { title: 'Corps humain', description: 'Anatomie et physiologie', lessons: 8, duration: '13h' },
        { title: 'Génétique', description: 'Hérédité et ADN', lessons: 5, duration: '8h' },
        { title: 'Environnement', description: 'Protection et conservation', lessons: 4, duration: '6h' },
      ],
      quizzes: [
        { title: 'Quiz: Biologie', description: 'Cellules et organismes', icon: '🔬', questions: 15, duration: '20 min', difficulty: 'Moyen' },
        { title: 'Quiz: Écologie', description: 'Environnement et écosystèmes', icon: '🌍', questions: 12, duration: '18 min', difficulty: 'Facile' },
        { title: 'Quiz: Corps humain', description: 'Anatomie et santé', icon: '🫀', questions: 18, duration: '25 min', difficulty: 'Moyen' },
        { title: 'Examen Final', description: 'Évaluation complète', icon: '🎯', questions: 35, duration: '2h', difficulty: 'Difficile' },
      ]
    },
    'francais': {
      name: 'Français',
      icon: '📖',
      color: '#DC2626',
      totalHours: '90',
      chapters: [
        { title: 'Grammaire', description: 'Syntaxe et conjugaison', lessons: 10, duration: '15h' },
        { title: 'Orthographe', description: 'Règles d\'orthographe', lessons: 8, duration: '12h' },
        { title: 'Vocabulaire', description: 'Enrichissement lexical', lessons: 6, duration: '9h' },
        { title: 'Géographie française', description: 'Territoires et régions', lessons: 9, duration: '14h' },
        { title: 'Expression écrite', description: 'Rédaction et dissertation', lessons: 8, duration: '13h' },
        { title: 'Compréhension de texte', description: 'Analyse et interprétation', lessons: 7, duration: '11h' },
        { title: 'Poésie', description: 'Versification et analyse', lessons: 5, duration: '8h' },
        { title: 'Théâtre', description: 'Dramaturgie classique', lessons: 4, duration: '6h' },
        { title: 'Argumentation', description: 'Techniques argumentatives', lessons: 3, duration: '5h' },
      ],
      quizzes: [
        { title: 'Quiz: Grammaire', description: 'Conjugaison et syntaxe', icon: '✍️', questions: 20, duration: '25 min', difficulty: 'Moyen' },
        { title: 'Quiz: Orthographe', description: 'Règles et exceptions', icon: '📝', questions: 15, duration: '20 min', difficulty: 'Facile' },
        { title: 'Quiz: Géographie', description: 'Territoires et régions', icon: '🌍', questions: 18, duration: '25 min', difficulty: 'Moyen' },
        { title: 'Examen Blanc', description: 'Simulation complète', icon: '🎯', questions: 40, duration: '2h30', difficulty: 'Difficile' },
      ]
    },
    'sciences-sociales': {
      name: 'Sciences Sociales',
      icon: '🌍',
      color: '#D97706',
      totalHours: '60',
      chapters: [
        { title: 'Histoire d\'Haïti', description: 'De l\'indépendance à nos jours', lessons: 8, duration: '13h' },
        { title: 'Géographie d\'Haïti', description: 'Relief, climat et ressources', lessons: 6, duration: '10h' },
        { title: 'Histoire mondiale', description: 'Grandes civilisations', lessons: 7, duration: '12h' },
        { title: 'Géographie mondiale', description: 'Continents et pays', lessons: 5, duration: '8h' },
        { title: 'Éducation civique', description: 'Droits et devoirs du citoyen', lessons: 4, duration: '7h' },
        { title: 'Économie de base', description: 'Concepts économiques', lessons: 4, duration: '6h' },
      ],
      quizzes: [
        { title: 'Quiz: Histoire d\'Haïti', description: 'Événements historiques', icon: '🇭🇹', questions: 15, duration: '20 min', difficulty: 'Moyen' },
        { title: 'Quiz: Géographie', description: 'Cartes et territoires', icon: '🗺️', questions: 12, duration: '18 min', difficulty: 'Facile' },
        { title: 'Quiz: Civisme', description: 'Droits et devoirs', icon: '⚖️', questions: 10, duration: '15 min', difficulty: 'Facile' },
        { title: 'Examen Final', description: 'Évaluation complète', icon: '🎯', questions: 30, duration: '1h30', difficulty: 'Moyen' },
      ]
    },
    'espagnol': {
      name: 'Espagnol',
      icon: '🇪🇸',
      color: '#7C3AED',
      totalHours: '40',
      chapters: [
        { title: 'Grammaire espagnole', description: 'Conjugaison et syntaxe', lessons: 8, duration: '12h' },
        { title: 'Vocabulaire courant', description: 'Mots et expressions', lessons: 6, duration: '9h' },
        { title: 'Conversation', description: 'Dialogue et communication', lessons: 5, duration: '8h' },
        { title: 'Culture hispanophone', description: 'Traditions et coutumes', lessons: 4, duration: '6h' },
      ],
      quizzes: [
        { title: 'Quiz: Grammaire', description: 'Conjugaison et règles', icon: '📝', questions: 15, duration: '20 min', difficulty: 'Moyen' },
        { title: 'Quiz: Vocabulaire', description: 'Mots et expressions', icon: '💬', questions: 20, duration: '25 min', difficulty: 'Facile' },
        { title: 'Examen Oral', description: 'Conversation en espagnol', icon: '🗣️', questions: 10, duration: '30 min', difficulty: 'Moyen' },
      ]
    },
    'anglais': {
      name: 'Anglais',
      icon: className === 'ns4' ? '🇬🇧' : '🇺🇸',
      color: '#0891B2',
      totalHours: className === 'ns4' ? '70' : '50',
      chapters: className === 'ns4' ? [
        { title: 'Advanced Grammar', description: 'Complex structures', lessons: 9, duration: '14h' },
        { title: 'English Literature', description: 'Classic authors and works', lessons: 8, duration: '13h' },
        { title: 'Academic Writing', description: 'Essays and research', lessons: 7, duration: '11h' },
        { title: 'Business English', description: 'Professional communication', lessons: 6, duration: '10h' },
        { title: 'Public Speaking', description: 'Presentations and debates', lessons: 5, duration: '8h' },
        { title: 'Poetry Analysis', description: 'Literary interpretation', lessons: 4, duration: '7h' },
        { title: 'Critical Thinking', description: 'Analytical skills', lessons: 4, duration: '6h' },
      ] : [
        { title: 'Basic Grammar', description: 'Tenses and structures', lessons: 7, duration: '11h' },
        { title: 'Vocabulary Building', description: 'Common words and phrases', lessons: 6, duration: '9h' },
        { title: 'Reading Comprehension', description: 'Understanding texts', lessons: 5, duration: '8h' },
        { title: 'Conversation Skills', description: 'Speaking practice', lessons: 5, duration: '8h' },
        { title: 'Writing Skills', description: 'Basic composition', lessons: 4, duration: '6h' },
      ],
      quizzes: className === 'ns4' ? [
        { title: 'Grammar Test', description: 'Advanced structures', icon: '📝', questions: 25, duration: '30 min', difficulty: 'Difficile' },
        { title: 'Literature Quiz', description: 'Authors and works', icon: '📚', questions: 20, duration: '25 min', difficulty: 'Moyen' },
        { title: 'Writing Assessment', description: 'Essay composition', icon: '✍️', questions: 5, duration: '1h', difficulty: 'Difficile' },
        { title: 'Final Exam', description: 'Comprehensive test', icon: '🎯', questions: 50, duration: '2h', difficulty: 'Difficile' },
      ] : [
        { title: 'Grammar Quiz', description: 'Basic structures', icon: '📝', questions: 15, duration: '20 min', difficulty: 'Facile' },
        { title: 'Vocabulary Test', description: 'Common words', icon: '💬', questions: 20, duration: '25 min', difficulty: 'Facile' },
        { title: 'Reading Test', description: 'Comprehension', icon: '📖', questions: 12, duration: '20 min', difficulty: 'Moyen' },
        { title: 'Final Exam', description: 'Complete evaluation', icon: '🎯', questions: 40, duration: '1h30', difficulty: 'Moyen' },
      ]
    },
    'philosophie': {
      name: 'Philosophie',
      icon: '💭',
      color: '#7C3AED',
      totalHours: '80',
      chapters: [
        { title: 'Introduction à la philosophie', description: 'Qu\'est-ce que la philosophie?', lessons: 6, duration: '10h' },
        { title: 'Philosophie antique', description: 'Socrate, Platon, Aristote', lessons: 8, duration: '13h' },
        { title: 'Philosophie moderne', description: 'Descartes, Kant, Hegel', lessons: 9, duration: '15h' },
        { title: 'Éthique et morale', description: 'Bien, mal et justice', lessons: 7, duration: '12h' },
        { title: 'Métaphysique', description: 'Être et existence', lessons: 6, duration: '10h' },
        { title: 'Épistémologie', description: 'Théorie de la connaissance', lessons: 5, duration: '8h' },
        { title: 'Philosophie politique', description: 'État et société', lessons: 6, duration: '10h' },
        { title: 'Esthétique', description: 'Art et beauté', lessons: 3, duration: '5h' },
      ],
      quizzes: [
        { title: 'Quiz: Philosophes antiques', description: 'Socrate à Aristote', icon: '🏛️', questions: 15, duration: '20 min', difficulty: 'Moyen' },
        { title: 'Quiz: Éthique', description: 'Morale et valeurs', icon: '⚖️', questions: 18, duration: '25 min', difficulty: 'Moyen' },
        { title: 'Dissertation', description: 'Sujet philosophique', icon: '✍️', questions: 1, duration: '2h', difficulty: 'Difficile' },
        { title: 'Examen Final', description: 'Évaluation complète', icon: '🎯', questions: 30, duration: '2h30', difficulty: 'Difficile' },
      ]
    },
    'chimie': {
      name: 'Chimie',
      icon: '🧪',
      color: '#10B981',
      totalHours: '80',
      chapters: [
        { title: 'Structure atomique', description: 'Atomes et molécules', lessons: 8, duration: '13h' },
        { title: 'Tableau périodique', description: 'Éléments chimiques', lessons: 7, duration: '11h' },
        { title: 'Liaisons chimiques', description: 'Ioniques et covalentes', lessons: 6, duration: '10h' },
        { title: 'Réactions chimiques', description: 'Équations et stœchiométrie', lessons: 9, duration: '15h' },
        { title: 'Chimie organique', description: 'Composés carbonés', lessons: 10, duration: '16h' },
        { title: 'Acides et bases', description: 'pH et neutralisation', lessons: 5, duration: '8h' },
        { title: 'Oxydoréduction', description: 'Transfert d\'électrons', lessons: 4, duration: '7h' },
        { title: 'Cinétique chimique', description: 'Vitesse de réaction', lessons: 3, duration: '5h' },
      ],
      quizzes: [
        { title: 'Quiz: Atomes', description: 'Structure et propriétés', icon: '⚛️', questions: 15, duration: '20 min', difficulty: 'Moyen' },
        { title: 'Quiz: Réactions', description: 'Équations chimiques', icon: '🧪', questions: 20, duration: '30 min', difficulty: 'Difficile' },
        { title: 'Quiz: Chimie organique', description: 'Composés carbonés', icon: '🔬', questions: 18, duration: '25 min', difficulty: 'Difficile' },
        { title: 'Examen Pratique', description: 'Expériences de laboratoire', icon: '🎯', questions: 25, duration: '2h', difficulty: 'Difficile' },
      ]
    },
    'biologie': {
      name: 'Biologie',
      icon: '🧬',
      color: '#059669',
      totalHours: '90',
      chapters: [
        { title: 'Biologie cellulaire', description: 'Structure et fonction', lessons: 10, duration: '16h' },
        { title: 'Génétique', description: 'ADN et hérédité', lessons: 9, duration: '15h' },
        { title: 'Évolution', description: 'Théories et mécanismes', lessons: 7, duration: '12h' },
        { title: 'Physiologie humaine', description: 'Systèmes du corps', lessons: 11, duration: '18h' },
        { title: 'Écologie', description: 'Écosystèmes et biodiversité', lessons: 6, duration: '10h' },
        { title: 'Microbiologie', description: 'Bactéries et virus', lessons: 5, duration: '8h' },
        { title: 'Biotechnologie', description: 'Applications modernes', lessons: 4, duration: '7h' },
        { title: 'Immunologie', description: 'Système immunitaire', lessons: 4, duration: '6h' },
        { title: 'Neurobiologie', description: 'Système nerveux', lessons: 3, duration: '5h' },
      ],
      quizzes: [
        { title: 'Quiz: Cellules', description: 'Structure cellulaire', icon: '🔬', questions: 20, duration: '25 min', difficulty: 'Moyen' },
        { title: 'Quiz: Génétique', description: 'ADN et hérédité', icon: '🧬', questions: 18, duration: '25 min', difficulty: 'Difficile' },
        { title: 'Quiz: Physiologie', description: 'Corps humain', icon: '🫀', questions: 22, duration: '30 min', difficulty: 'Moyen' },
        { title: 'Examen Final', description: 'Évaluation complète', icon: '🎯', questions: 50, duration: '2h30', difficulty: 'Difficile' },
      ]
    },
    'geographie': {
      name: 'Géographie',
      icon: '🌍',
      color: '#DC2626',
      totalHours: '110',
      chapters: [
        { title: 'Géographie physique', description: 'Relief, climat et hydrographie', lessons: 8, duration: '13h' },
        { title: 'Géographie humaine', description: 'Population et urbanisation', lessons: 7, duration: '12h' },
        { title: 'Géopolitique', description: 'Relations internationales', lessons: 10, duration: '16h' },
        { title: 'Environnement', description: 'Écosystèmes et développement durable', lessons: 9, duration: '15h' },
        { title: 'Économie spatiale', description: 'Territoires et mondialisation', lessons: 8, duration: '14h' },
        { title: 'Cartographie', description: 'Lecture et analyse de cartes', lessons: 9, duration: '15h' },
        { title: 'Géographie régionale', description: 'Étude des continents', lessons: 6, duration: '10h' },
        { title: 'Géographie d\'Haïti', description: 'Territoire et société haïtienne', lessons: 10, duration: '17h' },
        { title: 'Risques naturels', description: 'Catastrophes et prévention', lessons: 5, duration: '8h' },
        { title: 'Aménagement du territoire', description: 'Planification urbaine et rurale', lessons: 6, duration: '10h' },
        { title: 'Géographie culturelle', description: 'Identités et territoires', lessons: 4, duration: '7h' },
      ],
      quizzes: [
        { title: 'Quiz: Géographie physique', description: 'Relief et climat', icon: '🏔️', questions: 20, duration: '25 min', difficulty: 'Moyen' },
        { title: 'Quiz: Géopolitique', description: 'Relations internationales', icon: '🌐', questions: 18, duration: '25 min', difficulty: 'Moyen' },
        { title: 'Analyse cartographique', description: 'Lecture de cartes', icon: '🗺️', questions: 1, duration: '2h', difficulty: 'Difficile' },
        { title: 'Examen Final', description: 'Évaluation complète', icon: '🎯', questions: 40, duration: '3h', difficulty: 'Difficile' },
      ]
    },
    'histoire': {
      name: 'Histoire',
      icon: '🏛️',
      color: '#D97706',
      totalHours: '80',
      chapters: [
        { title: 'Révolution française', description: '1789-1799', lessons: 9, duration: '15h' },
        { title: 'Napoléon Bonaparte', description: 'Empire et conquêtes', lessons: 7, duration: '12h' },
        { title: 'Révolution industrielle', description: 'Transformations économiques', lessons: 6, duration: '10h' },
        { title: 'Première Guerre mondiale', description: '1914-1918', lessons: 8, duration: '13h' },
        { title: 'Entre-deux-guerres', description: 'Crises et totalitarismes', lessons: 6, duration: '10h' },
        { title: 'Seconde Guerre mondiale', description: '1939-1945', lessons: 9, duration: '15h' },
        { title: 'Guerre froide', description: 'Bipolarisation du monde', lessons: 7, duration: '12h' },
        { title: 'Décolonisation', description: 'Indépendances africaines', lessons: 4, duration: '7h' },
      ],
      quizzes: [
        { title: 'Quiz: Révolution française', description: 'Événements clés', icon: '⚔️', questions: 20, duration: '25 min', difficulty: 'Moyen' },
        { title: 'Quiz: Guerres mondiales', description: 'XXe siècle', icon: '🌍', questions: 25, duration: '30 min', difficulty: 'Difficile' },
        { title: 'Quiz: Guerre froide', description: 'Bipolarisation', icon: '🧊', questions: 15, duration: '20 min', difficulty: 'Moyen' },
        { title: 'Examen Final', description: 'Histoire contemporaine', icon: '🎯', questions: 40, duration: '2h', difficulty: 'Difficile' },
      ]
    },
    'economie': {
      name: 'Économie',
      icon: '💼',
      color: '#F59E0B',
      totalHours: '50',
      chapters: [
        { title: 'Introduction à l\'économie', description: 'Concepts de base', lessons: 6, duration: '10h' },
        { title: 'Microéconomie', description: 'Offre et demande', lessons: 8, duration: '13h' },
        { title: 'Macroéconomie', description: 'PIB, inflation, chômage', lessons: 9, duration: '15h' },
        { title: 'Marchés financiers', description: 'Bourse et investissements', lessons: 5, duration: '8h' },
        { title: 'Commerce international', description: 'Échanges et mondialisation', lessons: 4, duration: '7h' },
      ],
      quizzes: [
        { title: 'Quiz: Microéconomie', description: 'Offre et demande', icon: '📊', questions: 15, duration: '20 min', difficulty: 'Moyen' },
        { title: 'Quiz: Macroéconomie', description: 'Indicateurs économiques', icon: '💹', questions: 18, duration: '25 min', difficulty: 'Moyen' },
        { title: 'Étude de cas', description: 'Analyse économique', icon: '📈', questions: 5, duration: '1h', difficulty: 'Difficile' },
        { title: 'Examen Final', description: 'Évaluation complète', icon: '🎯', questions: 30, duration: '2h', difficulty: 'Difficile' },
      ]
    },
  }

  return subjectsData[subject] || null
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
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
    borderBottomWidth: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(139, 92, 246, 0.08)',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 16,
  },
  placeholder: {
    width: 40,
  },
  headerIcon: {
    fontSize: 32,
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  statBadge: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    minWidth: 70,
    borderWidth: 1,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  sectionsContainer: {
    padding: 24,
    gap: 32,
  },
  section: {
    gap: 16,
  },
  sectionHeader: {
    gap: 8,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sectionIcon: {
    fontSize: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  sectionSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.7,
    marginLeft: 32,
  },
  chaptersList: {
    gap: 12,
  },
  chapterCard: {
    borderRadius: 20,
    padding: 20,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    gap: 16,
  },
  chapterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  chapterNumberContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    flex: 1,
  },
  chapterNumber: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  chapterNumberText: {
    fontSize: 20,
    fontWeight: '800',
  },
  chapterInfo: {
    flex: 1,
    gap: 6,
  },
  chapterTitle: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24,
  },
  chapterDescription: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8,
  },
  chapterArrow: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  arrowText: {
    fontSize: 18,
    fontWeight: '700',
  },
  chapterMeta: {
    flexDirection: 'row',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  metaIcon: {
    fontSize: 12,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '600',
  },
  quizzesGrid: {
    gap: 16,
  },
  quizCard: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    gap: 16,
  },
  quizHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  quizIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  quizIcon: {
    fontSize: 24,
  },
  quizInfo: {
    flex: 1,
    gap: 6,
  },
  quizTitle: {
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 22,
  },
  quizDescription: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8,
  },
  quizFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quizMeta: {
    flexDirection: 'row',
    gap: 8,
  },
  quizBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  quizBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  quizRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  difficultyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '700',
  },
  quizArrow: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  errorText: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 24,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  programmeButtonContainer: {
    paddingHorizontal: 24,
    marginTop: 8,
    marginBottom: 24,
  },
  programmeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    gap: 16,
  },
  programmeButtonIcon: {
    fontSize: 28,
  },
  programmeButtonTextContainer: {
    flex: 1,
  },
  programmeButtonTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  programmeButtonSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.85)',
    lineHeight: 18,
  },
  programmeButtonArrow: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  bottomSpacing: {
    height: 100,
  },
})

export default SubjectDetailPage