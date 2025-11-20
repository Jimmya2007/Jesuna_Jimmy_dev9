import React, { useState } from 'react'
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAppTheme } from '../_layout'
import { useUser } from '../../components/UserProvider'

interface SubjectData {
  subject: string
  icon: string
  color: string
}

const GradesPage = () => {
  const { colors, isDarkMode } = useAppTheme()
  const { 
    user, 
    grades, 
    gradesLoading, 
    getGradesBySubject, 
    getGradesByPeriod, 
    calculateSubjectAverage, 
    calculateGeneralAverage 
  } = useUser()
  const [selectedPeriod, setSelectedPeriod] = useState('T1')

  const periods = ['T1', 'T2', 'T3']

  // Subject data with icons and colors
  const subjectsData: SubjectData[] = [
    {
      subject: 'Mathématiques',
      icon: '📐',
      color: '#3B82F6'
    },
    {
      subject: 'Physique',
      icon: '⚛️',
      color: '#8B5CF6'
    },
    {
      subject: 'Français',
      icon: '📚',
      color: '#F59E0B'
    },
    {
      subject: 'Biologie',
      icon: '🧬',
      color: '#10B981'
    },
    {
      subject: 'Chimie',
      icon: '🧪',
      color: '#EF4444'
    },
    {
      subject: 'Histoire',
      icon: '📜',
      color: '#8B5CF6'
    }
  ]

  // Get general average for selected period
  const generalAverage = calculateGeneralAverage(selectedPeriod)

  // Get subjects that have grades in the selected period
  const subjectsWithGrades = subjectsData.filter(subjectData => {
    const subjectGrades = getGradesBySubject(subjectData.subject)
    const periodGrades = subjectGrades.filter(grade => grade.period === selectedPeriod)
    return periodGrades.length > 0
  })

  const getGradeColor = (percentage: number) => {
    if (percentage >= 90) return '#10B981'
    if (percentage >= 75) return '#3B82F6'
    if (percentage >= 60) return '#F59E0B'
    return '#EF4444'
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Notes</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {user?.selectedClass === 'ns4' ? 'NS4' : '9e AF'}
          </Text>
        </View>

        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {periods.map((period) => (
            <TouchableOpacity
              key={period}
              style={[
                styles.periodButton,
                { 
                  backgroundColor: selectedPeriod === period ? colors.primary : colors.surface,
                  borderWidth: 1,
                  borderColor: selectedPeriod === period ? colors.primary : colors.border,
                }
              ]}
              onPress={() => setSelectedPeriod(period)}
            >
              <Text style={[
                styles.periodText,
                { color: selectedPeriod === period ? '#FFFFFF' : colors.textSecondary }
              ]}>
                {period}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* General Average Card */}
        <View style={[styles.averageCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.averageLabel, { color: colors.textSecondary }]}>
            Moyenne Générale
          </Text>
          <View style={styles.averageContent}>
            <Text style={[styles.averageValue, { color: colors.text }]}>
              {generalAverage.toFixed(1)}
            </Text>
            <Text style={[styles.averageMax, { color: colors.textSecondary }]}>/10</Text>
          </View>
        </View>

        {/* Grades by Subject */}
        <View style={styles.gradesSection}>
          {subjectsData.map((subjectData, index) => {
            const subjectGrades = getGradesBySubject(subjectData.subject)
            const periodGrades = subjectGrades.filter(grade => grade.period === selectedPeriod)
            const average = calculateSubjectAverage(subjectData.subject, selectedPeriod)

            return (
              <TouchableOpacity 
                key={index} 
                style={[styles.subjectCard, { backgroundColor: colors.surface }]}
                activeOpacity={0.7}
              >
                <View style={styles.subjectHeader}>
                  <View style={[styles.subjectIcon, { backgroundColor: subjectData.color + '15' }]}>
                    <Text style={styles.subjectIconText}>{subjectData.icon}</Text>
                  </View>
                  <View style={styles.subjectInfo}>
                    <Text style={[styles.subjectName, { color: colors.text }]}>
                      {subjectData.subject}
                    </Text>
                    <Text style={[styles.gradeCount, { color: colors.textSecondary }]}>
                      {periodGrades.length === 0 ? 'Aucune note' : `${periodGrades.length} note${periodGrades.length > 1 ? 's' : ''}`}
                    </Text>
                  </View>
                  <Text style={[styles.averageNumber, { color: average > 0 ? subjectData.color : colors.textTertiary }]}>
                    {average > 0 ? average.toFixed(1) : '—'}
                  </Text>
                </View>
              </TouchableOpacity>
            )
          })}
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  header: {
    paddingTop: 16,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  periodSelector: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodText: {
    fontSize: 13,
    fontWeight: '600',
  },
  averageCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  averageLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  averageContent: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  averageValue: {
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: -1,
  },
  averageMax: {
    fontSize: 20,
    fontWeight: '600',
    marginLeft: 4,
    opacity: 0.5,
  },
  gradesSection: {
    gap: 10,
  },
  subjectCard: {
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  subjectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  subjectIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  subjectIconText: {
    fontSize: 22,
  },
  subjectInfo: {
    flex: 1,
    gap: 2,
  },
  subjectName: {
    fontSize: 16,
    fontWeight: '600',
  },
  gradeCount: {
    fontSize: 12,
    fontWeight: '500',
  },
  averageNumber: {
    fontSize: 24,
    fontWeight: '700',
  },
  bottomSpacing: {
    height: 80,
  },
})

export default GradesPage
