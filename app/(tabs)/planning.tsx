import React, { useState, useEffect, useRef } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Animated, Dimensions, Alert, Modal, TextInput, KeyboardAvoidingView, Platform, PanResponder } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Link, router } from 'expo-router'
import { useAppTheme } from '../_layout'
import { useUser } from '../../components/UserProvider'

const { width, height } = Dimensions.get('window')

const PlanningPage = () => {
  const { colors, isDarkMode } = useAppTheme()
  const { 
    user, 
    isGuest, 
    tasks, 
    tasksLoading, 
    addTask, 
    toggleTaskComplete,
    deleteTask,
    getTasksByDate,
    studySessions,
    getTotalStudyHours,
    goals,
    goalsLoading,
    addGoal,
    getActiveGoals,
    deleteGoal,
    notes,
    notesLoading,
    addNote,
    updateNote,
    deleteNote
  } = useUser()
  const [selectedDay, setSelectedDay] = useState(new Date().getDay() === 0 ? 6 : new Date().getDay() - 1)
  const [currentTime, setCurrentTime] = useState(new Date())
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(30)).current
  
  // Draggable floating button state
  const pan = useRef(new Animated.ValueXY({ x: width - 84, y: height - 180 })).current
  
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        pan.extractOffset();
      },
      onPanResponderMove: Animated.event(
        [
          null,
          { dx: pan.x, dy: pan.y }
        ],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: () => {
        pan.flattenOffset();
      }
    })
  ).current
  
  // États pour le modal d'ajout de tâche
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [newTask, setNewTask] = useState({
    title: '',
    subject: '',
    taskType: 'Révision',
    time: '',
    duration: '1h',
    priority: 'medium' as 'low' | 'medium' | 'high',
    icon: '📝',
    color: '#60a5fa'
  })

  // États pour le modal de session d'étude
  const [isSessionModalVisible, setIsSessionModalVisible] = useState(false)
  const [sessionConfig, setSessionConfig] = useState({
    subject: '',
    duration: 25,
    icon: '📚',
    color: '#60a5fa'
  })

  // États pour le modal d'objectif
  const [isGoalModalVisible, setIsGoalModalVisible] = useState(false)
  const [isViewGoalsModalVisible, setIsViewGoalsModalVisible] = useState(false)
  const [isNotesModalVisible, setIsNotesModalVisible] = useState(false)
  const [isViewNotesModalVisible, setIsViewNotesModalVisible] = useState(false)
  const [isQuickActionsModalVisible, setIsQuickActionsModalVisible] = useState(false)
  const [goalConfig, setGoalConfig] = useState({
    type: 'taskCompletion' as 'taskCompletion' | 'studyHours',
    target: 20,
    period: 'weekly' as 'daily' | 'weekly' | 'monthly'
  })
  const [currentNote, setCurrentNote] = useState({ title: '', content: '', category: '' })
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null)

  // Subjects based on user's class
  const ns4Subjects = [
    { name: 'Mathématiques', icon: '📐', color: '#3B82F6' },
    { name: 'Philosophie', icon: '💭', color: '#7C3AED' },
    { name: 'Physique', icon: '⚛️', color: '#8B5CF6' },
    { name: 'Chimie', icon: '🧪', color: '#10B981' },
    { name: 'Biologie', icon: '🧬', color: '#059669' },
    { name: 'Géographie', icon: '🌍', color: '#DC2626' },
    { name: 'Histoire', icon: '🏛️', color: '#D97706' },
    { name: 'Anglais', icon: '🇬🇧', color: '#0891B2' },
    { name: 'Économie', icon: '💼', color: '#F59E0B' }
  ]

  const nineAFSubjects = [
    { name: 'Mathématiques', icon: '📐', color: '#3B82F6' },
    { name: 'Physique', icon: '⚛️', color: '#8B5CF6' },
    { name: 'Kreyòl', icon: '🇭🇹', color: '#10B981' },
    { name: 'Sciences Naturelles', icon: '🌿', color: '#059669' },
    { name: 'Français', icon: '📖', color: '#DC2626' },
    { name: 'Sciences Sociales', icon: '🌍', color: '#D97706' },
    { name: 'Espagnol', icon: '🇪🇸', color: '#7C3AED' },
    { name: 'Anglais', icon: '🇺🇸', color: '#0891B2' }
  ]

  const subjects = user?.selectedClass === 'ns4' ? ns4Subjects : nineAFSubjects
  
  const taskTypes = ['Révision', 'Devoir', 'Examen', 'Lecture', 'Projet', 'Autre']
  const timePeriods = [
    '08:00 - 10:00',
    '10:00 - 12:00',
    '12:00 - 14:00',
    '14:00 - 16:00',
    '16:00 - 18:00',
    '18:00 - 20:00',
    '20:00 - 22:00',
    'Toute la journée'
  ]
  const durations = ['30min', '1h', '1h30', '2h', '2h30', '3h', '4h+']

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start()
  }, [])

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])


  // Fonction pour obtenir les jours de la semaine
  const getWeekDays = () => {
    const today = new Date()
    const currentDay = today.getDay()
    const monday = new Date(today)
    monday.setDate(today.getDate() - (currentDay === 0 ? 6 : currentDay - 1))
    
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(monday)
      date.setDate(monday.getDate() + i)
      const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
      return {
        day: dayNames[date.getDay()],
        date: date.getDate().toString(),
        fullDate: date,
        isToday: date.toDateString() === today.toDateString()
      }
    })
  }

  const weekDays = getWeekDays()
  
  // Obtenir les tâches du jour sélectionné
  const selectedDate = weekDays[selectedDay]?.fullDate || new Date()
  const dayTasks = getTasksByDate(selectedDate)
  
  // Utiliser les tâches de la base de données
  const upcomingTasks = dayTasks

  const handleToggleTask = async (taskId: string) => {
    if (isGuest) {
      Alert.alert(
        'Fonctionnalité limitée',
        'Connectez-vous pour sauvegarder vos tâches',
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Se connecter', onPress: () => router.push('/(auth)/login' as any) }
        ]
      )
      return
    }

    try {
      await toggleTaskComplete(taskId)
    } catch (error) {
      // Error handled silently
    }
  }

  const handleDeleteTask = async (taskId: string, taskTitle: string) => {
    if (isGuest) {
      Alert.alert(
        'Fonctionnalité limitée',
        'Connectez-vous pour gérer vos tâches',
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Se connecter', onPress: () => router.push('/(auth)/login' as any) }
        ]
      )
      return
    }

    Alert.alert(
      'Supprimer la tâche',
      `Êtes-vous sûr de vouloir supprimer "${taskTitle}" ?`,
      [
        {
          text: 'Annuler',
          style: 'cancel'
        },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTask(taskId)
              Alert.alert('Succès', 'Tâche supprimée avec succès!')
            } catch (error) {
              Alert.alert('Erreur', 'Impossible de supprimer la tâche')
            }
          }
        }
      ]
    )
  }

  const handleAddTask = async () => {
    if (isGuest) {
      Alert.alert(
        'Fonctionnalité limitée',
        'Connectez-vous pour sauvegarder vos tâches',
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Se connecter', onPress: () => router.push('/(auth)/login' as any) }
        ]
      )
      return
    }

    if (!newTask.subject || !newTask.time) {
      Alert.alert('Erreur', 'Veuillez sélectionner une matière et une période')
      return
    }

    try {
      const selectedDate = weekDays[selectedDay]?.fullDate || new Date()
      const taskTitle = `${newTask.taskType} - ${newTask.subject}`
      
      await addTask({
        title: taskTitle,
        subject: newTask.subject,
        time: newTask.time,
        duration: newTask.duration,
        priority: newTask.priority,
        icon: newTask.icon,
        color: newTask.color,
        date: selectedDate
      })
      
      // Réinitialiser le formulaire et fermer le modal
      setNewTask({
        title: '',
        subject: '',
        taskType: 'Révision',
        time: '',
        duration: '1h',
        priority: 'medium',
        icon: '📝',
        color: '#60a5fa'
      })
      setIsModalVisible(false)
      
      Alert.alert('Succès', 'Tâche ajoutée avec succès!')
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d\'ajouter la tâche')
    }
  }

  const openAddTaskModal = () => {
    if (isGuest) {
      Alert.alert(
        'Fonctionnalité limitée',
        'Connectez-vous pour créer des tâches',
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Se connecter', onPress: () => router.push('/(auth)/login' as any) }
        ]
      )
      return
    }
    setIsModalVisible(true)
  }

  const handleAddGoal = async () => {
    if (isGuest) {
      Alert.alert(
        'Fonctionnalité limitée',
        'Connectez-vous pour créer des objectifs',
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Se connecter', onPress: () => router.push('/(auth)/login' as any) }
        ]
      )
      return
    }

    if (goalConfig.target <= 0) {
      Alert.alert('Erreur', 'Veuillez définir un objectif valide')
      return
    }

    try {
      // Calculer les dates de début et fin selon la période
      const now = new Date()
      let startDate = new Date()
      let endDate = new Date()

      if (goalConfig.period === 'daily') {
        startDate.setHours(0, 0, 0, 0)
        endDate.setHours(23, 59, 59, 999)
      } else if (goalConfig.period === 'weekly') {
        const dayOfWeek = now.getDay()
        const monday = new Date(now)
        monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1))
        monday.setHours(0, 0, 0, 0)
        startDate = monday
        endDate = new Date(monday)
        endDate.setDate(monday.getDate() + 6)
        endDate.setHours(23, 59, 59, 999)
      } else if (goalConfig.period === 'monthly') {
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        startDate.setHours(0, 0, 0, 0)
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
        endDate.setHours(23, 59, 59, 999)
      }

      await addGoal({
        type: goalConfig.type,
        target: goalConfig.target,
        period: goalConfig.period,
        startDate,
        endDate
      })

      // Réinitialiser le formulaire et fermer le modal
      setGoalConfig({
        type: 'taskCompletion',
        target: 20,
        period: 'weekly'
      })
      setIsGoalModalVisible(false)

      Alert.alert('Succès', 'Objectif créé avec succès! 🎯')
    } catch (error) {
      console.error('Erreur lors de la création de l\'objectif:', error)
      Alert.alert('Erreur', `Impossible de créer l'objectif: ${error instanceof Error ? error.message : 'Erreur inconnue'}`)
    }
  }
  
  // Calculer les statistiques
  const completedCount = tasks.filter(t => t.completed).length
  const totalTasks = tasks.length
  const completionPercentage = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0
  
  // Calculer les heures de la semaine depuis les sessions d'étude réelles
  const weekStart = new Date(weekDays[0]?.fullDate || new Date())
  weekStart.setHours(0, 0, 0, 0)
  const weekEnd = new Date(weekDays[6]?.fullDate || new Date())
  weekEnd.setHours(23, 59, 59, 999)
  
  const weekStudyHours = getTotalStudyHours(weekStart, weekEnd)
  
  // Calculer les heures du mois
  const monthStart = new Date()
  monthStart.setDate(1)
  monthStart.setHours(0, 0, 0, 0)
  const monthEnd = new Date()
  monthEnd.setMonth(monthEnd.getMonth() + 1, 0)
  monthEnd.setHours(23, 59, 59, 999)
  
  const monthStudyHours = getTotalStudyHours(monthStart, monthEnd)
  const monthGoal = 40 // Objectif de 40 heures par mois
  const monthProgress = Math.min((monthStudyHours / monthGoal) * 100, 100)

  // Calculer les statistiques avancées
  const todayTasks = getTasksByDate(new Date())
  const todayCompleted = todayTasks.filter(t => t.completed).length
  const todayProgress = todayTasks.length > 0 ? Math.round((todayCompleted / todayTasks.length) * 100) : 0
  
  const avgSessionDuration = studySessions.length > 0 ? Math.round(studySessions.reduce((sum, s) => sum + s.duration, 0) / studySessions.length) : 0
  const activeGoalsCount = getActiveGoals().length
  const completedGoalsCount = goals.filter(g => g.completed).length

  const studyStats = [
    { 
      label: 'Aujourd\'hui', 
      value: `${todayCompleted}/${todayTasks.length}`, 
      progress: todayProgress, 
      icon: '📅', 
      gradient: ['#a78bfa', '#8b5cf6'] as const,
      subtitle: 'tâches complétées'
    },
    { 
      label: 'Cette semaine', 
      value: `${weekStudyHours}h`, 
      progress: Math.min((weekStudyHours / 20) * 100, 100), 
      icon: '⏱️', 
      gradient: ['#93c5fd', '#60a5fa'] as const,
      subtitle: `${studySessions.filter(s => {
        const sessionDate = new Date(s.date)
        return sessionDate >= weekStart && sessionDate <= weekEnd
      }).length} sessions`
    },
    { 
      label: 'Objectifs', 
      value: `${completedGoalsCount}/${goals.length}`, 
      progress: goals.length > 0 ? Math.round((completedGoalsCount / goals.length) * 100) : 0, 
      icon: '🎯', 
      gradient: ['#fcd34d', '#f59e0b'] as const,
      subtitle: `${activeGoalsCount} actifs`
    },
  ]

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
        {/* Header with Gradient */}
        <LinearGradient
          colors={isDarkMode ? ['#6366f1', '#4f46e5', '#4338ca'] : ['#a5b4fc', '#818cf8', '#6366f1']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            <View style={styles.headerLeft}>
              <Text style={styles.headerTitle}>Planning</Text>
              <Text style={styles.headerSubtitle}>Organisez votre temps d'étude</Text>
            </View>
            <View style={styles.timeIndicator}>
              <Text style={styles.timeText}>
                {currentTime.toLocaleTimeString('fr-FR', { 
                  hour: '2-digit', 
                  minute: '2-digit',
                  hour12: false 
                })}
              </Text>
              <Text style={styles.dateText}>
                {currentTime.toLocaleDateString('fr-FR', { 
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short'
                })}
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Study Stats */}
        <Animated.View 
          style={[
            styles.statsContainer,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
          ]}
        >
          {studyStats.map((stat, index) => (
            <TouchableOpacity
              key={index}
              activeOpacity={0.8}
              style={[styles.statCard, { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }]}
            >
              <LinearGradient
                colors={stat.gradient}
                style={styles.statIconGradient}
              >
                <Text style={styles.statIcon}>{stat.icon}</Text>
              </LinearGradient>
              <Text style={[styles.statValue, { color: colors.text }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{stat.label}</Text>
              <Text style={[styles.statSubtitle, { color: colors.textSecondary }]}>{stat.subtitle}</Text>
              {/* Progress Bar */}
              <View style={[styles.progressBarContainer, { backgroundColor: isDarkMode ? '#334155' : '#e2e8f0' }]}>
                <View style={[styles.progressBar, { width: `${stat.progress}%`, backgroundColor: stat.gradient[1] }]} />
              </View>
            </TouchableOpacity>
          ))}
        </Animated.View>


        {/* Calendar Week View */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Cette semaine</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.weekScroll} contentContainerStyle={styles.weekScrollContent}>
          {weekDays.map((day, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => setSelectedDay(index)}
              style={[
                styles.dayCard,
                { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' },
                selectedDay === index && [styles.dayCardSelected, { backgroundColor: isDarkMode ? '#a78bfa' : '#c7d2fe' }],
                day.isToday && { borderWidth: 2, borderColor: isDarkMode ? '#a78bfa' : '#c7d2fe' },
              ]}
              activeOpacity={0.8}
            >
              <Text style={[styles.dayLabel, { color: colors.textSecondary }, selectedDay === index && styles.dayLabelSelected]}>{day.day}</Text>
              <Text style={[styles.dayDate, { color: colors.text }, selectedDay === index && styles.dayDateSelected]}>{day.date}</Text>
              {day.isToday && <View style={styles.todayDot} />}
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Upcoming Tasks */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleContainer}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Tâches à venir</Text>
            <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
              {tasks.length} total • {upcomingTasks.length} aujourd'hui
            </Text>
          </View>
          <TouchableOpacity 
            onPress={openAddTaskModal}
            style={styles.addButtonContainer}
          >
            <Text style={[styles.addButton, { color: isDarkMode ? '#818cf8' : '#6366f1' }]}>+ Ajouter</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tasksContainer}>
          {tasksLoading ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>⏳</Text>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>Chargement des tâches...</Text>
            </View>
          ) : upcomingTasks.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📝</Text>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                {isGuest ? 'Mode invité - Connectez-vous' : 'Aucune tâche pour ce jour'}
              </Text>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                {isGuest 
                  ? 'Connectez-vous pour voir et créer des tâches'
                  : `Utilisateur: ${user?.uid || 'Non connecté'}\nAppuyez sur + pour ajouter une tâche`
                }
              </Text>
            </View>
          ) : (
            upcomingTasks.map((task, index) => (
            <View
              key={task.id}
              style={[styles.taskCard, { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }]}
            >
              <View style={[styles.taskColorBar, { backgroundColor: task.color }]} />
              
              <Text style={styles.taskIcon}>{task.icon}</Text>
              
              <View style={styles.taskContent}>
                <Text style={[
                  styles.taskTitle, 
                  { color: colors.text },
                  task.completed && styles.completedTaskText
                ]}>{task.title}</Text>
                <View style={styles.taskMeta}>
                  <Text style={[styles.taskTime, { color: colors.textSecondary }]}>🕐 {task.time}</Text>
                  <View style={[styles.priorityBadge, { 
                    backgroundColor: task.priority === 'high' ? '#fee2e2' : task.priority === 'medium' ? '#fef3c7' : '#dbeafe'
                  }]}>
                    <Text style={[styles.priorityText, {
                      color: task.priority === 'high' ? '#dc2626' : task.priority === 'medium' ? '#d97706' : '#2563eb'
                    }]}>{task.priority === 'high' ? 'Urgent' : task.priority === 'medium' ? 'Moyen' : 'Faible'}</Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.taskActions}>
                <TouchableOpacity 
                  style={styles.taskCheckbox}
                  onPress={() => task.id && handleToggleTask(task.id)}
                  activeOpacity={0.7}
                >
                  <View style={[
                    styles.checkbox, 
                    { borderColor: task.color },
                    task.completed && { backgroundColor: task.color }
                  ]}>
                    {task.completed && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </View>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.deleteButton}
                  onPress={() => task.id && handleDeleteTask(task.id, task.title)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.deleteIcon}>🗑️</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Actions rapides</Text>
        </View>

        <View style={styles.actionsGrid}>
          <TouchableOpacity 
            style={[styles.actionCard, { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }]}
            activeOpacity={0.7}
            onPress={() => {
              if (isGuest) {
                Alert.alert(
                  'Fonctionnalité limitée',
                  'Connectez-vous pour créer des sessions d\'étude',
                  [
                    { text: 'Annuler', style: 'cancel' },
                    { text: 'Se connecter', onPress: () => router.push('/(auth)/login' as any) }
                  ]
                )
                return
              }
              setIsSessionModalVisible(true)
            }}
          >
            <LinearGradient
              colors={['#93c5fd', '#60a5fa']}
              style={styles.actionIconContainer}
            >
              <Text style={styles.actionIcon}>📚</Text>
            </LinearGradient>
            <Text style={[styles.actionTitle, { color: colors.text }]}>Nouvelle session</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionCard, { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }]}
            activeOpacity={0.7}
            onPress={() => {
              if (isGuest) {
                Alert.alert(
                  'Fonctionnalité limitée',
                  'Connectez-vous pour voir vos notes',
                  [
                    { text: 'Annuler', style: 'cancel' },
                    { text: 'Se connecter', onPress: () => router.push('/(auth)/login' as any) }
                  ]
                )
                return
              }
              setIsViewNotesModalVisible(true)
            }}
          >
            <LinearGradient
              colors={['#c4b5fd', '#a78bfa']}
              style={styles.actionIconContainer}
            >
              <Text style={styles.actionIcon}>📝</Text>
            </LinearGradient>
            <Text style={[styles.actionTitle, { color: colors.text }]}>Notes</Text>
          </TouchableOpacity>
        </View>

        {/* Nouvelle section pour voir les objectifs et stats */}
        <View style={styles.actionsGrid}>
          <TouchableOpacity 
            style={[styles.actionCard, { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }]}
            activeOpacity={0.7}
            onPress={() => {
              if (isGuest) {
                Alert.alert(
                  'Fonctionnalité limitée',
                  'Connectez-vous pour voir vos objectifs',
                  [
                    { text: 'Annuler', style: 'cancel' },
                    { text: 'Se connecter', onPress: () => router.push('/(auth)/login' as any) }
                  ]
                )
                return
              }
              setIsViewGoalsModalVisible(true)
            }}
          >
            <LinearGradient
              colors={['#fbbf24', '#f59e0b']}
              style={styles.actionIconContainer}
            >
              <Text style={styles.actionIcon}>🎯</Text>
            </LinearGradient>
            <Text style={[styles.actionTitle, { color: colors.text }]}>Mes objectifs</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.enhancedStatsCard, { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }]}
            activeOpacity={0.7}
            onPress={() => {
              // Enhanced statistics display
              const totalSessions = studySessions.length
              const weekSessions = studySessions.filter(s => {
                const sessionDate = new Date(s.date)
                return sessionDate >= weekStart && sessionDate <= weekEnd
              }).length

              const todayTasks = getTasksByDate(new Date()).length
              const todayCompleted = getTasksByDate(new Date()).filter(t => t.completed).length
              const todayProgress = todayTasks > 0 ? Math.round((todayCompleted / todayTasks) * 100) : 0

              const avgSessionDuration = totalSessions > 0 ? Math.round(studySessions.reduce((sum, s) => sum + s.duration, 0) / totalSessions) : 0
              
              Alert.alert(
                '📊 Statistiques Détaillées',
                `🎯 Aujourd'hui:\n` +
                `• Tâches: ${todayCompleted}/${todayTasks} (${todayProgress}%)\n` +
                `• Progression quotidienne\n\n` +
                `📚 Sessions d'étude:\n` +
                `• Cette semaine: ${weekStudyHours}h (${weekSessions} sessions)\n` +
                `• Ce mois: ${monthStudyHours}h (${totalSessions} sessions)\n` +
                `• Durée moyenne: ${avgSessionDuration} min\n\n` +
                `✅ Performance globale:\n` +
                `• Tâches totales: ${tasks.length}\n` +
                `• Taux de réussite: ${completionPercentage}%\n` +
                `• Objectifs actifs: ${getActiveGoals().length}`,
                [
                  { text: 'Fermer', style: 'cancel' },
                  { 
                    text: 'Créer objectif', 
                    onPress: () => setIsGoalModalVisible(true)
                  },
                  { 
                    text: 'Nouvelle session', 
                    onPress: () => setIsSessionModalVisible(true)
                  }
                ]
              )
            }}
          >
            <View style={styles.enhancedStatsHeader}>
              <LinearGradient
                colors={['#86efac', '#4ade80']}
                style={styles.enhancedStatsIconContainer}
              >
                <Text style={styles.enhancedStatsIcon}>📊</Text>
              </LinearGradient>
              <View style={styles.enhancedStatsInfo}>
                <Text 
                  style={[styles.enhancedStatsTitle, { color: colors.text }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit={true}
                  minimumFontScale={0.8}
                >
                  Statistiques
                </Text>
                <Text 
                  style={[styles.enhancedStatsSubtitle, { color: colors.textSecondary }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit={true}
                  minimumFontScale={0.8}
                >
                  {completionPercentage}% de réussite
                </Text>
              </View>
            </View>
            <View style={styles.enhancedStatsMetrics}>
              <View style={styles.enhancedStatsMetric}>
                <Text style={[styles.enhancedStatsMetricValue, { color: colors.text }]}>{weekStudyHours}h</Text>
                <Text 
                  style={[styles.enhancedStatsMetricLabel, { color: colors.textSecondary }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit={true}
                  minimumFontScale={0.7}
                >
                  Cette semaine
                </Text>
              </View>
              <View style={styles.enhancedStatsMetric}>
                <Text style={[styles.enhancedStatsMetricValue, { color: colors.text }]}>{completedCount}</Text>
                <Text 
                  style={[styles.enhancedStatsMetricLabel, { color: colors.textSecondary }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit={true}
                  minimumFontScale={0.7}
                >
                  Tâches faites
                </Text>
              </View>
              <View style={styles.enhancedStatsMetric}>
                <Text style={[styles.enhancedStatsMetricValue, { color: colors.text }]}>{getActiveGoals().length}</Text>
                <Text 
                  style={[styles.enhancedStatsMetricLabel, { color: colors.textSecondary }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit={true}
                  minimumFontScale={0.7}
                >
                  Objectifs actifs
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
      
      {/* Draggable Floating Add Button */}
      <Animated.View
        style={[
          styles.floatingButton,
          {
            transform: [
              { translateX: pan.x },
              { translateY: pan.y }
            ]
          }
        ]}
        {...panResponder.panHandlers}
      >
        <TouchableOpacity 
          activeOpacity={0.9}
          onPress={() => setIsQuickActionsModalVisible(true)}
          style={styles.floatingButtonTouch}
        >
          <LinearGradient
            colors={isDarkMode ? ['#a78bfa', '#8b5cf6'] : ['#c7d2fe', '#a78bfa']}
            style={styles.floatingButtonGradient}
          >
            <Text style={styles.floatingButtonText}>+</Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      {/* Modal d'ajout de tâche */}
      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <TouchableOpacity 
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setIsModalVisible(false)}
          />
          
          <View style={[styles.modalContent, { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Nouvelle tâche</Text>
              <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                <Text style={[styles.modalClose, { color: colors.textSecondary }]}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Type de tâche */}
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>Type de tâche *</Text>
                <View style={styles.optionsContainer}>
                  {taskTypes.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.optionButton,
                        { backgroundColor: isDarkMode ? '#334155' : '#f1f5f9' },
                        newTask.taskType === type && { backgroundColor: '#a78bfa' }
                      ]}
                      onPress={() => setNewTask({ ...newTask, taskType: type })}
                    >
                      <Text style={[
                        styles.optionText,
                        { color: colors.text },
                        newTask.taskType === type && { color: '#ffffff', fontWeight: '700' }
                      ]}>
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Matière */}
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>Matière *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.subjectsContainer}>
                    {subjects.map((subject) => (
                      <TouchableOpacity
                        key={subject.name}
                        style={[
                          styles.subjectButton,
                          { backgroundColor: isDarkMode ? '#334155' : '#f1f5f9' },
                          newTask.subject === subject.name && { 
                            backgroundColor: subject.color,
                            borderWidth: 2,
                            borderColor: '#ffffff'
                          }
                        ]}
                        onPress={() => setNewTask({ 
                          ...newTask, 
                          subject: subject.name,
                          icon: subject.icon,
                          color: subject.color
                        })}
                      >
                        <Text style={styles.subjectIcon}>{subject.icon}</Text>
                        <Text style={[
                          styles.subjectText,
                          { color: colors.text },
                          newTask.subject === subject.name && { color: '#ffffff', fontWeight: '700' }
                        ]}>
                          {subject.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              {/* Période */}
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>Période *</Text>
                <View style={styles.optionsContainer}>
                  {timePeriods.map((period) => (
                    <TouchableOpacity
                      key={period}
                      style={[
                        styles.optionButton,
                        { backgroundColor: isDarkMode ? '#334155' : '#f1f5f9' },
                        newTask.time === period && { backgroundColor: '#a78bfa' }
                      ]}
                      onPress={() => setNewTask({ ...newTask, time: period })}
                    >
                      <Text style={[
                        styles.optionText,
                        { color: colors.text },
                        newTask.time === period && { color: '#ffffff', fontWeight: '700' }
                      ]}>
                        {period}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Durée */}
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>Durée estimée</Text>
                <View style={styles.optionsContainer}>
                  {durations.map((dur) => (
                    <TouchableOpacity
                      key={dur}
                      style={[
                        styles.durationButton,
                        { backgroundColor: isDarkMode ? '#334155' : '#f1f5f9' },
                        newTask.duration === dur && { backgroundColor: '#a78bfa' }
                      ]}
                      onPress={() => setNewTask({ ...newTask, duration: dur })}
                    >
                      <Text style={[
                        styles.optionText,
                        { color: colors.text },
                        newTask.duration === dur && { color: '#ffffff', fontWeight: '700' }
                      ]}>
                        {dur}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Priorité */}
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>Priorité</Text>
                <View style={styles.priorityContainer}>
                  {(['low', 'medium', 'high'] as const).map((priority) => (
                    <TouchableOpacity
                      key={priority}
                      style={[
                        styles.priorityButton,
                        { backgroundColor: isDarkMode ? '#334155' : '#f1f5f9' },
                        newTask.priority === priority && styles.priorityButtonActive
                      ]}
                      onPress={() => setNewTask({ ...newTask, priority })}
                    >
                      <Text style={[
                        styles.priorityButtonText,
                        { color: colors.text },
                        newTask.priority === priority && styles.priorityButtonTextActive
                      ]}>
                        {priority === 'low' ? '🟢 Faible' : priority === 'medium' ? '🟡 Moyen' : '🔴 Urgent'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </ScrollView>

            {/* Boutons d'action */}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton, { backgroundColor: isDarkMode ? '#334155' : '#e2e8f0' }]}
                onPress={() => setIsModalVisible(false)}
              >
                <Text style={[styles.cancelButtonText, { color: colors.text }]}>Annuler</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.modalButton}
                onPress={handleAddTask}
              >
                <LinearGradient
                  colors={['#a78bfa', '#8b5cf6']}
                  style={styles.addButtonGradient}
                >
                  <Text style={styles.addButtonText}>Ajouter</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal de configuration de session d'étude */}
      <Modal
        visible={isSessionModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsSessionModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity 
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setIsSessionModalVisible(false)}
          />
          
          <View style={[styles.modalContent, { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Nouvelle session d'étude</Text>
              <TouchableOpacity onPress={() => setIsSessionModalVisible(false)}>
                <Text style={[styles.modalClose, { color: colors.textSecondary }]}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Matière */}
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>Matière *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.subjectsContainer}>
                    {subjects.map((subject) => (
                      <TouchableOpacity
                        key={subject.name}
                        style={[
                          styles.subjectButton,
                          { backgroundColor: isDarkMode ? '#334155' : '#f1f5f9' },
                          sessionConfig.subject === subject.name && { 
                            backgroundColor: subject.color,
                            borderWidth: 2,
                            borderColor: '#ffffff'
                          }
                        ]}
                        onPress={() => setSessionConfig({ 
                          ...sessionConfig, 
                          subject: subject.name,
                          icon: subject.icon,
                          color: subject.color
                        })}
                      >
                        <Text style={styles.subjectIcon}>{subject.icon}</Text>
                        <Text style={[
                          styles.subjectText,
                          { color: colors.text },
                          sessionConfig.subject === subject.name && { color: '#ffffff', fontWeight: '700' }
                        ]}>
                          {subject.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              {/* Durée */}
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>Durée de la session</Text>
                <View style={styles.optionsContainer}>
                  {[0.5, 15, 25, 30, 45, 60, 90].map((mins) => (
                    <TouchableOpacity
                      key={mins}
                      style={[
                        styles.durationButton,
                        { backgroundColor: isDarkMode ? '#334155' : '#f1f5f9' },
                        sessionConfig.duration === mins && { backgroundColor: '#60a5fa' }
                      ]}
                      onPress={() => setSessionConfig({ ...sessionConfig, duration: mins })}
                    >
                      <Text style={[
                        styles.optionText,
                        { color: colors.text },
                        sessionConfig.duration === mins && { color: '#ffffff', fontWeight: '700' }
                      ]}>
                        {mins === 0.5 ? 'Test (30s)' : `${mins} min`}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Info Pomodoro */}
              <View style={[styles.tipsCard, { backgroundColor: isDarkMode ? '#0f172a' : '#f8fafc', marginTop: 16 }]}>
                <Text style={styles.tipsIcon}>💡</Text>
                <Text style={[styles.tipsTitle, { color: colors.text }]}>Technique Pomodoro</Text>
                <Text style={[styles.tipsText, { color: colors.textSecondary }]}>
                  La technique Pomodoro recommande des sessions de 25 minutes suivies de pauses de 5 minutes pour une concentration optimale.
                </Text>
              </View>
            </ScrollView>

            {/* Boutons d'action */}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton, { backgroundColor: isDarkMode ? '#334155' : '#e2e8f0' }]}
                onPress={() => setIsSessionModalVisible(false)}
              >
                <Text style={[styles.cancelButtonText, { color: colors.text }]}>Annuler</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => {
                  if (!sessionConfig.subject) {
                    Alert.alert('Erreur', 'Veuillez sélectionner une matière')
                    return
                  }
                  
                  setIsSessionModalVisible(false)
                  
                  // Naviguer vers l'écran de session avec les paramètres
                  router.push({
                    pathname: '/study-session',
                    params: {
                      subject: sessionConfig.subject,
                      duration: sessionConfig.duration.toString(),
                      icon: sessionConfig.icon,
                      color: sessionConfig.color
                    }
                  } as any)
                }}
              >
                <LinearGradient
                  colors={['#60a5fa', '#3b82f6']}
                  style={styles.addButtonGradient}
                >
                  <Text style={styles.addButtonText}>Démarrer</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de visualisation des objectifs */}
      <Modal
        visible={isViewGoalsModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsViewGoalsModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity 
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setIsViewGoalsModalVisible(false)}
          />
          
          <View style={[styles.modalContent, { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Mes Objectifs 🎯</Text>
              <TouchableOpacity onPress={() => setIsViewGoalsModalVisible(false)}>
                <Text style={[styles.modalClose, { color: colors.textSecondary }]}>✕</Text>
              </TouchableOpacity>
            </View>

            {goalsLoading ? (
              <View style={styles.emptyGoalsState}>
                <Text style={styles.emptyGoalsIcon}>⏳</Text>
                <Text style={[styles.emptyGoalsTitle, { color: colors.text }]}>Chargement des objectifs...</Text>
              </View>
            ) : goals.length === 0 ? (
              <View style={styles.emptyGoalsState}>
                <Text style={styles.emptyGoalsIcon}>🎯</Text>
                <Text style={[styles.emptyGoalsTitle, { color: colors.text }]}>Aucun objectif créé</Text>
                <Text style={[styles.emptyGoalsSubtitle, { color: colors.textSecondary }]}>
                  Commencez par créer votre premier objectif pour suivre vos progrès !
                </Text>
                <TouchableOpacity 
                  style={[styles.createGoalButton, { backgroundColor: isDarkMode ? '#a78bfa' : '#6366f1' }]}
                  onPress={() => {
                    setIsViewGoalsModalVisible(false)
                    setIsGoalModalVisible(true)
                  }}
                >
                  <Text style={styles.createGoalButtonText}>Créer un objectif</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Résumé des objectifs */}
                <View style={[styles.goalsSummaryCard, { backgroundColor: isDarkMode ? '#0f172a' : '#f8fafc' }]}>
                  <Text style={[styles.goalsSummaryTitle, { color: colors.text }]}>📈 Résumé</Text>
                  <View style={styles.goalsSummaryStats}>
                    <View style={styles.goalsSummaryStatItem}>
                      <Text style={[styles.goalsSummaryStatValue, { color: '#4ade80' }]}>{goals.filter(g => g.completed).length}</Text>
                      <Text style={[styles.goalsSummaryStatLabel, { color: colors.textSecondary }]}>Complétés</Text>
                    </View>
                    <View style={styles.goalsSummaryStatItem}>
                      <Text style={[styles.goalsSummaryStatValue, { color: '#a78bfa' }]}>{getActiveGoals().length}</Text>
                      <Text style={[styles.goalsSummaryStatLabel, { color: colors.textSecondary }]}>Actifs</Text>
                    </View>
                    <View style={styles.goalsSummaryStatItem}>
                      <Text style={[styles.goalsSummaryStatValue, { color: '#f59e0b' }]}>{goals.filter(g => new Date(g.endDate) < new Date() && !g.completed).length}</Text>
                      <Text style={[styles.goalsSummaryStatLabel, { color: colors.textSecondary }]}>Expirés</Text>
                    </View>
                  </View>
                </View>

                {/* Liste des objectifs */}
                <View style={styles.goalsListContainer}>
                  {goals.map((goal) => {
                    const progressPercentage = Math.min((goal.progress / goal.target) * 100, 100)
                    const isCompleted = goal.completed
                    const isExpired = new Date(goal.endDate) < new Date() && !goal.completed
                    const isActive = !isCompleted && !isExpired
                    
                    return (
                      <View
                        key={goal.id}
                        style={[
                          styles.goalListCard,
                          { backgroundColor: isDarkMode ? '#334155' : '#ffffff' },
                          isCompleted && { borderLeftColor: '#4ade80', borderLeftWidth: 4 },
                          isExpired && { borderLeftColor: '#ef4444', borderLeftWidth: 4 },
                          isActive && { borderLeftColor: '#a78bfa', borderLeftWidth: 4 }
                        ]}
                      >
                        <View style={styles.goalListHeader}>
                          <View style={styles.goalListTitleContainer}>
                            <Text style={styles.goalListIcon}>
                              {goal.type === 'taskCompletion' ? '✅' : '⏱️'}
                            </Text>
                            <Text style={[styles.goalListTitle, { color: colors.text }]}>
                              {goal.type === 'taskCompletion' ? 'Tâches complétées' : 'Heures d\'étude'}
                            </Text>
                          </View>
                          <View style={styles.goalListActions}>
                            <View style={[
                              styles.goalStatusBadge,
                              { backgroundColor: isCompleted ? '#4ade80' : isExpired ? '#ef4444' : '#a78bfa' }
                            ]}>
                              <Text style={styles.goalStatusText}>
                                {isCompleted ? 'Complété' : isExpired ? 'Expiré' : 'En cours'}
                              </Text>
                            </View>
                            <TouchableOpacity 
                              style={styles.goalDeleteButton}
                              onPress={() => {
                                Alert.alert(
                                  'Supprimer l\'objectif',
                                  `Êtes-vous sûr de vouloir supprimer cet objectif ?\n\n${goal.type === 'taskCompletion' ? 'Tâches complétées' : 'Heures d\'étude'} - ${goal.period === 'daily' ? 'Quotidien' : goal.period === 'weekly' ? 'Hebdomadaire' : 'Mensuel'}`,
                                  [
                                    {
                                      text: 'Annuler',
                                      style: 'cancel'
                                    },
                                    {
                                      text: 'Supprimer',
                                      style: 'destructive',
                                      onPress: async () => {
                                        try {
                                          if (goal.id) {
                                            await deleteGoal(goal.id)
                                            Alert.alert('Succès', 'Objectif supprimé avec succès!')
                                          }
                                        } catch (error) {
                                          Alert.alert('Erreur', 'Impossible de supprimer l\'objectif')
                                        }
                                      }
                                    }
                                  ]
                                )
                              }}
                              activeOpacity={0.7}
                            >
                              <Text style={styles.goalDeleteIcon}>🗑️</Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                        
                        <Text style={[styles.goalListProgress, { color: colors.text }]}>
                          {goal.progress} / {goal.target} {goal.type === 'taskCompletion' ? 'tâches' : 'heures'}
                        </Text>
                        
                        <View style={[styles.goalListProgressBar, { backgroundColor: isDarkMode ? '#1e293b' : '#e2e8f0' }]}>
                          <LinearGradient
                            colors={isCompleted ? ['#4ade80', '#22c55e'] : isExpired ? ['#ef4444', '#dc2626'] : ['#a78bfa', '#8b5cf6']}
                            style={[styles.goalListProgressFill, { width: `${progressPercentage}%` }]}
                          />
                        </View>
                        
                        <View style={styles.goalListMeta}>
                          <Text style={[styles.goalListPeriod, { color: colors.textSecondary }]}>
                            {goal.period === 'daily' ? '📅 Quotidien' : goal.period === 'weekly' ? '📆 Hebdomadaire' : '🗓️ Mensuel'}
                          </Text>
                          <Text style={[styles.goalListPercentage, { color: colors.textSecondary }]}>
                            {Math.round(progressPercentage)}%
                          </Text>
                        </View>
                      </View>
                    )
                  })}
                </View>
              </ScrollView>
            )}

            {/* Boutons d'action */}
            <View style={styles.goalsModalActions}>
              {/* Première ligne - Fermer */}
              <TouchableOpacity
                style={[styles.goalsModalButtonFull, styles.cancelButton, { backgroundColor: isDarkMode ? '#334155' : '#e2e8f0' }]}
                onPress={() => setIsViewGoalsModalVisible(false)}
              >
                <Text style={[styles.cancelButtonText, { color: colors.text }]}>Fermer</Text>
              </TouchableOpacity>
              
              {/* Deuxième ligne - Actions principales */}
              <View style={styles.goalsModalActionsRow}>
                {goals.length > 0 && (
                  <TouchableOpacity
                    style={[styles.goalsModalButton, styles.deleteAllButton]}
                    onPress={() => {
                      Alert.alert(
                        'Supprimer tous les objectifs',
                        `Êtes-vous sûr de vouloir supprimer TOUS vos objectifs ?\n\nCette action est irréversible et supprimera ${goals.length} objectif${goals.length > 1 ? 's' : ''}.`,
                        [
                          {
                            text: 'Annuler',
                            style: 'cancel'
                          },
                          {
                            text: 'Tout supprimer',
                            style: 'destructive',
                            onPress: async () => {
                              try {
                                const deletePromises = goals.map(goal => 
                                  goal.id ? deleteGoal(goal.id) : Promise.resolve()
                                );
                                await Promise.all(deletePromises);
                                Alert.alert('Succès', 'Tous les objectifs ont été supprimés!');
                                setIsViewGoalsModalVisible(false);
                              } catch (error) {
                                Alert.alert('Erreur', 'Impossible de supprimer tous les objectifs');
                              }
                            }
                          }
                        ]
                      )
                    }}
                  >
                    <Text style={styles.deleteAllButtonText}>Tout supprimer</Text>
                  </TouchableOpacity>
                )}
                
                <TouchableOpacity
                  style={[styles.goalsModalButton, { flex: 1 }]}
                  onPress={() => {
                    setIsViewGoalsModalVisible(false)
                    setIsNotesModalVisible(true)
                  }}
                >
                  <LinearGradient
                    colors={['#a78bfa', '#8b5cf6']}
                    style={styles.addButtonGradient}
                  >
                    <Text style={styles.addButtonText}>Notes</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de création d'objectif */}
      <Modal
        visible={isGoalModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsGoalModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity 
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setIsGoalModalVisible(false)}
          />
          
          <View style={[styles.modalContent, { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Nouvel objectif 🎯</Text>
              <TouchableOpacity onPress={() => setIsGoalModalVisible(false)}>
                <Text style={[styles.modalClose, { color: colors.textSecondary }]}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Type d'objectif */}
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>Type d'objectif *</Text>
                <View style={styles.optionsContainer}>
                  <TouchableOpacity
                    style={[
                      styles.optionButton,
                      { backgroundColor: isDarkMode ? '#334155' : '#f1f5f9' },
                      goalConfig.type === 'taskCompletion' && { backgroundColor: '#a78bfa' }
                    ]}
                    onPress={() => setGoalConfig({ ...goalConfig, type: 'taskCompletion', target: 20 })}
                  >
                    <Text style={[
                      styles.optionText,
                      { color: colors.text },
                      goalConfig.type === 'taskCompletion' && { color: '#ffffff', fontWeight: '700' }
                    ]}>
                      ✅ Tâches complétées
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.optionButton,
                      { backgroundColor: isDarkMode ? '#334155' : '#f1f5f9' },
                      goalConfig.type === 'studyHours' && { backgroundColor: '#a78bfa' }
                    ]}
                    onPress={() => setGoalConfig({ ...goalConfig, type: 'studyHours', target: 10 })}
                  >
                    <Text style={[
                      styles.optionText,
                      { color: colors.text },
                      goalConfig.type === 'studyHours' && { color: '#ffffff', fontWeight: '700' }
                    ]}>
                      ⏱️ Heures d'étude
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Période */}
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>Période *</Text>
                <View style={styles.optionsContainer}>
                  {(['daily', 'weekly', 'monthly'] as const).map((period) => (
                    <TouchableOpacity
                      key={period}
                      style={[
                        styles.optionButton,
                        { backgroundColor: isDarkMode ? '#334155' : '#f1f5f9' },
                        goalConfig.period === period && { backgroundColor: '#a78bfa' }
                      ]}
                      onPress={() => setGoalConfig({ ...goalConfig, period })}
                    >
                      <Text style={[
                        styles.optionText,
                        { color: colors.text },
                        goalConfig.period === period && { color: '#ffffff', fontWeight: '700' }
                      ]}>
                        {period === 'daily' ? '📅 Aujourd\'hui' : period === 'weekly' ? '📆 Cette semaine' : '🗓️ Ce mois'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Objectif cible */}
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>
                  Objectif: {goalConfig.target} {goalConfig.type === 'taskCompletion' ? 'tâches' : 'heures'}
                </Text>
                <View style={styles.optionsContainer}>
                  {goalConfig.type === 'taskCompletion' 
                    ? [5, 10, 15, 20, 25, 30, 40, 50].map((num) => (
                        <TouchableOpacity
                          key={num}
                          style={[
                            styles.durationButton,
                            { backgroundColor: isDarkMode ? '#334155' : '#f1f5f9' },
                            goalConfig.target === num && { backgroundColor: '#a78bfa' }
                          ]}
                          onPress={() => setGoalConfig({ ...goalConfig, target: num })}
                        >
                          <Text style={[
                            styles.optionText,
                            { color: colors.text },
                            goalConfig.target === num && { color: '#ffffff', fontWeight: '700' }
                          ]}>
                            {num}
                          </Text>
                        </TouchableOpacity>
                      ))
                    : [5, 10, 15, 20, 25, 30, 40, 50].map((num) => (
                        <TouchableOpacity
                          key={num}
                          style={[
                            styles.durationButton,
                            { backgroundColor: isDarkMode ? '#334155' : '#f1f5f9' },
                            goalConfig.target === num && { backgroundColor: '#a78bfa' }
                          ]}
                          onPress={() => setGoalConfig({ ...goalConfig, target: num })}
                        >
                          <Text style={[
                            styles.optionText,
                            { color: colors.text },
                            goalConfig.target === num && { color: '#ffffff', fontWeight: '700' }
                          ]}>
                            {num}h
                          </Text>
                        </TouchableOpacity>
                      ))
                  }
                </View>
              </View>

              {/* Info */}
              <View style={[styles.tipsCard, { backgroundColor: isDarkMode ? '#0f172a' : '#f8fafc', marginTop: 16 }]}>
                <Text style={styles.tipsIcon}>💡</Text>
                <Text style={[styles.tipsTitle, { color: colors.text }]}>Conseil</Text>
                <Text style={[styles.tipsText, { color: colors.textSecondary }]}>
                  {goalConfig.type === 'taskCompletion' 
                    ? 'Votre progression sera automatiquement mise à jour chaque fois que vous complétez une tâche. Restez motivé!' 
                    : 'Vos heures d\'étude seront comptabilisées automatiquement à partir de vos sessions d\'étude complétées.'}
                </Text>
              </View>
            </ScrollView>

            {/* Boutons d'action */}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton, { backgroundColor: isDarkMode ? '#334155' : '#e2e8f0' }]}
                onPress={() => setIsGoalModalVisible(false)}
              >
                <Text style={[styles.cancelButtonText, { color: colors.text }]}>Annuler</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.modalButton}
                onPress={handleAddGoal}
              >
                <LinearGradient
                  colors={['#a78bfa', '#8b5cf6']}
                  style={styles.addButtonGradient}
                >
                  <Text style={styles.addButtonText}>Créer l'objectif</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de sélection d'actions rapides */}
      <Modal
        visible={isQuickActionsModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setIsQuickActionsModalVisible(false)}
      >
        <View style={styles.quickActionsModalContainer}>
          <TouchableOpacity 
            style={styles.quickActionsOverlay}
            activeOpacity={1}
            onPress={() => setIsQuickActionsModalVisible(false)}
          />
          
          <View style={[styles.quickActionsContent, { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }]}>
            <View style={styles.quickActionsHeader}>
              <Text style={[styles.quickActionsTitle, { color: colors.text }]}>Créer</Text>
            </View>

            <View style={styles.quickActionsGrid}>
              {/* Nouvelle Tâche */}
              <TouchableOpacity
                style={[styles.quickActionCard, { backgroundColor: isDarkMode ? '#334155' : '#f8fafc' }]}
                onPress={() => {
                  setIsQuickActionsModalVisible(false)
                  if (isGuest) {
                    Alert.alert(
                      'Fonctionnalité limitée',
                      'Connectez-vous pour créer des tâches',
                      [
                        { text: 'Annuler', style: 'cancel' },
                        { text: 'Se connecter', onPress: () => router.push('/(auth)/login' as any) }
                      ]
                    )
                    return
                  }
                  // Utiliser la même fonction que le bouton + Ajouter
                  openAddTaskModal()
                }}
              >
                <LinearGradient
                  colors={['#60a5fa', '#3b82f6']}
                  style={styles.quickActionIconContainer}
                >
                  <Text style={styles.quickActionIcon}>📋</Text>
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.quickActionTitle, { color: colors.text }]}>Nouvelle Tâche</Text>
                </View>
              </TouchableOpacity>

              {/* Nouvelle Note */}
              <TouchableOpacity
                style={[styles.quickActionCard, { backgroundColor: isDarkMode ? '#334155' : '#f8fafc' }]}
                onPress={() => {
                  setIsQuickActionsModalVisible(false)
                  if (isGuest) {
                    Alert.alert(
                      'Fonctionnalité limitée',
                      'Connectez-vous pour créer et gérer vos notes',
                      [
                        { text: 'Annuler', style: 'cancel' },
                        { text: 'Se connecter', onPress: () => router.push('/(auth)/login' as any) }
                      ]
                    )
                    return
                  }
                  setCurrentNote({ title: '', content: '', category: '' })
                  setEditingNoteId(null)
                  setIsNotesModalVisible(true)
                }}
              >
                <LinearGradient
                  colors={['#c4b5fd', '#a78bfa']}
                  style={styles.quickActionIconContainer}
                >
                  <Text style={styles.quickActionIcon}>📝</Text>
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.quickActionTitle, { color: colors.text }]}>Nouvelle Note</Text>
                </View>
              </TouchableOpacity>

              {/* Nouvelle Session */}
              <TouchableOpacity
                style={[styles.quickActionCard, { backgroundColor: isDarkMode ? '#334155' : '#f8fafc' }]}
                onPress={() => {
                  setIsQuickActionsModalVisible(false)
                  if (isGuest) {
                    Alert.alert(
                      'Fonctionnalité limitée',
                      'Connectez-vous pour créer des sessions d\'étude',
                      [
                        { text: 'Annuler', style: 'cancel' },
                        { text: 'Se connecter', onPress: () => router.push('/(auth)/login' as any) }
                      ]
                    )
                    return
                  }
                  setIsSessionModalVisible(true)
                }}
              >
                <LinearGradient
                  colors={['#93c5fd', '#60a5fa']}
                  style={styles.quickActionIconContainer}
                >
                  <Text style={styles.quickActionIcon}>📚</Text>
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.quickActionTitle, { color: colors.text }]}>Nouvelle Session</Text>
                </View>
              </TouchableOpacity>

              {/* Nouvel Objectif */}
              <TouchableOpacity
                style={[styles.quickActionCard, { backgroundColor: isDarkMode ? '#334155' : '#f8fafc' }]}
                onPress={() => {
                  setIsQuickActionsModalVisible(false)
                  if (isGuest) {
                    Alert.alert(
                      'Fonctionnalité limitée',
                      'Connectez-vous pour créer des objectifs',
                      [
                        { text: 'Annuler', style: 'cancel' },
                        { text: 'Se connecter', onPress: () => router.push('/(auth)/login' as any) }
                      ]
                    )
                    return
                  }
                  setIsGoalModalVisible(true)
                }}
              >
                <LinearGradient
                  colors={['#fcd34d', '#f59e0b']}
                  style={styles.quickActionIconContainer}
                >
                  <Text style={styles.quickActionIcon}>🎯</Text>
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.quickActionTitle, { color: colors.text }]}>Nouvel Objectif</Text>
                </View>
              </TouchableOpacity>


            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Notes - Notepad Style */}
      <Modal
        visible={isNotesModalVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setIsNotesModalVisible(false)}
      >
        <View style={[styles.notepadContainer, { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }]}>
          {/* Header avec titre et boutons */}
          <View style={[styles.notepadHeader, { borderBottomColor: isDarkMode ? '#334155' : '#e2e8f0' }]}>
            <TouchableOpacity 
              onPress={() => setIsNotesModalVisible(false)}
              style={styles.notepadBackButton}
            >
              <Text style={[styles.notepadBackText, { color: colors.primary }]}>← Retour</Text>
            </TouchableOpacity>
            
            <Text style={[styles.notepadTitle, { color: colors.text }]}>
              {editingNoteId ? 'Modifier Note' : 'Nouvelle Note'}
            </Text>
            
            <TouchableOpacity 
              onPress={async () => {
                if (isGuest) {
                  Alert.alert(
                    'Fonctionnalité limitée',
                    'Connectez-vous pour sauvegarder vos notes',
                    [
                      { text: 'Annuler', style: 'cancel' },
                      { text: 'Se connecter', onPress: () => router.push('/(auth)/login' as any) }
                    ]
                  )
                  return
                }

                if (!currentNote.title.trim() && !currentNote.content.trim()) {
                  Alert.alert('Erreur', 'Veuillez écrire quelque chose avant de sauvegarder')
                  return
                }

                try {
                  const title = currentNote.title.trim() || 'Note sans titre'
                  const content = currentNote.content.trim()
                  
                  if (editingNoteId) {
                    await updateNote(editingNoteId, { title, content })
                    Alert.alert('Succès', 'Note mise à jour!')
                  } else {
                    const noteId = await addNote({ title, content })
                    Alert.alert('Succès', 'Note sauvegardée!')
                  }
                  
                  setCurrentNote({ title: '', content: '', category: '' })
                  setEditingNoteId(null)
                  setIsNotesModalVisible(false)
                } catch (error) {
                  const errorMessage = error instanceof Error ? error.message : 'Une erreur inconnue est survenue'
                  Alert.alert('Erreur', `Impossible de sauvegarder la note: ${errorMessage}`)
                }
              }}
              style={styles.notepadSaveButton}
            >
              <Text style={styles.notepadSaveText}>Sauvegarder</Text>
            </TouchableOpacity>
          </View>

          {/* Zone de titre */}
          <View style={styles.notepadTitleContainer}>
            <TextInput
              style={[
                styles.notepadTitleInput,
                { 
                  color: colors.text,
                  borderBottomColor: isDarkMode ? '#334155' : '#e2e8f0',
                  fontSize: 20,
                  fontWeight: '600'
                }
              ]}
              placeholder="Titre de la note..."
              placeholderTextColor={colors.textSecondary}
              value={currentNote.title}
              onChangeText={(text) => setCurrentNote({ ...currentNote, title: text })}
            />
          </View>

          {/* Zone de contenu - comme un notepad */}
          <View style={styles.notepadContentContainer}>
            <TextInput
              style={[
                styles.notepadContentInput,
                { 
                  color: colors.text,
                }
              ]}
              multiline
              placeholder="Commencez à écrire votre note ici..."
              placeholderTextColor={colors.textSecondary}
              value={currentNote.content}
              onChangeText={(text) => setCurrentNote({ ...currentNote, content: text })}
              textAlignVertical="top"
              scrollEnabled={true}
              autoFocus={true}
            />
          </View>

          {/* Footer avec info */}
          <View style={[styles.notepadFooter, { borderTopColor: isDarkMode ? '#334155' : '#e2e8f0' }]}>
            <Text style={[styles.notepadFooterText, { color: colors.textSecondary }]}>
              {currentNote.content.length} caractères
            </Text>
            {editingNoteId && (
              <TouchableOpacity 
                onPress={() => {
                  setCurrentNote({ title: '', content: '', category: '' })
                  setEditingNoteId(null)
                }}
                style={styles.notepadCancelButton}
              >
                <Text style={[styles.notepadCancelText, { color: colors.textSecondary }]}>Annuler</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>

      {/* Modal pour voir les notes sauvegardées */}
      <Modal
        visible={isViewNotesModalVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setIsViewNotesModalVisible(false)}
      >
        <View style={[styles.notepadContainer, { backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }]}>
          {/* Header */}
          <View style={[styles.notepadHeader, { borderBottomColor: isDarkMode ? '#334155' : '#e2e8f0' }]}>
            <TouchableOpacity 
              onPress={() => setIsViewNotesModalVisible(false)}
              style={styles.notepadBackButton}
            >
              <Text style={[styles.notepadBackText, { color: colors.primary }]}>← Retour</Text>
            </TouchableOpacity>
            
            <Text style={[styles.notepadTitle, { color: colors.text }]}>
              Mes Notes ({notes.length})
            </Text>
            
            <TouchableOpacity 
              onPress={() => {
                setIsViewNotesModalVisible(false)
                setCurrentNote({ title: '', content: '', category: '' })
                setEditingNoteId(null)
                setIsNotesModalVisible(true)
              }}
              style={styles.notepadSaveButton}
            >
              <Text style={styles.notepadSaveText}>+ Nouvelle</Text>
            </TouchableOpacity>
          </View>

          {/* Liste des notes */}
          <ScrollView style={styles.notesViewContainer} showsVerticalScrollIndicator={false}>
            {notesLoading ? (
              <View style={styles.notesViewLoadingContainer}>
                <Text style={[styles.notesViewLoadingText, { color: colors.textSecondary }]}>
                  Chargement des notes...
                </Text>
              </View>
            ) : notes.length === 0 ? (
              <View style={styles.notesViewEmptyContainer}>
                <Text style={styles.notesViewEmptyIcon}>📝</Text>
                <Text style={[styles.notesViewEmptyText, { color: colors.textSecondary }]}>
                  Aucune note sauvegardée.{'\n'}Créez votre première note !
                </Text>
              </View>
            ) : (
              notes.map((note) => (
                <View 
                  key={note.id} 
                  style={[styles.notesViewCard, { backgroundColor: isDarkMode ? '#334155' : '#f8fafc' }]}
                >
                  <View style={styles.notesViewCardHeader}>
                    <Text style={[styles.notesViewCardTitle, { color: colors.text }]} numberOfLines={1}>
                      {note.title}
                    </Text>
                    <View style={styles.notesViewCardActions}>
                      <TouchableOpacity
                        style={styles.notesViewEditButton}
                        onPress={() => {
                          setCurrentNote({ 
                            title: note.title, 
                            content: note.content, 
                            category: note.category || '' 
                          })
                          setEditingNoteId(note.id || null)
                          setIsViewNotesModalVisible(false)
                          setIsNotesModalVisible(true)
                        }}
                      >
                        <Text style={[styles.notesViewActionIcon, { color: '#a78bfa' }]}>✏️</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.notesViewDeleteButton}
                        onPress={() => {
                          Alert.alert(
                            'Supprimer la note',
                            `Êtes-vous sûr de vouloir supprimer "${note.title}" ?`,
                            [
                              { text: 'Annuler', style: 'cancel' },
                              { 
                                text: 'Supprimer', 
                                style: 'destructive',
                                onPress: async () => {
                                  try {
                                    await deleteNote(note.id!)
                                    Alert.alert('Succès', 'Note supprimée!')
                                  } catch (error) {
                                    const errorMessage = error instanceof Error ? error.message : 'Une erreur est survenue'
                                    Alert.alert('Erreur', `Impossible de supprimer la note: ${errorMessage}`)
                                  }
                                }
                              }
                            ]
                          )
                        }}
                      >
                        <Text style={[styles.notesViewActionIcon, { color: '#ef4444' }]}>🗑️</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                  <Text style={[styles.notesViewCardContent, { color: colors.textSecondary }]} numberOfLines={3}>
                    {note.content}
                  </Text>
                  <Text style={[styles.notesViewCardDate, { color: colors.textSecondary }]}>
                    {note.createdAt.toLocaleDateString('fr-FR', { 
                      day: 'numeric', 
                      month: 'short', 
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </Text>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </Modal>


    </SafeAreaView>
  )
}

export default PlanningPage

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  headerGradient: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    marginBottom: 8,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#ffffff',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
  },
  timeIndicator: {
    alignItems: 'flex-end',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    backdropFilter: 'blur(10px)',
  },
  timeText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
    textTransform: 'capitalize',
    marginTop: 2,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    gap: 14,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  statIconGradient: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statIcon: {
    fontSize: 22,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 2,
    letterSpacing: 0.2,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  statSubtitle: {
    fontSize: 9,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 2,
    opacity: 0.8,
  },
  progressBarContainer: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  sectionTitleContainer: {
    flex: 1,
    marginRight: 12,
  },
  sectionSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
    opacity: 0.8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '700',
  },
  addButton: {
    fontSize: 14,
    fontWeight: '700',
  },
  addButtonContainer: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    minWidth: 80,
    alignItems: 'center',
  },
  weekScroll: {
    marginBottom: 32,
  },
  weekScrollContent: {
    paddingHorizontal: 24,
    gap: 12,
  },
  dayCard: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    position: 'relative',
  },
  dayCardSelected: {
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
    transform: [{ scale: 1.1 }],
  },
  dayLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginBottom: 4,
  },
  dayLabelSelected: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  dayDate: {
    fontSize: 16,
    fontWeight: '800',
  },
  dayDateSelected: {
    color: '#ffffff',
  },
  todayDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#10b981',
  },
  tasksContainer: {
    paddingHorizontal: 24,
    gap: 16,
    marginBottom: 32,
  },
  taskCard: {
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    position: 'relative',
    overflow: 'hidden',
  },
  taskColorBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 5,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  taskIcon: {
    fontSize: 28,
    marginRight: 16,
    marginLeft: 4,
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  taskTime: {
    fontSize: 12,
    fontWeight: '500',
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  completedTaskText: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  taskCheckbox: {
    marginLeft: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
  },
  taskActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  deleteIcon: {
    fontSize: 16,
  },
  actionsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    gap: 14,
    marginBottom: 32,
  },
  actionCard: {
    flex: 1,
    borderRadius: 18,
    padding: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  actionIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  actionIcon: {
    fontSize: 28,
  },
  actionTitle: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  bottomSpacing: {
    height: 40,
  },
  floatingButton: {
    position: 'absolute',
    width: 64,
    height: 64,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
    zIndex: 1000,
  },
  floatingButtonTouch: {
    width: '100%',
    height: '100%',
  },
  floatingButtonGradient: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingButtonText: {
    fontSize: 32,
    color: '#ffffff',
    fontWeight: '300',
    marginTop: -4,
  },
  // Styles du modal
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 24,
    paddingHorizontal: 24,
    paddingBottom: 40,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  modalClose: {
    fontSize: 28,
    fontWeight: '300',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: 0.2,
  },
  input: {
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    fontWeight: '500',
  },
  priorityContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  priorityButtonActive: {
    backgroundColor: '#a78bfa',
  },
  priorityButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  priorityButtonTextActive: {
    color: '#ffffff',
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    minWidth: 80,
    alignItems: 'center',
  },
  optionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  subjectsContainer: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 4,
  },
  subjectButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minWidth: 120,
  },
  subjectIcon: {
    fontSize: 18,
  },
  subjectText: {
    fontSize: 13,
    fontWeight: '600',
  },
  durationButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    minWidth: 60,
    alignItems: 'center',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  modalButton: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
  },
  cancelButton: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  addButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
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
  emptySubtitle: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  tipsCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.2)',
  },
  tipsIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  tipsTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
    letterSpacing: 0.2,
  },
  tipsText: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 20,
  },
  // Styles pour les objectifs
  goalsScroll: {
    marginBottom: 20,
  },
  goalCard: {
    width: 200,
    padding: 20,
    borderRadius: 16,
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalIcon: {
    fontSize: 32,
  },
  completedBadge: {
    fontSize: 20,
    color: '#4ade80',
  },
  goalTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  goalProgress: {
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 12,
  },
  goalProgressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  goalProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  goalPeriod: {
    fontSize: 12,
    fontWeight: '600',
  },
  // Styles pour la carte de statistiques améliorée
  enhancedStatsCard: {
    flex: 1,
    borderRadius: 18,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    minHeight: 120,
  },
  enhancedStatsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  enhancedStatsIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  enhancedStatsIcon: {
    fontSize: 22,
  },
  enhancedStatsInfo: {
    flex: 1,
  },
  enhancedStatsTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
    letterSpacing: 0.2,
    flexShrink: 0,
  },
  enhancedStatsSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    flexShrink: 0,
  },
  enhancedStatsMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  enhancedStatsMetric: {
    alignItems: 'center',
    flex: 1,
  },
  enhancedStatsMetricValue: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 2,
    letterSpacing: 0.2,
  },
  enhancedStatsMetricLabel: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
    flexShrink: 0,
  },
  // Styles pour l'état vide des objectifs
  emptyGoalsState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  emptyGoalsIcon: {
    fontSize: 48,
    marginBottom: 16,
    opacity: 0.6,
  },
  emptyGoalsTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyGoalsSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  createGoalButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  createGoalButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  // Styles pour le modal de visualisation des objectifs
  goalsSummaryCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.2)',
  },
  goalsSummaryTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
  goalsSummaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  goalsSummaryStatItem: {
    alignItems: 'center',
  },
  goalsSummaryStatValue: {
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 4,
  },
  goalsSummaryStatLabel: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  goalsListContainer: {
    gap: 12,
  },
  goalListCard: {
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  goalListHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalListTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  goalListIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  goalListTitle: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  goalStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  goalStatusText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  goalListProgress: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 12,
  },
  goalListProgressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  goalListProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  goalListMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  goalListPeriod: {
    fontSize: 12,
    fontWeight: '600',
  },
  goalListPercentage: {
    fontSize: 12,
    fontWeight: '700',
  },
  goalListActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  goalDeleteButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  goalDeleteIcon: {
    fontSize: 16,
  },
  // Styles pour les actions du modal des objectifs
  goalsModalActions: {
    gap: 12,
    marginTop: 24,
  },
  goalsModalActionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  goalsModalButton: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
    minWidth: 120,
  },
  goalsModalButtonFull: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
  },
  deleteAllButton: {
    backgroundColor: '#ef4444',
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteAllButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  // Styles pour le modal de notes
  notesContainer: {
    flex: 1,
    marginBottom: 16,
  },
  notesTextInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    fontWeight: '500',
    minHeight: 200,
    maxHeight: 300,
  },
  // Styles pour le système de notes complet
  noteForm: {
    marginBottom: 24,
  },
  noteTitleInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  saveNoteButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  saveNoteButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelEditButton: {
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelEditButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  notesListContainer: {
    marginTop: 16,
  },
  notesListTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  notesLoadingContainer: {
    alignItems: 'center',
    padding: 32,
  },
  notesLoadingText: {
    fontSize: 14,
    fontWeight: '500',
  },
  emptyNotesContainer: {
    alignItems: 'center',
    padding: 32,
  },
  emptyNotesIcon: {
    fontSize: 48,
    marginBottom: 16,
    opacity: 0.6,
  },
  emptyNotesText: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 20,
  },
  noteCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  noteCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  noteCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  noteCardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  noteEditButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(168, 123, 250, 0.1)',
  },
  noteDeleteButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  noteActionIcon: {
    fontSize: 16,
  },
  noteCardContent: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
    marginBottom: 8,
  },
  noteCardDate: {
    fontSize: 12,
    fontWeight: '500',
    opacity: 0.7,
  },
  // Styles pour le modal d'actions rapides
  quickActionsModalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  quickActionsOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  quickActionsContent: {
    width: 280,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  quickActionsHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  quickActionsTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  quickActionsGrid: {
    gap: 8,
  },
  quickActionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  quickActionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  quickActionIcon: {
    fontSize: 20,
  },
  quickActionTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  quickActionSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    opacity: 0.7,
    marginTop: 2,
  },
  // Styles pour le notepad
  notepadContainer: {
    flex: 1,
  },
  notepadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  notepadBackButton: {
    paddingVertical: 8,
  },
  notepadBackText: {
    fontSize: 16,
    fontWeight: '600',
  },
  notepadTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  notepadSaveButton: {
    backgroundColor: '#a78bfa',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  notepadSaveText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  notepadTitleContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  notepadTitleInput: {
    fontSize: 20,
    fontWeight: '600',
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  notepadContentContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  notepadContentInput: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
    textAlignVertical: 'top',
  },
  notepadFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  notepadFooterText: {
    fontSize: 12,
    fontWeight: '500',
  },
  notepadCancelButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  notepadCancelText: {
    fontSize: 14,
    fontWeight: '500',
  },
  // Styles pour la liste des notes
  notesViewContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  notesViewLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  notesViewLoadingText: {
    fontSize: 16,
    fontWeight: '500',
  },
  notesViewEmptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  notesViewEmptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  notesViewEmptyText: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 24,
  },
  notesViewCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  notesViewCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  notesViewCardTitle: {
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
    marginRight: 12,
  },
  notesViewCardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  notesViewEditButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(167, 139, 250, 0.1)',
  },
  notesViewDeleteButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  notesViewActionIcon: {
    fontSize: 16,
  },
  notesViewCardContent: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  notesViewCardDate: {
    fontSize: 12,
    fontWeight: '500',
  },
})