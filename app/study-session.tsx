import { Audio } from 'expo-av'
import { LinearGradient } from 'expo-linear-gradient'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useEffect, useRef, useState } from 'react'
import { Alert, Animated, StyleSheet, Text, TouchableOpacity, Vibration, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useUser } from '../components/UserProvider'
import { useAppTheme } from './_layout'

const StudySessionPage = () => {
  const { colors, isDarkMode } = useAppTheme()
  const { user, addStudySession } = useUser()
  const params = useLocalSearchParams()
  
  const subject = params.subject as string || 'Étude'
  const duration = parseFloat(params.duration as string) || 25
  const icon = params.icon as string || '📚'
  const subjectColor = params.color as string || '#60a5fa'
  
  const [timeLeft, setTimeLeft] = useState(duration * 60) // en secondes
  const [isRunning, setIsRunning] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [sessionCompleted, setSessionCompleted] = useState(false)
  const [startTime, setStartTime] = useState<Date | null>(null)
  
  const pulseAnim = useRef(new Animated.Value(1)).current
  const progressAnim = useRef(new Animated.Value(0)).current
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  // Auto-start the session when component mounts
  useEffect(() => {
    setIsRunning(true)
    setStartTime(new Date())
  }, [])

  // Animation de pulsation pour le timer
  useEffect(() => {
    if (isRunning && !isPaused) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start()
    } else {
      pulseAnim.setValue(1)
    }
  }, [isRunning, isPaused])

  // Gestion du chronomètre
  useEffect(() => {
    if (isRunning && !isPaused && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleSessionComplete()
            return 0
          }
          return prev - 1
        })
      }, 1000) as unknown as NodeJS.Timeout
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [isRunning, isPaused])

  // Animation de la barre de progression
  useEffect(() => {
    const progress = 1 - (timeLeft / (duration * 60))
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 300,
      useNativeDriver: false,
    }).start()
  }, [timeLeft])

  const handleSessionComplete = async () => {
    setIsRunning(false)
    setSessionCompleted(true)
    
    // Vibration et son
    Vibration.vibrate([0, 500, 200, 500])
    
    try {
      // Jouer un son de fin
      const { sound } = await Audio.Sound.createAsync(
        require('../assets/sounds/complete.mp3').catch(() => ({}))
      )
      await sound.playAsync().catch(() => {})
    } catch (error) {
      // Sound not available
    }

    // Sauvegarder la session dans Firestore
    let savedSuccessfully = false
    if (user && !user.isGuest && startTime) {
      try {
        await addStudySession({
          subject,
          duration,
          date: startTime,
          completed: true,
          icon,
          color: subjectColor
        })
        savedSuccessfully = true
      } catch (error) {
        console.error('Failed to save study session:', error)
      }
    }

    const message = user?.isGuest 
      ? `Félicitations ! Vous avez étudié ${subject} pendant ${duration} minutes.\n\n⚠️ Connectez-vous pour sauvegarder vos sessions d'étude.`
      : savedSuccessfully
        ? `Félicitations ! Vous avez étudié ${subject} pendant ${duration} minutes.\n\n✅ Session sauvegardée avec succès !`
        : `Félicitations ! Vous avez étudié ${subject} pendant ${duration} minutes.`

    Alert.alert(
      '🎉 Session terminée !',
      message,
      [
        {
          text: 'Retour',
          onPress: () => router.back()
        },
        {
          text: 'Nouvelle session',
          onPress: () => {
            setTimeLeft(duration * 60)
            setSessionCompleted(false)
            setIsPaused(false)
            setIsRunning(true)
            setStartTime(new Date())
          }
        }
      ]
    )
  }

  const handleStart = () => {
    setIsRunning(true)
    setIsPaused(false)
    if (!startTime) {
      setStartTime(new Date())
    }
  }

  const handlePause = () => {
    setIsPaused(true)
  }

  const handleResume = () => {
    setIsPaused(false)
  }

  const handleStop = async () => {
    const minutesStudied = Math.floor((duration * 60 - timeLeft) / 60)
    
    if (minutesStudied < 1) {
      // Si moins d'une minute, ne pas sauvegarder
      Alert.alert(
        'Arrêter la session',
        'Voulez-vous vraiment arrêter cette session ? Elle ne sera pas sauvegardée car elle a duré moins d\'une minute.',
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Arrêter',
            style: 'destructive',
            onPress: () => router.back()
          }
        ]
      )
      return
    }

    Alert.alert(
      'Arrêter la session',
      `Vous avez étudié pendant ${minutesStudied} minute${minutesStudied > 1 ? 's' : ''}. Voulez-vous sauvegarder cette session ?`,
      [
        { 
          text: 'Ne pas sauvegarder', 
          style: 'destructive',
          onPress: () => router.back()
        },
        {
          text: 'Sauvegarder',
          onPress: async () => {
            // Sauvegarder la session partielle
            if (user && !user.isGuest && startTime) {
              try {
                await addStudySession({
                  subject,
                  duration: minutesStudied,
                  date: startTime,
                  completed: false,
                  icon,
                  color: subjectColor
                })
                Alert.alert('Succès', 'Session sauvegardée !', [
                  { text: 'OK', onPress: () => router.back() }
                ])
              } catch (error) {
                Alert.alert('Erreur', 'Impossible de sauvegarder la session', [
                  { text: 'OK', onPress: () => router.back() }
                ])
              }
            } else {
              router.back()
            }
          }
        }
      ]
    )
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const progressPercentage = ((duration * 60 - timeLeft) / (duration * 60)) * 100

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={isDarkMode ? ['#1e293b', '#0f172a'] : ['#f8fafc', '#f1f5f9']}
        style={styles.container}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleStop} style={styles.backButton}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Session d'étude</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Subject Info */}
        <View style={[styles.subjectCard, { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }]}>
          <View style={[styles.subjectIconContainer, { backgroundColor: subjectColor + '20' }]}>
            <Text style={styles.subjectIcon}>{icon}</Text>
          </View>
          <Text style={[styles.subjectName, { color: colors.text }]}>{subject}</Text>
          <Text style={[styles.sessionDuration, { color: colors.textSecondary }]}>
            Session de {duration} minutes
          </Text>
        </View>

        {/* Timer Circle */}
        <View style={styles.timerContainer}>
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <LinearGradient
              colors={sessionCompleted 
                ? ['#86efac', '#4ade80'] 
                : isRunning && !isPaused 
                  ? [subjectColor, subjectColor + 'cc'] 
                  : ['#94a3b8', '#64748b']
              }
              style={styles.timerCircle}
            >
              <View style={[styles.timerInnerCircle, { backgroundColor: isDarkMode ? '#0f172a' : '#ffffff' }]}>
                <Text style={[styles.timerText, { color: colors.text }]}>
                  {formatTime(timeLeft)}
                </Text>
                <Text style={[styles.timerLabel, { color: colors.textSecondary }]}>
                  {sessionCompleted ? 'Terminé !' : isPaused ? 'En pause' : isRunning ? 'En cours' : 'Prêt'}
                </Text>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Progress Ring */}
          <View style={styles.progressRing}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  backgroundColor: subjectColor,
                  height: progressAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%']
                  })
                }
              ]}
            />
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }]}>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {Math.floor((duration * 60 - timeLeft) / 60)}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Minutes écoulées</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }]}>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {Math.round(progressPercentage)}%
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Progression</Text>
          </View>
        </View>

        {/* Control Buttons */}
        <View style={styles.controlsContainer}>
          {!isRunning ? (
            <TouchableOpacity
              onPress={handleStart}
              style={styles.mainButton}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={[subjectColor, subjectColor + 'dd']}
                style={styles.mainButtonGradient}
              >
                <Text style={styles.mainButtonIcon}>▶</Text>
                <Text style={styles.mainButtonText}>Démarrer</Text>
              </LinearGradient>
            </TouchableOpacity>
          ) : (
            <View style={styles.runningControls}>
              <TouchableOpacity
                onPress={isPaused ? handleResume : handlePause}
                style={styles.controlButton}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={isPaused ? ['#fbbf24', '#f59e0b'] : ['#94a3b8', '#64748b']}
                  style={styles.controlButtonGradient}
                >
                  <Text style={styles.controlButtonIcon}>{isPaused ? '▶' : '⏸'}</Text>
                  <Text style={styles.controlButtonText}>{isPaused ? 'Reprendre' : 'Pause'}</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleStop}
                style={styles.controlButton}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#f87171', '#ef4444']}
                  style={styles.controlButtonGradient}
                >
                  <Text style={styles.controlButtonIcon}>⏹</Text>
                  <Text style={styles.controlButtonText}>Arrêter</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Tips */}
        {!isRunning && (
          <View style={[styles.tipsCard, { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }]}>
            <Text style={styles.tipsIcon}>💡</Text>
            <Text style={[styles.tipsTitle, { color: colors.text }]}>Conseil Pomodoro</Text>
            <Text style={[styles.tipsText, { color: colors.textSecondary }]}>
              Concentrez-vous uniquement sur {subject} pendant cette session. Éliminez toutes les distractions !
            </Text>
          </View>
        )}
      </LinearGradient>
    </SafeAreaView>
  )
}

