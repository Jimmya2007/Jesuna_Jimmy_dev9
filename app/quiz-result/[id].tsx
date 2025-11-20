import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../config/firebaseConfig';

interface QuizAnswer {
  questionId: number;
  question: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
}

interface QuizResultData {
  userId: string;
  userName: string;
  subject: string;
  chapterId: string;
  chapterTitle: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  answers: QuizAnswer[];
  completedAt: any;
  selectedClass: string;
}

export default function QuizResultScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [result, setResult] = useState<QuizResultData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadQuizResult();
  }, [id]);

  const loadQuizResult = async () => {
    if (!id) {
      setError('ID de résultat manquant');
      setLoading(false);
      return;
    }

    try {
      const docRef = doc(db, 'quizResults', id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setResult(docSnap.data() as QuizResultData);
      } else {
        setError('Résultat non trouvé');
      }
    } catch (err: any) {
      console.error('Erreur lors du chargement:', err);
      setError('Erreur lors du chargement des résultats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#8B5CF6" />
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !result) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{error || 'Erreur inconnue'}</Text>
          <TouchableOpacity style={styles.button} onPress={() => router.back()}>
            <Text style={styles.buttonText}>Retour</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* En-tête avec score */}
        <View style={styles.header}>
          <Text style={styles.title}>Résultats du Quiz</Text>
          <Text style={styles.subject}>{result.subject}</Text>
          <Text style={styles.chapter}>{result.chapterTitle}</Text>
          
          <View style={styles.scoreCard}>
            <Text style={styles.scoreLabel}>Score</Text>
            <Text style={styles.scoreValue}>
              {result.score} / {result.totalQuestions}
            </Text>
            <Text style={styles.percentage}>{result.percentage}%</Text>
          </View>
        </View>

        {/* Détails des réponses */}
        <View style={styles.answersSection}>
          <Text style={styles.sectionTitle}>Détails des Réponses</Text>
          
          {result.answers.map((answer, index) => (
            <View 
              key={answer.questionId} 
              style={[
                styles.answerCard,
                answer.isCorrect ? styles.correctCard : styles.incorrectCard
              ]}
            >
              <View style={styles.answerHeader}>
                <Text style={styles.questionNumber}>Question {index + 1}</Text>
                <View style={[
                  styles.badge,
                  answer.isCorrect ? styles.correctBadge : styles.incorrectBadge
                ]}>
                  <Text style={styles.badgeText}>
                    {answer.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                  </Text>
                </View>
              </View>
              
              <Text style={styles.questionText}>{answer.question}</Text>
              
              <View style={styles.answerDetails}>
                <View style={styles.answerRow}>
                  <Text style={styles.answerLabel}>Votre réponse:</Text>
                  <Text style={[
                    styles.answerValue,
                    answer.isCorrect ? styles.correctText : styles.incorrectText
                  ]}>
                    {answer.userAnswer}
                  </Text>
                </View>
                
                {!answer.isCorrect && (
                  <View style={styles.answerRow}>
                    <Text style={styles.answerLabel}>Réponse correcte:</Text>
                    <Text style={[styles.answerValue, styles.correctText]}>
                      {answer.correctAnswer}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>

        {/* Boutons d'action */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity 
            style={[styles.button, styles.primaryButton]} 
            onPress={() => router.back()}
          >
            <Text style={styles.buttonText}>Retour</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.button, styles.secondaryButton]} 
            onPress={() => router.push('/quiz-results')}
          >
            <Text style={[styles.buttonText, styles.secondaryButtonText]}>
              Voir l'historique
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 20,
  },
  header: {
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 8,
  },
  subject: {
    fontSize: 18,
    fontWeight: '600',
    color: '#8B5CF6',
    marginBottom: 4,
  },
  chapter: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 24,
  },
  scoreCard: {
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: '900',
    color: '#111827',
    marginBottom: 8,
  },
  percentage: {
    fontSize: 24,
    fontWeight: '700',
    color: '#8B5CF6',
  },
  answersSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  answerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
  },
  correctCard: {
    borderColor: '#10B981',
  },
  incorrectCard: {
    borderColor: '#EF4444',
  },
  answerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  questionNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  correctBadge: {
    backgroundColor: '#D1FAE5',
  },
  incorrectBadge: {
    backgroundColor: '#FEE2E2',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  questionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
    lineHeight: 24,
  },
  answerDetails: {
    gap: 8,
  },
  answerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  answerLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  answerValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  correctText: {
    color: '#10B981',
  },
  incorrectText: {
    color: '#EF4444',
  },
  actionsContainer: {
    padding: 16,
    gap: 12,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#8B5CF6',
  },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#8B5CF6',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  secondaryButtonText: {
    color: '#8B5CF6',
  },
});
