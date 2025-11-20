import { StyleSheet, Text, View, TouchableOpacity, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import React, { useState, useEffect } from 'react'
import { router } from 'expo-router'

const QuizPage = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [timeLeft, setTimeLeft] = useState(105) // 1:45 in seconds
  const [score, setScore] = useState(0)
  const [quizCompleted, setQuizCompleted] = useState(false)

  const questions = [
    {
      id: 1,
      question: "Quelle est la solution de l'équation 2x + 4 = 12 ?",
      options: ["x = 2", "x = 4", "x = 6", "x = 8"],
      correctAnswer: 1
    },
    {
      id: 2,
      question: "Quelle est la solution de l'équation 3x - 5 = 10 ?",
      options: ["x = 3", "x = 5", "x = 2", "x = -5"],
      correctAnswer: 1
    },
    {
      id: 3,
      question: "Résolvez: 4x + 8 = 20",
      options: ["x = 1", "x = 2", "x = 3", "x = 4"],
      correctAnswer: 2
    },
    {
      id: 4,
      question: "Quelle est la valeur de x dans 5x - 15 = 0 ?",
      options: ["x = 0", "x = 3", "x = 5", "x = -3"],
      correctAnswer: 1
    },
    {
      id: 5,
      question: "Résolvez l'équation: 2(x + 3) = 14",
      options: ["x = 4", "x = 5", "x = 6", "x = 7"],
      correctAnswer: 0
    },
    {
      id: 6,
      question: "Quelle est la solution de 3x + 6 = 21 ?",
      options: ["x = 3", "x = 4", "x = 5", "x = 6"],
      correctAnswer: 2
    },
    {
      id: 7,
      question: "Résolvez: x/2 + 4 = 7",
      options: ["x = 2", "x = 4", "x = 6", "x = 8"],
      correctAnswer: 2
    },
    {
      id: 8,
      question: "Quelle est la valeur de x dans 7x - 21 = 0 ?",
      options: ["x = 0", "x = 3", "x = 7", "x = -3"],
      correctAnswer: 1
    },
    {
      id: 9,
      question: "Résolvez l'équation: 4x - 12 = 8",
      options: ["x = 2", "x = 3", "x = 4", "x = 5"],
      correctAnswer: 3
    },
    {
      id: 10,
      question: "Quelle est la solution de 6x + 3 = 33 ?",
      options: ["x = 4", "x = 5", "x = 6", "x = 7"],
      correctAnswer: 1
    }
  ]

  // Timer effect
  useEffect(() => {
    if (timeLeft > 0 && !quizCompleted) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
      return () => clearTimeout(timer)
    } else if (timeLeft === 0 && !quizCompleted) {
      // Time's up - only trigger if we actually reached 0 and quiz not completed
      handleFinishQuiz()
    }
  }, [timeLeft, quizCompleted])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex)
  }

  const handleValidateAnswer = () => {
    if (selectedAnswer === null || quizCompleted) {
      if (selectedAnswer === null) {
        Alert.alert('Attention', 'Veuillez sélectionner une réponse')
      }
      return
    }

    if (selectedAnswer === questions[currentQuestion].correctAnswer) {
      setScore(score + 1)
    }

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
      setSelectedAnswer(null)
    } else {
      // This is the last question, finish the quiz
      handleFinishQuiz()
    }
  }

  const handleFinishQuiz = () => {
    if (quizCompleted) return // Prevent multiple calls
    
    setQuizCompleted(true)
    
    // Only calculate final score if we're on the last question and have an answer
    let finalScore = score
    if (currentQuestion === questions.length - 1 && selectedAnswer !== null) {
      if (selectedAnswer === questions[currentQuestion].correctAnswer) {
        finalScore = score + 1
      }
    }
    
    Alert.alert(
      'Quiz terminé!', 
      `Votre score: ${finalScore}/${questions.length}`,
      [
        { text: 'Retour aux sujets', onPress: () => {} }
      ]
    )
  }

  const currentQ = questions[currentQuestion]
  const progressPercentage = ((currentQuestion + 1) / questions.length) * 100

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backIcon}>‹</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Quiz - Chapitre 3</Text>
            <Text style={styles.headerSubtitle}>Les équations du premier degré</Text>
          </View>
          <View style={styles.headerRight} />
        </View>

        {/* Progress and Timer */}
        <View style={styles.progressSection}>
          <View style={styles.progressInfo}>
            <Text style={styles.questionCounter}>Question {currentQuestion + 1} / {questions.length}</Text>
            <Text style={styles.timer}>{formatTime(timeLeft)}</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progressPercentage}%` }]} />
          </View>
        </View>

        {/* Question */}
        <View style={styles.questionSection}>
          <Text style={styles.questionText}>{currentQ.question}</Text>
        </View>

        {/* Answer Options */}
        <View style={styles.optionsSection}>
          {currentQ.options.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.optionButton,
                selectedAnswer === index && styles.selectedOption
              ]}
              onPress={() => handleAnswerSelect(index)}
            >
              <View style={[
                styles.radioButton,
                selectedAnswer === index && styles.selectedRadio
              ]}>
                {selectedAnswer === index && <View style={styles.radioInner} />}
              </View>
              <Text style={[
                styles.optionText,
                selectedAnswer === index && styles.selectedOptionText
              ]}>
                {option}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Validate Button */}
        <View style={styles.buttonSection}>
          <TouchableOpacity 
            style={[
              styles.validateButton,
              selectedAnswer === null && styles.disabledButton
            ]}
            onPress={handleValidateAnswer}
            disabled={selectedAnswer === null}
          >
            <Text style={styles.validateButtonText}>
              {currentQuestion === questions.length - 1 ? 'Terminer le quiz' : 'Valider la réponse'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  )
}

export default QuizPage

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
    paddingTop: 40,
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
  headerSubtitle: {
    fontSize: 14,
    color: '#666666',
    marginTop: 2,
  },
  headerRight: {
    width: 40,
  },
  progressSection: {
    marginBottom: 30,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  questionCounter: {
    fontSize: 14,
    color: '#666666',
  },
  timer: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
  },
  progressFill: {
    height: 6,
    backgroundColor: '#3B82F6',
    borderRadius: 3,
  },
  questionSection: {
    marginBottom: 40,
  },
  questionText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'center',
    lineHeight: 28,
  },
  optionsSection: {
    flex: 1,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  selectedOption: {
    borderColor: '#3B82F6',
    backgroundColor: '#EBF4FF',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    marginRight: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedRadio: {
    borderColor: '#3B82F6',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#3B82F6',
  },
  optionText: {
    fontSize: 16,
    color: '#333333',
    flex: 1,
  },
  selectedOptionText: {
    color: '#3B82F6',
    fontWeight: '500',
  },
  buttonSection: {
    paddingBottom: 30,
  },
  validateButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#9CA3AF',
  },
  validateButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
})
