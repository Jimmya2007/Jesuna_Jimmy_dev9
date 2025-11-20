import { router, useLocalSearchParams } from 'expo-router'
import React, { useState } from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Dimensions } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAppTheme } from '../_layout'
import BackButton from '../../components/BackButton'

const { width } = Dimensions.get('window')

interface Lesson {
  id: string
  title: string
  duration: string
  videoUrl?: string
  videos?: Array<{
    id: string
    title: string
    url: string
    duration: string
  }>
  content: string
  exercises?: number
}

interface ChapterData {
  id: string
  title: string
  subject: string
  subjectIcon: string
  subjectColor: string
  description: string
  lessons: Lesson[]
  totalDuration: string
}

const ChapterDetailPage = () => {
  const { colors, isDarkMode } = useAppTheme()
  const params = useLocalSearchParams()
  const chapterId = params.id as string
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null)
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set())
  const [selectedVideoIndex, setSelectedVideoIndex] = useState<{[lessonId: string]: number}>({})

  // Get chapter data
  const chapterData = getChapterData(chapterId)

  if (!chapterData) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>❌</Text>
          <Text style={[styles.errorText, { color: colors.text }]}>Chapitre non trouvé</Text>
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

  const toggleLessonComplete = (lessonId: string) => {
    const newCompleted = new Set(completedLessons)
    if (newCompleted.has(lessonId)) {
      newCompleted.delete(lessonId)
    } else {
      newCompleted.add(lessonId)
    }
    setCompletedLessons(newCompleted)
  }

  const progress = (completedLessons.size / chapterData.lessons.length) * 100

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: chapterData.subjectColor + '15' }]}>
          <View style={styles.headerTop}>
            <BackButton />
            <View style={styles.headerCenter}>
              <View style={[styles.subjectBadge, { backgroundColor: chapterData.subjectColor + '20' }]}>
                <Text style={styles.subjectIcon}>{chapterData.subjectIcon}</Text>
                <Text style={[styles.subjectName, { color: chapterData.subjectColor }]}>
                  {chapterData.subject}
                </Text>
              </View>
              <Text style={[styles.chapterTitle, { color: colors.text }]}>
                {chapterData.title}
              </Text>
              <Text style={[styles.chapterDescription, { color: colors.textSecondary }]}>
                {chapterData.description}
              </Text>
            </View>
            <View style={styles.placeholder} />
          </View>

          {/* Progress */}
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={[styles.progressLabel, { color: colors.text }]}>
                Progression
              </Text>
              <Text style={[styles.progressPercentage, { color: chapterData.subjectColor }]}>
                {Math.round(progress)}%
              </Text>
            </View>
            <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
              <View 
                style={[
                  styles.progressFill, 
                  { 
                    width: `${progress}%`,
                    backgroundColor: chapterData.subjectColor
                  }
                ]} 
              />
            </View>
            <View style={styles.progressStats}>
              <Text style={[styles.progressStat, { color: colors.textSecondary }]}>
                {completedLessons.size}/{chapterData.lessons.length} leçons
              </Text>
              <Text style={[styles.progressStat, { color: colors.textSecondary }]}>
                ⏱️ {chapterData.totalDuration}
              </Text>
            </View>
          </View>
        </View>

        {/* Lessons List */}
        <View style={styles.lessonsSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Leçons du Chapitre
          </Text>

          {chapterData.lessons.map((lesson, index) => {
            const isCompleted = completedLessons.has(lesson.id)
            const isSelected = selectedLesson?.id === lesson.id

            return (
              <View key={lesson.id} style={styles.lessonContainer}>
                <TouchableOpacity
                  style={[
                    styles.lessonCard,
                    { backgroundColor: colors.surface },
                    isSelected && { 
                      borderColor: chapterData.subjectColor,
                      borderWidth: 2,
                    }
                  ]}
                  onPress={() => setSelectedLesson(isSelected ? null : lesson)}
                  activeOpacity={0.8}
                >
                  <View style={styles.lessonHeader}>
                    <View style={styles.lessonLeft}>
                      <View style={[
                        styles.lessonNumber,
                        { backgroundColor: chapterData.subjectColor + '20' },
                        isCompleted && { backgroundColor: chapterData.subjectColor }
                      ]}>
                        {isCompleted ? (
                          <Text style={styles.checkIcon}>✓</Text>
                        ) : (
                          <Text style={[styles.lessonNumberText, { color: chapterData.subjectColor }]}>
                            {index + 1}
                          </Text>
                        )}
                      </View>
                      <View style={styles.lessonInfo}>
                        <Text style={[styles.lessonTitle, { color: colors.text }]}>
                          {lesson.title}
                        </Text>
                        <View style={styles.lessonMeta}>
                          {lesson.videoUrl && (
                            <View style={[styles.metaBadge, { backgroundColor: colors.background }]}>
                              <Text style={styles.metaIcon}>🎥</Text>
                              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                                Vidéo
                              </Text>
                            </View>
                          )}
                          <View style={[styles.metaBadge, { backgroundColor: colors.background }]}>
                            <Text style={styles.metaIcon}>⏱️</Text>
                            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                              {lesson.duration}
                            </Text>
                          </View>
                          {lesson.exercises && (
                            <View style={[styles.metaBadge, { backgroundColor: colors.background }]}>
                              <Text style={styles.metaIcon}>📝</Text>
                              <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                                {lesson.exercises} ex
                              </Text>
                            </View>
                          )}
                        </View>
                      </View>
                    </View>
                    <TouchableOpacity
                      style={[
                        styles.completeButton,
                        { backgroundColor: colors.background },
                        isCompleted && { backgroundColor: chapterData.subjectColor + '20' }
                      ]}
                      onPress={() => toggleLessonComplete(lesson.id)}
                    >
                      <Text style={[
                        styles.completeIcon,
                        { color: isCompleted ? chapterData.subjectColor : colors.textSecondary }
                      ]}>
                        {isCompleted ? '✓' : '○'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>

                {/* Expanded Lesson Content */}
                {isSelected && (
                  <View style={[styles.lessonContent, { backgroundColor: colors.card }]}>
                    {/* Video Section */}
                    {(lesson.videoUrl || lesson.videos) && (
                      <View style={styles.videoSection}>
                        {lesson.videos && lesson.videos.length > 1 && (
                          <View style={styles.videoSwitcher}>
                            <Text style={[styles.videoSwitcherTitle, { color: colors.text }]}>
                              📹 Vidéos disponibles
                            </Text>
                            <View style={styles.videoButtons}>
                              {lesson.videos.map((video, index) => (
                                <TouchableOpacity
                                  key={video.id}
                                  style={[
                                    styles.videoSwitchButton,
                                    { 
                                      backgroundColor: (selectedVideoIndex[lesson.id] || 0) === index 
                                        ? chapterData.subjectColor 
                                        : colors.surface 
                                    }
                                  ]}
                                  onPress={() => {
                                    setSelectedVideoIndex(prev => ({
                                      ...prev,
                                      [lesson.id]: index
                                    }))
                                  }}
                                >
                                  <Text style={[
                                    styles.videoSwitchButtonText,
                                    { 
                                      color: (selectedVideoIndex[lesson.id] || 0) === index 
                                        ? '#ffffff' 
                                        : colors.text 
                                    }
                                  ]}>
                                    {video.title}
                                  </Text>
                                  <Text style={[
                                    styles.videoSwitchDuration,
                                    { 
                                      color: (selectedVideoIndex[lesson.id] || 0) === index 
                                        ? 'rgba(255, 255, 255, 0.8)' 
                                        : colors.textSecondary 
                                    }
                                  ]}>
                                    {video.duration}
                                  </Text>
                                </TouchableOpacity>
                              ))}
                            </View>
                          </View>
                        )}
                        
                        <TouchableOpacity 
                          style={[styles.videoPlaceholder, { backgroundColor: colors.background }]}
                          onPress={() => {
                            const currentVideo = lesson.videos 
                              ? lesson.videos[selectedVideoIndex[lesson.id] || 0]
                              : null
                            
                            router.push({
                              pathname: '/video-player',
                              params: {
                                url: currentVideo ? currentVideo.url : lesson.videoUrl,
                                title: currentVideo ? `${lesson.title} - ${currentVideo.title}` : lesson.title,
                                subject: chapterData.subject,
                                duration: currentVideo ? currentVideo.duration : lesson.duration
                              }
                            } as any)
                          }}
                          activeOpacity={0.8}
                        >
                          <View style={[styles.playButton, { backgroundColor: chapterData.subjectColor }]}>
                            <Text style={styles.playIcon}>▶</Text>
                          </View>
                          <Text style={[styles.videoHint, { color: colors.textSecondary }]}>
                            🎥 Cliquez pour regarder la vidéo
                          </Text>
                          {lesson.videos && (
                            <Text style={[styles.currentVideoTitle, { color: colors.text }]}>
                              {lesson.videos[selectedVideoIndex[lesson.id] || 0]?.title || 'Vidéo 1'}
                            </Text>
                          )}
                        </TouchableOpacity>
                      </View>
                    )}

                    {/* Content */}
                    <View style={styles.contentSection}>
                      <Text style={[styles.contentTitle, { color: colors.text }]}>
                        📖 Contenu de la leçon
                      </Text>
                      <Text style={[styles.contentText, { color: colors.text }]}>
                        {lesson.content}
                      </Text>
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.actionButtons}>
                      <TouchableOpacity 
                        style={[styles.actionButton, { backgroundColor: chapterData.subjectColor }]}
                      >
                        <Text style={styles.actionButtonText}>📝 Faire les exercices</Text>
                      </TouchableOpacity>
                      {lesson.videoUrl && (
                        <TouchableOpacity 
                          style={[styles.actionButtonSecondary, { borderColor: chapterData.subjectColor }]}
                          onPress={() => {
                            router.push({
                              pathname: '/video-player',
                              params: {
                                url: lesson.videoUrl,
                                title: lesson.title,
                                subject: chapterData.subject,
                                duration: lesson.duration
                              }
                            } as any)
                          }}
                        >
                          <Text style={[styles.actionButtonSecondaryText, { color: chapterData.subjectColor }]}>
                            🎥 Voir la vidéo
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                )}
              </View>
            )
          })}
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  )
}

// Sample data function
function getChapterData(chapterId: string): ChapterData | null {
  const chaptersDatabase: Record<string, ChapterData> = {
    'math-ns4-fonctions': {
      id: 'math-ns4-fonctions',
      title: 'Fonctions et limites',
      subject: 'Mathématiques',
      subjectIcon: '📐',
      subjectColor: '#3B82F6',
      description: 'Étude des fonctions continues et limites',
      totalDuration: '12h',
      lessons: [
        {
          id: 'lesson-1',
          title: 'Introduction aux fonctions',
          duration: '27 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://youtu.be/6bFMqfdXLSw',
              duration: '12 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://youtu.be/0m4qYD192zQ',
              duration: '15 min'
            }
          ],
          content: 'Une fonction est une relation entre deux ensembles qui associe à chaque élément du premier ensemble (domaine) un unique élément du second ensemble (codomaine).\n\nDans ce cours complet:\n• La définition formelle d\'une fonction\n• Notation f: A → B et vocabulaire de base\n• Les différents types de fonctions (linéaires, quadratiques, exponentielles)\n• La représentation graphique\n• Le domaine et l\'image d\'une fonction\n• Les fonctions injectives, surjectives et bijectives',
          exercises: 18
        },
        {
          id: 'lesson-2',
          title: 'Domaine et image d\'une fonction',
          duration: '22 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://youtu.be/Kyr2auuhANI',
              duration: '8 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://youtu.be/VZ4XNCPLo9w',
              duration: '14 min'
            }
          ],
          content: 'Le domaine d\'une fonction est l\'ensemble des valeurs pour lesquelles la fonction est définie, tandis que l\'image est l\'ensemble des valeurs que peut prendre la fonction.\n\nPoints clés:\n• Détermination du domaine de définition\n• Calcul de l\'image d\'une fonction\n• Restrictions et extensions de domaine\n• Fonctions partielles et totales\n• Antécédents et images',
          exercises: 10
        },
        {
          id: 'lesson-3',
          title: 'Représentation graphique des fonctions',
          duration: '28 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://youtu.be/gPhyoY-d_VU',
              duration: '15 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://youtu.be/2-dUHLHeyTY',
              duration: '13 min'
            }
          ],
          content: 'La représentation graphique permet de visualiser le comportement d\'une fonction et ses propriétés.\n\nTechniques:\n• Tracé de courbes représentatives\n• Lecture graphique des propriétés\n• Transformations géométriques\n• Interprétation des graphiques\n• Analyse de courbes',
          exercises: 8
        },
        {
          id: 'lesson-4',
          title: 'Limites de fonctions',
          duration: '45 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://youtu.be/YPwJyYDsmxM',
              duration: '16 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://youtu.be/ovIRv587bq4',
              duration: '14 min'
            },
            {
              id: 'video-3',
              title: 'Vidéo 3',
              url: 'https://youtu.be/wV_V1EiI3eI',
              duration: '15 min'
            }
          ],
          content: 'La limite d\'une fonction en un point est la valeur vers laquelle tend la fonction lorsque la variable s\'approche de ce point.\n\nPoints clés:\n• Limite finie en un point\n• Limite infinie (±∞)\n• Limites à gauche et à droite\n• Théorèmes sur les limites\n• Calcul pratique des limites\n• Formes indéterminées (0/0, ∞/∞)\n• Techniques de calcul avancées',
          exercises: 15
        },
        {
          id: 'lesson-5',
          title: 'Continuité des fonctions',
          duration: '26 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://youtu.be/9SSEUoyHh2s',
              duration: '12 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://youtu.be/gLmACk8BpAE',
              duration: '14 min'
            }
          ],
          content: 'Une fonction est continue en un point si sa limite en ce point existe et est égale à la valeur de la fonction en ce point.\n\nNous étudierons:\n• Définition de la continuité\n• Fonctions continues sur un intervalle\n• Théorème des valeurs intermédiaires\n• Discontinuités (saut, infinie, oscillante)\n• Applications pratiques en physique\n• Continuité et dérivabilité',
          exercises: 10
        },
        {
          id: 'lesson-6',
          title: 'Asymptotes et comportement',
          duration: '24 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://youtu.be/4SzUib7QMdU',
              duration: '12 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://youtu.be/KB6lrky8K_U',
              duration: '12 min'
            }
          ],
          content: 'Les asymptotes décrivent le comportement d\'une fonction aux limites de son domaine.\n\nTypes d\'asymptotes:\n• Asymptotes verticales\n• Asymptotes horizontales\n• Asymptotes obliques\n• Branches infinies\n• Étude complète d\'une fonction\n• Comportement aux bornes',
          exercises: 14
        },
      ]
    },
    'math-ns4-derivees': {
      id: 'math-ns4-derivees',
      title: 'Dérivées',
      subject: 'Mathématiques',
      subjectIcon: '📐',
      subjectColor: '#3B82F6',
      description: 'Calcul différentiel et applications',
      totalDuration: '15h',
      lessons: [
        {
          id: 'derivee-1',
          title: 'Définition de la dérivée',
          duration: '16 min',
          videoUrl: 'https://www.youtube.com/watch?v=N2PpRnFqnqY',
          content: 'La dérivée d\'une fonction en un point mesure le taux de variation instantané de cette fonction.\n\nConcepts fondamentaux:\n• Taux d\'accroissement moyen\n• Passage à la limite\n• Interprétation géométrique (pente de la tangente)\n• Interprétation physique (vitesse instantanée)\n• Notation de Leibniz et de Lagrange',
          exercises: 10
        },
        {
          id: 'derivee-2',
          title: 'Règles de dérivation de base',
          duration: '13 min',
          videoUrl: 'https://www.youtube.com/watch?v=rAof9Ld5sOg',
          content: 'Les règles fondamentales pour calculer les dérivées des fonctions simples.\n\nRègles de base:\n• Dérivée d\'une constante\n• Dérivée de x^n\n• Règle de la somme\n• Règle de la multiplication par une constante\n• Exemples d\'application',
          exercises: 12
        },
        {
          id: 'derivee-3',
          title: 'Règle du produit et du quotient',
          duration: '19 min',
          videoUrl: 'https://www.youtube.com/watch?v=H-ybCx8gt-8',
          content: 'Techniques avancées pour dériver des produits et quotients de fonctions.\n\nRègles avancées:\n• Règle du produit (uv)\' = u\'v + uv\'\n• Règle du quotient (u/v)\' = (u\'v - uv\')/v²\n• Applications pratiques\n• Exercices types',
          exercises: 15
        },
        {
          id: 'derivee-4',
          title: 'Dérivée des fonctions composées',
          duration: '22 min',
          videoUrl: 'https://www.youtube.com/watch?v=H_yNEx_S0kI',
          content: 'La règle de la chaîne pour dériver des fonctions composées.\n\nRègle de la chaîne:\n• Principe de composition\n• Formule (f∘g)\' = (f\'∘g) × g\'\n• Applications aux fonctions trigonométriques\n• Fonctions exponentielles et logarithmiques',
          exercises: 18
        },
        {
          id: 'derivee-5',
          title: 'Applications des dérivées',
          duration: '25 min',
          videoUrl: 'https://www.youtube.com/watch?v=tIpKfDc295M',
          content: 'Les dérivées ont de nombreuses applications pratiques en mathématiques et en physique.\n\nApplications:\n• Étude de variations (croissance/décroissance)\n• Extremums locaux et globaux\n• Optimisation (problèmes de maximum/minimum)\n• Approximations linéaires\n• Problèmes de taux liés',
          exercises: 25
        },
      ]
    },
    'math-ns4-integrales': {
      id: 'math-ns4-integrales',
      title: 'Intégrales',
      subject: 'Mathématiques',
      subjectIcon: '📐',
      subjectColor: '#3B82F6',
      description: 'Calcul intégral et primitives',
      totalDuration: '14h',
      lessons: [
        {
          id: 'integrale-1',
          title: 'Introduction aux primitives',
          duration: '17 min',
          videoUrl: 'https://www.youtube.com/watch?v=FtxmFlMLYRI',
          content: 'Une primitive d\'une fonction f est une fonction F dont la dérivée est f.\n\nConcepts clés:\n• Définition d\'une primitive\n• Famille de primitives (constante d\'intégration)\n• Primitives des fonctions usuelles\n• Linéarité de l\'intégration\n• Techniques d\'intégration de base',
          exercises: 15
        },
        {
          id: 'integrale-2',
          title: 'Calcul de primitives usuelles',
          duration: '21 min',
          videoUrl: 'https://www.youtube.com/watch?v=Gc3QvUB0PkI',
          content: 'Méthodes pour calculer les primitives des fonctions de base.\n\nPrimitives importantes:\n• Primitives de x^n, e^x, ln(x)\n• Primitives trigonométriques\n• Techniques de substitution simple\n• Intégration par changement de variable',
          exercises: 12
        },
        {
          id: 'integrale-3',
          title: 'Intégration par parties',
          duration: '24 min',
          videoUrl: 'https://www.youtube.com/watch?v=2I-_SV8cwsw',
          content: 'L\'intégration par parties est une technique fondamentale pour calculer des intégrales complexes.\n\nMéthode:\n• Formule: ∫u dv = uv - ∫v du\n• Choix judicieux de u et dv\n• Applications aux produits de fonctions\n• Intégrales récurrentes\n• Cas particuliers et astuces',
          exercises: 18
        },
        {
          id: 'integrale-4',
          title: 'Intégrales définies',
          duration: '19 min',
          videoUrl: 'https://www.youtube.com/watch?v=Gc3QvUB0PkI',
          content: 'L\'intégrale définie permet de calculer l\'aire sous une courbe et a de nombreuses applications.\n\nPoints importants:\n• Définition par sommes de Riemann\n• Théorème fondamental du calcul\n• Propriétés des intégrales définies\n• Calcul d\'aires\n• Applications en physique (travail, centre de masse)',
          exercises: 22
        },
        {
          id: 'integrale-5',
          title: 'Applications des intégrales',
          duration: '26 min',
          videoUrl: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
          content: 'Applications pratiques du calcul intégral en mathématiques et physique.\n\nApplications:\n• Calcul d\'aires et de volumes\n• Longueur d\'arc de courbe\n• Centre de gravité\n• Travail d\'une force\n• Problèmes de physique',
          exercises: 20
        },
      ]
    },
    'math-ns4-suites': {
      id: 'math-ns4-suites',
      title: 'Suites numériques',
      subject: 'Mathématiques',
      subjectIcon: '📐',
      subjectColor: '#3B82F6',
      description: 'Convergence et divergence',
      totalDuration: '10h',
      lessons: [
        {
          id: 'suite-1',
          title: 'Définition et types de suites',
          duration: '1h',
          videoUrl: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
          content: 'Une suite numérique est une fonction définie sur ℕ à valeurs dans ℝ.\n\nTypes de suites:\n• Suites arithmétiques (un = u0 + nr)\n• Suites géométriques (un = u0 × r^n)\n• Suites définies par récurrence\n• Suites définies explicitement\n• Représentation graphique des suites',
          exercises: 12
        },
        {
          id: 'suite-2',
          title: 'Convergence et limites',
          duration: '1h 30min',
          videoUrl: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
          content: 'L\'étude de la convergence des suites est fondamentale en analyse.\n\nConcepts clés:\n• Définition de la convergence\n• Limite d\'une suite\n• Suites divergentes\n• Théorèmes de convergence\n• Suites monotones et bornées\n• Critères de convergence',
          exercises: 15
        },
        {
          id: 'suite-3',
          title: 'Suites particulières',
          duration: '1h 15min',
          videoUrl: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
          content: 'Étude approfondie des suites classiques et de leurs propriétés.\n\nSuites importantes:\n• Suite de Fibonacci\n• Suites définies par des intégrales\n• Suites extraites\n• Suites adjacentes\n• Applications aux séries numériques',
          exercises: 10
        },
      ]
    },
    'math-ns4-probabilites': {
      id: 'math-ns4-probabilites',
      title: 'Probabilités',
      subject: 'Mathématiques',
      subjectIcon: '📐',
      subjectColor: '#3B82F6',
      description: 'Lois de probabilité et statistiques',
      totalDuration: '12h',
      lessons: [
        {
          id: 'proba-1',
          title: 'Probabilités discrètes',
          duration: '1h 20min',
          videoUrl: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
          content: 'Introduction aux probabilités avec des espaces finis ou dénombrables.\n\nConcepts de base:\n• Expérience aléatoire et événements\n• Probabilité d\'un événement\n• Probabilités conditionnelles\n• Indépendance d\'événements\n• Formule de Bayes\n• Arbre de probabilité',
          exercises: 16
        },
        {
          id: 'proba-2',
          title: 'Variables aléatoires discrètes',
          duration: '1h 45min',
          videoUrl: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
          content: 'Étude des variables aléatoires et de leurs lois de distribution.\n\nPoints importants:\n• Définition d\'une variable aléatoire\n• Loi de Bernoulli\n• Loi binomiale\n• Loi de Poisson\n• Espérance mathématique\n• Variance et écart-type',
          exercises: 20
        },
        {
          id: 'proba-3',
          title: 'Lois continues',
          duration: '2h',
          videoUrl: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
          content: 'Introduction aux variables aléatoires continues et leurs applications.\n\nLois continues:\n• Loi uniforme\n• Loi normale (Gauss)\n• Loi exponentielle\n• Fonction de répartition\n• Densité de probabilité\n• Théorème central limite',
          exercises: 18
        },
      ]
    },
    'math-ns4-geometrie': {
      id: 'math-ns4-geometrie',
      title: 'Géométrie analytique',
      subject: 'Mathématiques',
      subjectIcon: '📐',
      subjectColor: '#3B82F6',
      description: 'Vecteurs et géométrie dans l\'espace',
      totalDuration: '13h',
      lessons: [
        {
          id: 'geo-1',
          title: 'Vecteurs dans le plan',
          duration: '1h 30min',
          videoUrl: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
          content: 'Les vecteurs sont des objets mathématiques fondamentaux en géométrie.\n\nNotions essentielles:\n• Définition d\'un vecteur\n• Opérations sur les vecteurs (addition, multiplication scalaire)\n• Vecteurs colinéaires\n• Base et coordonnées\n• Produit scalaire\n• Applications géométriques',
          exercises: 14
        },
        {
          id: 'geo-2',
          title: 'Géométrie dans l\'espace',
          duration: '2h',
          videoUrl: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
          content: 'Extension des concepts vectoriels à l\'espace tridimensionnel.\n\nÉléments 3D:\n• Repère orthonormé dans l\'espace\n• Vecteurs dans l\'espace\n• Produit vectoriel\n• Équations de droites et plans\n• Distances et angles\n• Intersections géométriques',
          exercises: 18
        },
        {
          id: 'geo-3',
          title: 'Transformations géométriques',
          duration: '1h 45min',
          videoUrl: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
          content: 'Étude des transformations qui préservent certaines propriétés géométriques.\n\nTransformations:\n• Translations\n• Rotations\n• Symétries (axiale, centrale)\n• Homothéties\n• Compositions de transformations\n• Matrices de transformation',
          exercises: 12
        },
      ]
    },
    'physique-ns4-mecanique': {
      id: 'physique-ns4-mecanique',
      title: 'Mécanique',
      subject: 'Physique',
      subjectIcon: '⚛️',
      subjectColor: '#8B5CF6',
      description: 'Cinématique et dynamique',
      totalDuration: '15h',
      lessons: [
        {
          id: 'lesson-1',
          title: 'Mouvement rectiligne uniforme',
          duration: '1h',
          videoUrl: 'https://youtube.com/watch?v=physics1',
          content: 'Le mouvement rectiligne uniforme (MRU) est un mouvement en ligne droite à vitesse constante.\n\nÉléments essentiels:\n• Équation horaire: x = x₀ + vt\n• Vitesse constante\n• Accélération nulle\n• Graphiques position-temps',
          exercises: 8
        },
        {
          id: 'lesson-2',
          title: 'Mouvement rectiligne uniformément varié',
          duration: '1h 30min',
          videoUrl: 'https://youtube.com/watch?v=physics2',
          content: 'Le MRUV est caractérisé par une accélération constante.\n\nFormules importantes:\n• v = v₀ + at\n• x = x₀ + v₀t + ½at²\n• v² = v₀² + 2a(x - x₀)\n• Applications: chute libre, freinage',
          exercises: 12
        },
      ]
    },
    // Physics-Chemistry NS4 Chapters
    'physique-ns4-thermodynamique': {
      id: 'physique-ns4-thermodynamique',
      title: 'Thermodynamique',
      subject: 'Physique-Chimie',
      subjectIcon: '⚗️',
      subjectColor: '#10B981',
      description: 'Étude de la chaleur et des transformations énergétiques',
      totalDuration: '14h',
      lessons: [
        {
          id: 'thermo-1',
          title: 'Premier principe de la thermodynamique',
          duration: '24 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://www.youtube.com/watch?v=i_UmQlIZkJI',
              duration: '12 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://www.youtube.com/watch?v=eXndwZvUiO8',
              duration: '12 min'
            }
          ],
          content: 'Le premier principe exprime la conservation de l\'énergie dans les systèmes thermodynamiques.\n\nNotions:\n• Énergie interne\n• Travail thermodynamique\n• Transfert thermique\n• Enthalpie\n• Applications aux gaz parfaits',
          exercises: 16
        }
      ]
    },
    // History NS4 Chapters
    'histoire-ns4-guerre-mondiale': {
      id: 'histoire-ns4-guerre-mondiale',
      title: 'La Seconde Guerre mondiale',
      subject: 'Histoire',
      subjectIcon: '📚',
      subjectColor: '#8B5CF6',
      description: 'Étude du conflit mondial de 1939-1945',
      totalDuration: '18h',
      lessons: [
        {
          id: 'guerre-1',
          title: 'Les causes de la guerre',
          duration: '26 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://youtu.be/Nh2SGzcmQWk',
              duration: '14 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://youtu.be/lrtDNI5zMwU',
              duration: '12 min'
            }
          ],
          content: 'Les origines complexes du conflit mondial le plus meurtrier de l\'histoire.\n\nFacteurs:\n• Crise économique de 1929\n• Montée des totalitarismes\n• Échec de la SDN\n• Politique d\'apaisement\n• Déclenchement du conflit',
          exercises: 12
        },
        {
          id: 'guerre-2',
          title: 'La guerre totale',
          duration: '22 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://youtu.be/i8nfJf3FbTg',
              duration: '11 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '11 min'
            }
          ],
          content: 'Caractéristiques d\'un conflit qui mobilise toutes les ressources des nations.\n\nAspects:\n• Mobilisation économique\n• Propagande et idéologie\n• Résistance et collaboration\n• Génocides et crimes contre l\'humanité\n• Front de l\'Est et Pacifique',
          exercises: 15
        }
      ]
    },
    // Biology SVT NS4 Chapters
    'svt-ns4-genetique': {
      id: 'svt-ns4-genetique',
      title: 'Génétique et évolution',
      subject: 'SVT',
      subjectIcon: '🧬',
      subjectColor: '#059669',
      description: 'Mécanismes de l\'hérédité et de l\'évolution',
      totalDuration: '20h',
      lessons: [
        {
          id: 'genetique-1',
          title: 'L\'ADN et l\'information génétique',
          duration: '30 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '16 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '14 min'
            }
          ],
          content: 'L\'ADN est le support universel de l\'information génétique chez tous les êtres vivants.\n\nStructure et fonction:\n• Structure de l\'ADN\n• Réplication de l\'ADN\n• Transcription et traduction\n• Code génétique\n• Mutations génétiques',
          exercises: 18
        },
        {
          id: 'genetique-2',
          title: 'Mécanismes de l\'évolution',
          duration: '28 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '15 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '13 min'
            }
          ],
          content: 'L\'évolution résulte de mécanismes génétiques et de la sélection naturelle.\n\nMécanismes:\n• Variation génétique\n• Sélection naturelle\n• Dérive génétique\n• Spéciation\n• Preuves de l\'évolution',
          exercises: 22
        }
      ]
    },
    // Philosophy NS4 Chapters
    'philo-ns4-conscience': {
      id: 'philo-ns4-conscience',
      title: 'La conscience',
      subject: 'Philosophie',
      subjectIcon: '🧠',
      subjectColor: '#9333EA',
      description: 'Étude de la conscience et de l\'inconscient',
      totalDuration: '16h',
      lessons: [
        {
          id: 'conscience-1',
          title: 'Qu\'est-ce que la conscience ?',
          duration: '28 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://www.youtube.com/watch?v=r-RHHrrdbfM',
              duration: '15 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://www.youtube.com/watch?v=IdxOxiSCEZU',
              duration: '13 min'
            }
          ],
          content: 'La conscience est la capacité de se représenter soi-même et le monde qui nous entoure.\n\nProblématiques:\n• Conscience de soi et conscience du monde\n• La conscience comme connaissance\n• Conscience et identité personnelle\n• Les degrés de conscience\n• Conscience et liberté',
          exercises: 12
        },
        {
          id: 'conscience-2',
          title: 'L\'inconscient',
          duration: '25 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '12 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '13 min'
            }
          ],
          content: 'L\'inconscient remet en question la maîtrise de la conscience sur nos actes et pensées.\n\nConcepts clés:\n• Freud et la découverte de l\'inconscient\n• Les mécanismes de l\'inconscient\n• Refoulement et sublimation\n• Critique de l\'inconscient freudien\n• Inconscient et responsabilité',
          exercises: 15
        },
        {
          id: 'conscience-3',
          title: 'Autrui et la conscience de soi',
          duration: '22 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '11 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '11 min'
            }
          ],
          content: 'La conscience de soi se construit-elle dans la relation à autrui ?\n\nQuestionnements:\n• Le regard d\'autrui et la conscience de soi\n• Reconnaissance et mépris\n• L\'intersubjectivité\n• Solipsisme et altérité\n• Empathie et sympathie',
          exercises: 10
        }
      ]
    },
    'philo-ns4-bonheur': {
      id: 'philo-ns4-bonheur',
      title: 'Le bonheur',
      subject: 'Philosophie',
      subjectIcon: '🧠',
      subjectColor: '#9333EA',
      description: 'Réflexion sur la nature du bonheur et les moyens de l\'atteindre',
      totalDuration: '14h',
      lessons: [
        {
          id: 'bonheur-1',
          title: 'Qu\'est-ce que le bonheur ?',
          duration: '26 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://www.youtube.com/watch?v=pkeQzlskbwI',
              duration: '14 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '12 min'
            }
          ],
          content: 'Le bonheur est-il le but de l\'existence humaine ?\n\nApproches philosophiques:\n• Aristote et l\'eudémonisme\n• Épicure et l\'hédonisme\n• Les stoïciens et l\'ataraxie\n• Kant et le souverain bien\n• Bonheur et plaisir',
          exercises: 14
        },
        {
          id: 'bonheur-2',
          title: 'Bonheur et désir',
          duration: '24 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '12 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '12 min'
            }
          ],
          content: 'Le désir est-il un obstacle au bonheur ou sa condition ?\n\nProblématiques:\n• Schopenhauer et la souffrance du désir\n• Spinoza et la joie\n• Bouddhisme et extinction du désir\n• Désir et satisfaction\n• Frustration et manque',
          exercises: 16
        }
      ]
    },
    'philo-ns4-verite': {
      id: 'philo-ns4-verite',
      title: 'La vérité',
      subject: 'Philosophie',
      subjectIcon: '🧠',
      subjectColor: '#9333EA',
      description: 'Recherche de la vérité et critères de validation',
      totalDuration: '15h',
      lessons: [
        {
          id: 'verite-1',
          title: 'Qu\'est-ce que la vérité ?',
          duration: '27 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '14 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '13 min'
            }
          ],
          content: 'La vérité est-elle relative ou absolue ?\n\nConceptions de la vérité:\n• Vérité-correspondance\n• Vérité-cohérence\n• Vérité-consensus\n• Relativisme et scepticisme\n• Dogmatisme et criticisme',
          exercises: 13
        },
        {
          id: 'verite-2',
          title: 'Vérité et démonstration',
          duration: '23 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '12 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '11 min'
            }
          ],
          content: 'Comment établir la vérité ? Les méthodes de validation.\n\nMéthodes:\n• Démonstration mathématique\n• Expérimentation scientifique\n• Argumentation rationnelle\n• Intuition et évidence\n• Autorité et tradition',
          exercises: 11
        },
        {
          id: 'verite-3',
          title: 'Vérité et erreur',
          duration: '21 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '11 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '10 min'
            }
          ],
          content: 'L\'erreur a-t-elle une valeur ? Peut-on apprendre de ses erreurs ?\n\nRéflexions:\n• Sources de l\'erreur\n• Préjugés et idées reçues\n• Erreur et progrès scientifique\n• Doute méthodique\n• Faillibilisme',
          exercises: 9
        }
      ]
    },
    'philo-ns4-liberte': {
      id: 'philo-ns4-liberte',
      title: 'La liberté',
      subject: 'Philosophie',
      subjectIcon: '🧠',
      subjectColor: '#9333EA',
      description: 'Analyse du concept de liberté et de ses implications',
      totalDuration: '17h',
      lessons: [
        {
          id: 'liberte-1',
          title: 'Liberté et déterminisme',
          duration: '29 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '15 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '14 min'
            }
          ],
          content: 'Sommes-nous libres ou déterminés ?\n\nOppositions:\n• Déterminisme et libre arbitre\n• Spinoza et la nécessité\n• Kant et l\'autonomie\n• Sartre et la liberté absolue\n• Compatibilisme et incompatibilisme',
          exercises: 17
        },
        {
          id: 'liberte-2',
          title: 'Liberté politique',
          duration: '25 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '13 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '12 min'
            }
          ],
          content: 'Qu\'est-ce que la liberté politique ? Liberté et contrainte sociale.\n\nConcepts:\n• État de nature et contrat social\n• Rousseau et la volonté générale\n• Libéralisme et libertés individuelles\n• Tocqueville et la démocratie\n• Liberté et égalité',
          exercises: 14
        },
        {
          id: 'liberte-3',
          title: 'Liberté et responsabilité',
          duration: '23 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '12 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '11 min'
            }
          ],
          content: 'La liberté implique-t-elle nécessairement la responsabilité ?\n\nQuestionnements:\n• Acte libre et acte responsable\n• Culpabilité et innocence\n• Justice et châtiment\n• Excuse et circonstances atténuantes\n• Responsabilité collective',
          exercises: 12
        }
      ]
    },
    'philo-ns4-justice': {
      id: 'philo-ns4-justice',
      title: 'La justice et le droit',
      subject: 'Philosophie',
      subjectIcon: '🧠',
      subjectColor: '#9333EA',
      description: 'Réflexion sur la justice, le droit et l\'équité',
      totalDuration: '16h',
      lessons: [
        {
          id: 'justice-1',
          title: 'Qu\'est-ce que la justice ?',
          duration: '26 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '14 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '12 min'
            }
          ],
          content: 'La justice est-elle une vertu ou une institution ?\n\nConceptions:\n• Platon et la justice dans l\'âme\n• Aristote et la justice distributive\n• Rawls et la théorie de la justice\n• Justice commutative et distributive\n• Équité et égalité',
          exercises: 15
        },
        {
          id: 'justice-2',
          title: 'Droit naturel et droit positif',
          duration: '24 min',
          videos: [
            {
              id: 'video-1',
              title: 'Vidéo 1',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '12 min'
            },
            {
              id: 'video-2',
              title: 'Vidéo 2',
              url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
              duration: '12 min'
            }
          ],
          content: 'Y a-t-il des droits universels ou seulement des lois particulières ?\n\nOppositions:\n• Droit naturel et droits de l\'homme\n• Positivisme juridique\n• Relativisme culturel\n• Universalisme et particularisme\n• Légalité et légitimité',
          exercises: 13
        }
      ]
    }
  }

  return chaptersDatabase[chapterId] || null
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 32,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    gap: 12,
  },
  placeholder: {
    width: 40,
  },
  subjectBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  subjectIcon: {
    fontSize: 18,
  },
  subjectName: {
    fontSize: 14,
    fontWeight: '700',
  },
  chapterTitle: {
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  chapterDescription: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    opacity: 0.8,
  },
  progressSection: {
    gap: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: 16,
    fontWeight: '700',
  },
  progressPercentage: {
    fontSize: 20,
    fontWeight: '800',
  },
  progressBar: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressStat: {
    fontSize: 13,
    fontWeight: '600',
  },
  lessonsSection: {
    padding: 24,
    gap: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
  },
  lessonContainer: {
    marginBottom: 12,
  },
  lessonCard: {
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  lessonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lessonLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  lessonNumber: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lessonNumberText: {
    fontSize: 18,
    fontWeight: '800',
  },
  checkIcon: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: '800',
  },
  lessonInfo: {
    flex: 1,
    gap: 8,
  },
  lessonTitle: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  lessonMeta: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  metaIcon: {
    fontSize: 12,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '600',
  },
  completeButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  completeIcon: {
    fontSize: 18,
    fontWeight: '800',
  },
  lessonContent: {
    marginTop: 12,
    borderRadius: 16,
    padding: 20,
    gap: 20,
  },
  videoSection: {
    gap: 12,
  },
  videoSwitcher: {
    marginBottom: 16,
  },
  videoSwitcherTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  videoButtons: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  videoSwitchButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    minWidth: 100,
    flex: 1,
  },
  videoSwitchButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  videoSwitchDuration: {
    fontSize: 12,
    fontWeight: '500',
  },
  currentVideoTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  videoPlaceholder: {
    height: 200,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderStyle: 'dashed',
  },
  playButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  playIcon: {
    fontSize: 24,
    color: '#FFFFFF',
    marginLeft: 4,
  },
  videoUrl: {
    fontSize: 12,
    fontWeight: '600',
  },
  videoHint: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  contentSection: {
    gap: 12,
  },
  contentTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  contentText: {
    fontSize: 15,
    lineHeight: 24,
    opacity: 0.9,
  },
  actionButtons: {
    gap: 12,
  },
  actionButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  actionButtonSecondary: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
  },
  actionButtonSecondaryText: {
    fontSize: 16,
    fontWeight: '700',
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
  bottomSpacing: {
    height: 100,
  },
})

export default ChapterDetailPage