export default StudySessionPage

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(100, 116, 139, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 24,
    color: '#64748b',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  placeholder: {
    width: 40,
  },
  subjectCard: {
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  subjectIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  subjectIcon: {
    fontSize: 32,
  },
  subjectName: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 4,
  },
  sessionDuration: {
    fontSize: 14,
    fontWeight: '600',
  },
  timerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 40,
    position: 'relative',
  },
  timerCircle: {
    width: 280,
    height: 280,
    borderRadius: 140,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  timerInnerCircle: {
    width: 260,
    height: 260,
    borderRadius: 130,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerText: {
    fontSize: 64,
    fontWeight: '900',
    letterSpacing: 2,
  },
  timerLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },
  progressRing: {
    position: 'absolute',
    width: 8,
    height: 280,
    backgroundColor: 'rgba(148, 163, 184, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
    right: -40,
  },
  progressFill: {
    width: '100%',
    position: 'absolute',
    bottom: 0,
    borderRadius: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 32,
  },
  statBox: {
    flex: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  statValue: {
    fontSize: 32,
    fontWeight: '900',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  controlsContainer: {
    marginBottom: 24,
  },
  mainButton: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  mainButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    gap: 12,
  },
  mainButtonIcon: {
    fontSize: 24,
    color: '#ffffff',
  },
  mainButtonText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#ffffff',
  },
  runningControls: {
    flexDirection: 'row',
    gap: 16,
  },
  controlButton: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  controlButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  controlButtonIcon: {
    fontSize: 20,
    color: '#ffffff',
  },
  controlButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  tipsCard: {
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  tipsIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  tipsText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
})
