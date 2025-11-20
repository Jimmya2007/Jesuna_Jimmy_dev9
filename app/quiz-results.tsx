import { Link } from 'expo-router'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAppTheme } from './_layout'

const QuizResultsPage = () => {
  const { colors, isDarkMode } = useAppTheme();
  const quizResults = [
    {
      id: 1,
      subject: 'Mathématiques NS4',
      icon: '📐',
      color: '#3B82F6',
      quizzes: [
        { name: 'Quiz Algèbre', score: 0, total: 20, percentage: 0 },
        { name: 'Quiz Géométrie', score: 0, total: 20, percentage: 0 },
        { name: 'Quiz Trigonométrie', score: 0, total: 20, percentage: 0 },
        { name: 'Quiz Calcul', score: 0, total: 20, percentage: 0 }
      ],
      averagePercentage: 0
    },
    {
      id: 2,
      subject: 'Philosophie',
      icon: '💭',
      color: '#7C3AED',
      quizzes: [
        { name: 'Quiz Logique', score: 0, total: 20, percentage: 0 },
        { name: 'Quiz Éthique', score: 0, total: 20, percentage: 0 },
        { name: 'Quiz Métaphysique', score: 0, total: 20, percentage: 0 }
      ],
      averagePercentage: 0
    },
    {
      id: 3,
      subject: 'Kreyòl Ayisyen',
      icon: '🇭🇹',
      color: '#DC2626',
      quizzes: [
        { name: 'Quiz Gramè', score: 0, total: 20, percentage: 0 },
        { name: 'Quiz Literati', score: 0, total: 20, percentage: 0 },
        { name: 'Quiz Ekspresyon', score: 0, total: 20, percentage: 0 }
      ],
      averagePercentage: 0
    },
    {
      id: 4,
      subject: 'Français',
      icon: '🇫🇷',
      color: '#059669',
      quizzes: [
        { name: 'Quiz Grammaire', score: 0, total: 20, percentage: 0 },
        { name: 'Quiz Géographie', score: 0, total: 20, percentage: 0 },
        { name: 'Quiz Expression', score: 0, total: 20, percentage: 0 }
      ],
      averagePercentage: 0
    },
    {
      id: 5,
      subject: 'Anglais',
      icon: '🇺🇸',
      color: '#0891B2',
      quizzes: [
        { name: 'Grammar Quiz', score: 0, total: 20, percentage: 0 },
        { name: 'Literature Quiz', score: 0, total: 20, percentage: 0 },
        { name: 'Writing Quiz', score: 0, total: 20, percentage: 0 }
      ],
      averagePercentage: 0
    },
    {
      id: 6,
      subject: 'Physique',
      icon: '⚛️',
      color: '#8B5CF6',
      quizzes: [
        { name: 'Quiz Mécanique', score: 0, total: 20, percentage: 0 },
        { name: 'Quiz Électricité', score: 0, total: 20, percentage: 0 },
        { name: 'Quiz Optique', score: 0, total: 20, percentage: 0 }
      ],
      averagePercentage: 0
    },
    {
      id: 7,
      subject: 'Chimie',
      icon: '🧪',
      color: '#10B981',
      quizzes: [
        { name: 'Quiz Organique', score: 0, total: 20, percentage: 0 },
        { name: 'Quiz Inorganique', score: 0, total: 20, percentage: 0 },
        { name: 'Quiz Réactions', score: 0, total: 20, percentage: 0 }
      ],
      averagePercentage: 0
    },
    {
      id: 8,
      subject: 'Biologie',
      icon: '🧬',
      color: '#059669',
      quizzes: [
        { name: 'Quiz Cellulaire', score: 0, total: 20, percentage: 0 },
        { name: 'Quiz Génétique', score: 0, total: 20, percentage: 0 },
        { name: 'Quiz Évolution', score: 0, total: 20, percentage: 0 }
      ],
      averagePercentage: 0
    }
  ]

  const getPercentageColor = (percentage: number) => {
    if (percentage >= 90) return '#10B981' // Green
    if (percentage >= 80) return '#3B82F6' // Blue
    if (percentage >= 70) return '#F59E0B' // Orange
    return '#EF4444' // Red
  }

  const getGradeFromPercentage = (percentage: number) => {
    if (percentage === 0) return 'N/A' // No grade for 0%
    if (percentage >= 95) return 'A+'
    if (percentage >= 90) return 'A'
    if (percentage >= 85) return 'A-'
    if (percentage >= 80) return 'B+'
    if (percentage >= 75) return 'B'
    if (percentage >= 70) return 'B-'
    if (percentage >= 65) return 'C+'
    if (percentage >= 60) return 'C'
    return 'D'
  }

  return (
    <SafeAreaView style={[styles.safeArea, isDarkMode && { backgroundColor: colors.background }]}>
      <ScrollView style={[styles.container, isDarkMode && { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, isDarkMode && { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <View style={styles.headerTop}>
            <Link href="/(tabs)/" asChild>
              <TouchableOpacity style={styles.backButton}>
                <Text style={styles.backIcon}>←</Text>
              </TouchableOpacity>
            </Link>
            <View style={styles.headerContent}>
              <Text style={[styles.headerTitle, isDarkMode && { color: colors.text }]}>Résultats des Quiz</Text>
              <Text style={[styles.headerSubtitle, isDarkMode && { color: colors.textSecondary }]}>Performance par matière</Text>
            </View>
          </View>

          {/* Overall Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{quizResults.length}</Text>
              <Text style={styles.statLabel}>Matières</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{quizResults.reduce((acc, subject) => acc + subject.quizzes.length, 0)}</Text>
              <Text style={styles.statLabel}>Quiz</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{Math.round(quizResults.reduce((acc, subject) => acc + subject.averagePercentage, 0) / quizResults.length)}%</Text>
              <Text style={styles.statLabel}>Moyenne</Text>
            </View>
          </View>
        </View>

        {/* Quiz Results List */}
        <View style={styles.resultsList}>
          {quizResults.map((subject) => (
            <View key={subject.id} style={styles.subjectCard}>
              {/* Subject Header */}
              <View style={styles.subjectHeader}>
                <View style={[styles.subjectIcon, { backgroundColor: subject.color }]}>
                  <Text style={styles.subjectEmoji}>{subject.icon}</Text>
                </View>
                <View style={styles.subjectInfo}>
                  <Text style={styles.subjectName}>{subject.subject}</Text>
                  <Text style={styles.subjectAverage}>Moyenne: {subject.averagePercentage}%</Text>
                </View>
                <View style={[styles.averageGrade, { backgroundColor: getPercentageColor(subject.averagePercentage) }]}>
                  <Text style={styles.averageGradeText}>{getGradeFromPercentage(subject.averagePercentage)}</Text>
                </View>
              </View>

              {/* Quiz Results */}
              <View style={styles.quizzesContainer}>
                {subject.quizzes.map((quiz, index) => (
                  <View key={`${subject.id}-quiz-${index}`} style={styles.quizItem}>
                    <View style={styles.quizInfo}>
                      <Text style={styles.quizName}>{quiz.name}</Text>
                      <Text style={styles.quizScore}>{quiz.score}/{quiz.total}</Text>
                    </View>
                    <View style={styles.quizResult}>
                      <View style={[styles.percentageBadge, { backgroundColor: getPercentageColor(quiz.percentage) }]}>
                        <Text style={styles.percentageText}>{quiz.percentage}%</Text>
                      </View>
                      <Text style={styles.gradeText}>{getGradeFromPercentage(quiz.percentage)}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <Link href="/(tabs)/" asChild>
          <TouchableOpacity style={styles.navItem}>
            <Text style={styles.navIcon}>🏠</Text>
            <Text style={styles.navLabel}>Accueil</Text>
          </TouchableOpacity>
        </Link>
        <Link href="/ns4-courses" asChild>
          <TouchableOpacity style={styles.navItem}>
            <Text style={styles.navIcon}>📚</Text>
            <Text style={styles.navLabel}>Cours</Text>
          </TouchableOpacity>
        </Link>
        <View style={[styles.navItem, styles.activeNavItem]}>
          <Text style={styles.navIcon}>📊</Text>
          <Text style={[styles.navLabel, styles.activeNavLabel]}>Grades</Text>
        </View>
        <Link href="/(tabs)/profile" asChild>
          <TouchableOpacity style={styles.navItem}>
            <Text style={styles.navIcon}>👤</Text>
            <Text style={styles.navLabel}>Profil</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </SafeAreaView>
  )
}

export default QuizResultsPage

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  container: {
    flex: 1,
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    marginTop: 30,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  backIcon: {
    fontSize: 18,
    color: '#374151',
  },
  headerContent: {
    marginTop: 30,
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#F9FAFB',
    borderRadius: 15,
    paddingVertical: 15,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  resultsList: {
    padding: 20,
  },
  subjectCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  subjectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  subjectIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  subjectEmoji: {
    fontSize: 24,
  },
  subjectInfo: {
    flex: 1,
  },
  subjectName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  subjectAverage: {
    fontSize: 14,
    color: '#6B7280',
  },
  averageGrade: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  averageGradeText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  quizzesContainer: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 15,
  },
  quizItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F9FAFB',
  },
  quizInfo: {
    flex: 1,
  },
  quizName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  quizScore: {
    fontSize: 12,
    color: '#6B7280',
  },
  quizResult: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  percentageBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 8,
  },
  percentageText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  gradeText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#374151',
    minWidth: 25,
    textAlign: 'center',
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
    backgroundColor: '#EBF4FF',
    borderRadius: 12,
    paddingVertical: 8,
  },
  navIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  navLabel: {
    fontSize: 10,
    color: '#666666',
  },
  activeNavLabel: {
    color: '#3B82F6',
    fontWeight: '600',
  },
})
