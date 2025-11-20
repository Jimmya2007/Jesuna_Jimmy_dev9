import { router, useLocalSearchParams } from 'expo-router'
import React, { useState } from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import BackButton from '../components/BackButton'
import { useAppTheme } from './_layout'

interface Chapter {
  id: number
  title: string
  duration: string
  topics: string[]
  objectives: string[]
}

interface SubjectProgramme {
  subject: string
  icon: string
  color: string
  description: string
  totalHours: string
  chapters: Chapter[]
}

const ProgrammePage = () => {
  const { colors, isDarkMode } = useAppTheme()
  const params = useLocalSearchParams()
  const subjectName = params.subject as string
  const className = params.class as string
  const [expandedChapter, setExpandedChapter] = useState<number | null>(null)

  // Get programme data based on subject and class
  const programme = getProgrammeData(subjectName, className)

  if (!programme) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>📚</Text>
          <Text style={[styles.errorText, { color: colors.text }]}>
            Programme non disponible
          </Text>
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

  const toggleChapter = (chapterId: number) => {
    setExpandedChapter(expandedChapter === chapterId ? null : chapterId)
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header with Gradient */}
        <LinearGradient
          colors={isDarkMode 
            ? [programme.color, adjustColorBrightness(programme.color, -20)] 
            : [adjustColorBrightness(programme.color, 40), programme.color]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <BackButton />
          <View style={styles.headerContent}>
            <Text style={styles.headerIcon}>{programme.icon}</Text>
            <Text style={styles.headerTitle}>Programme de {programme.subject}</Text>
            <Text style={styles.headerSubtitle}>{className === 'ns4' ? 'Nouveau Secondaire 4' : '9ème Année Fondamentale'}</Text>
          </View>
        </LinearGradient>

        {/* Overview Card */}
        <View style={[styles.overviewCard, { backgroundColor: colors.card }]}>
          <View style={styles.overviewHeader}>
            <Text style={[styles.overviewTitle, { color: colors.text }]}>Vue d'ensemble</Text>
          </View>
          <Text style={[styles.overviewDescription, { color: colors.textSecondary }]}>
            {programme.description}
          </Text>
          <View style={styles.statsRow}>
            <View style={[styles.statBadge, { backgroundColor: programme.color + '20' }]}>
              <Text style={[styles.statLabel, { color: programme.color }]}>
                📚 {programme.chapters.length} chapitres
              </Text>
            </View>
            <View style={[styles.statBadge, { backgroundColor: programme.color + '20' }]}>
              <Text style={[styles.statLabel, { color: programme.color }]}>
                ⏱️ {programme.totalHours}
              </Text>
            </View>
          </View>
        </View>

        {/* Chapters List */}
        <View style={styles.chaptersSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Chapitres du programme
          </Text>
          
          {programme.chapters.map((chapter, index) => (
            <View key={chapter.id} style={styles.chapterWrapper}>
              <TouchableOpacity
                style={[
                  styles.chapterCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  expandedChapter === chapter.id && { borderColor: programme.color }
                ]}
                onPress={() => toggleChapter(chapter.id)}
                activeOpacity={0.7}
              >
                {/* Chapter Header */}
                <View style={styles.chapterHeader}>
                  <View style={[styles.chapterNumber, { backgroundColor: programme.color }]}>
                    <Text style={styles.chapterNumberText}>{index + 1}</Text>
                  </View>
                  <View style={styles.chapterHeaderText}>
                    <Text style={[styles.chapterTitle, { color: colors.text }]}>
                      {chapter.title}
                    </Text>
                    <Text style={[styles.chapterDuration, { color: colors.textSecondary }]}>
                      {chapter.duration}
                    </Text>
                  </View>
                  <Text style={[styles.expandIcon, { color: programme.color }]}>
                    {expandedChapter === chapter.id ? '−' : '+'}
                  </Text>
                </View>

                {/* Expanded Content */}
                {expandedChapter === chapter.id && (
                  <View style={styles.chapterContent}>
                    {/* Topics */}
                    <View style={styles.contentSection}>
                      <Text style={[styles.contentSectionTitle, { color: colors.text }]}>
                        📖 Sujets abordés
                      </Text>
                      {chapter.topics.map((topic, idx) => (
                        <View key={idx} style={styles.topicItem}>
                          <View style={[styles.topicBullet, { backgroundColor: programme.color }]} />
                          <Text style={[styles.topicText, { color: colors.textSecondary }]}>
                            {topic}
                          </Text>
                        </View>
                      ))}
                    </View>

                    {/* Objectives */}
                    <View style={styles.contentSection}>
                      <Text style={[styles.contentSectionTitle, { color: colors.text }]}>
                        🎯 Objectifs d'apprentissage
                      </Text>
                      {chapter.objectives.map((objective, idx) => (
                        <View key={idx} style={styles.objectiveItem}>
                          <View style={[styles.objectiveBullet, { backgroundColor: programme.color + '40' }]} />
                          <Text style={[styles.objectiveText, { color: colors.textSecondary }]}>
                            {objective}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  )
}

// Helper function to adjust color brightness
function adjustColorBrightness(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16)
  const amt = Math.round(2.55 * percent)
  const R = (num >> 16) + amt
  const G = (num >> 8 & 0x00FF) + amt
  const B = (num & 0x0000FF) + amt
  return '#' + (
    0x1000000 +
    (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
    (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
    (B < 255 ? (B < 1 ? 0 : B) : 255)
  ).toString(16).slice(1)
}

// Programme data for different subjects
function getProgrammeData(subject: string, className: string): SubjectProgramme | null {
  const programmes: Record<string, SubjectProgramme> = {
    'mathematiques-9af': {
      subject: 'Mathématiques',
      icon: '📐',
      color: '#3B82F6',
      description: 'Programme complet de mathématiques pour la 9ème année fondamentale, couvrant l\'algèbre, la géométrie et l\'arithmétique.',
      totalHours: '120 heures',
      chapters: [
        {
          id: 1,
          title: 'Les nombres rationnels',
          duration: '15 heures',
          topics: [
            'Opérations sur les fractions',
            'Nombres décimaux et pourcentages',
            'Proportionnalité',
            'Problèmes d\'application'
          ],
          objectives: [
            'Maîtriser les opérations sur les nombres rationnels',
            'Résoudre des problèmes de proportionnalité',
            'Convertir entre fractions, décimaux et pourcentages'
          ]
        },
        {
          id: 2,
          title: 'Expressions algébriques',
          duration: '18 heures',
          topics: [
            'Simplification d\'expressions',
            'Développement et factorisation',
            'Identités remarquables',
            'Équations du premier degré'
          ],
          objectives: [
            'Simplifier des expressions algébriques',
            'Résoudre des équations du premier degré',
            'Appliquer les identités remarquables'
          ]
        },
        {
          id: 3,
          title: 'Géométrie plane',
          duration: '20 heures',
          topics: [
            'Triangles et leurs propriétés',
            'Quadrilatères',
            'Théorème de Pythagore',
            'Aires et périmètres'
          ],
          objectives: [
            'Identifier et classifier les figures géométriques',
            'Appliquer le théorème de Pythagore',
            'Calculer aires et périmètres'
          ]
        },
        {
          id: 4,
          title: 'Statistiques',
          duration: '12 heures',
          topics: [
            'Collecte et organisation de données',
            'Moyenne, médiane, mode',
            'Diagrammes et graphiques',
            'Interprétation de données'
          ],
          objectives: [
            'Organiser et représenter des données',
            'Calculer des mesures de tendance centrale',
            'Interpréter des graphiques statistiques'
          ]
        }
      ]
    },
    'mathematiques-ns4': {
      subject: 'Mathématiques',
      icon: '📐',
      color: '#3B82F6',
      description: 'Programme avancé de mathématiques pour le Nouveau Secondaire 4, incluant l\'algèbre avancée et le calcul.',
      totalHours: '150 heures',
      chapters: [
        {
          id: 1,
          title: 'Fonctions et équations',
          duration: '25 heures',
          topics: [
            'Fonctions linéaires et affines',
            'Fonctions quadratiques',
            'Systèmes d\'équations',
            'Inéquations'
          ],
          objectives: [
            'Étudier les propriétés des fonctions',
            'Résoudre des systèmes d\'équations',
            'Représenter graphiquement des fonctions'
          ]
        },
        {
          id: 2,
          title: 'Trigonométrie',
          duration: '20 heures',
          topics: [
            'Cercle trigonométrique',
            'Fonctions trigonométriques',
            'Identités trigonométriques',
            'Résolution de triangles'
          ],
          objectives: [
            'Maîtriser les fonctions trigonométriques',
            'Résoudre des équations trigonométriques',
            'Appliquer la trigonométrie aux problèmes géométriques'
          ]
        },
        {
          id: 3,
          title: 'Géométrie analytique',
          duration: '22 heures',
          topics: [
            'Repère cartésien',
            'Équations de droites',
            'Vecteurs dans le plan',
            'Transformations géométriques'
          ],
          objectives: [
            'Utiliser le repère cartésien',
            'Manipuler les vecteurs',
            'Étudier les transformations géométriques'
          ]
        }
      ]
    },
    'physique-9af': {
      subject: 'Physique',
      icon: '⚛️',
      color: '#8B5CF6',
      description: 'Introduction à la physique : mécanique, électricité et optique de base.',
      totalHours: '90 heures',
      chapters: [
        {
          id: 1,
          title: 'La matière et ses états',
          duration: '15 heures',
          topics: [
            'États de la matière',
            'Changements d\'état',
            'Masse et volume',
            'Densité'
          ],
          objectives: [
            'Identifier les états de la matière',
            'Comprendre les changements d\'état',
            'Calculer la densité'
          ]
        },
        {
          id: 2,
          title: 'Forces et mouvement',
          duration: '20 heures',
          topics: [
            'Notion de force',
            'Mouvement rectiligne',
            'Vitesse et accélération',
            'Lois de Newton'
          ],
          objectives: [
            'Comprendre le concept de force',
            'Analyser des mouvements simples',
            'Appliquer les lois de Newton'
          ]
        },
        {
          id: 3,
          title: 'Électricité de base',
          duration: '18 heures',
          topics: [
            'Courant électrique',
            'Circuits simples',
            'Résistance et loi d\'Ohm',
            'Puissance électrique'
          ],
          objectives: [
            'Comprendre le courant électrique',
            'Analyser des circuits simples',
            'Appliquer la loi d\'Ohm'
          ]
        }
      ]
    },
    'francais-9af': {
      subject: 'Français',
      icon: '📖',
      color: '#DC2626',
      description: 'Maîtrise de la langue française : grammaire, conjugaison, littérature et expression écrite.',
      totalHours: '135 heures',
      chapters: [
        {
          id: 1,
          title: 'Grammaire et syntaxe',
          duration: '25 heures',
          topics: [
            'Classes grammaticales',
            'Fonctions dans la phrase',
            'Propositions subordonnées',
            'Accords grammaticaux'
          ],
          objectives: [
            'Identifier les classes grammaticales',
            'Analyser la structure des phrases',
            'Maîtriser les accords'
          ]
        },
        {
          id: 2,
          title: 'Conjugaison',
          duration: '20 heures',
          topics: [
            'Temps de l\'indicatif',
            'Subjonctif et conditionnel',
            'Impératif',
            'Verbes irréguliers'
          ],
          objectives: [
            'Conjuguer aux différents temps',
            'Utiliser les modes appropriés',
            'Maîtriser les verbes irréguliers'
          ]
        },
        {
          id: 3,
          title: 'Lecture et compréhension',
          duration: '22 heures',
          topics: [
            'Textes narratifs',
            'Textes descriptifs',
            'Textes argumentatifs',
            'Analyse littéraire'
          ],
          objectives: [
            'Comprendre différents types de textes',
            'Analyser des œuvres littéraires',
            'Développer l\'esprit critique'
          ]
        },
        {
          id: 4,
          title: 'Expression écrite',
          duration: '18 heures',
          topics: [
            'Rédaction de récits',
            'Description et portrait',
            'Argumentation',
            'Techniques d\'écriture'
          ],
          objectives: [
            'Rédiger des textes cohérents',
            'Structurer ses idées',
            'Enrichir son vocabulaire'
          ]
        }
      ]
    },
    // Add default fallback for subjects without detailed programme
    'kreyol-9af': {
      subject: 'Kreyòl',
      icon: '🇭🇹',
      color: '#10B981',
      description: 'Programme de langue et littérature créole haïtienne.',
      totalHours: '75 heures',
      chapters: [
        {
          id: 1,
          title: 'Grammaire créole',
          duration: '15 heures',
          topics: ['Structure de la phrase', 'Conjugaison', 'Vocabulaire'],
          objectives: ['Maîtriser la grammaire créole', 'Écrire correctement en créole']
        }
      ]
    },
    'sciences-naturelles-9af': {
      subject: 'Sciences Naturelles',
      icon: '🌿',
      color: '#059669',
      description: 'Étude de la biologie et de l\'environnement.',
      totalHours: '105 heures',
      chapters: [
        {
          id: 1,
          title: 'La cellule',
          duration: '15 heures',
          topics: ['Structure cellulaire', 'Fonctions cellulaires', 'Division cellulaire'],
          objectives: ['Comprendre la structure de la cellule', 'Identifier les organites']
        }
      ]
    },
    'sciences-sociales-9af': {
      subject: 'Sciences Sociales',
      icon: '🌍',
      color: '#D97706',
      description: 'Histoire et géographie d\'Haïti et du monde.',
      totalHours: '90 heures',
      chapters: [
        {
          id: 1,
          title: 'Histoire d\'Haïti',
          duration: '15 heures',
          topics: ['Période coloniale', 'Indépendance', 'Haïti moderne'],
          objectives: ['Connaître l\'histoire nationale', 'Comprendre les enjeux actuels']
        }
      ]
    },
    'espagnol-9af': {
      subject: 'Espagnol',
      icon: '🇪🇸',
      color: '#7C3AED',
      description: 'Apprentissage de la langue espagnole.',
      totalHours: '60 heures',
      chapters: [
        {
          id: 1,
          title: 'Grammaire de base',
          duration: '15 heures',
          topics: ['Conjugaison', 'Vocabulaire courant', 'Prononciation'],
          objectives: ['Communiquer en espagnol', 'Comprendre des textes simples']
        }
      ]
    },
    'anglais-9af': {
      subject: 'Anglais',
      icon: '🇺🇸',
      color: '#0891B2',
      description: 'Apprentissage de la langue anglaise.',
      totalHours: '75 heures',
      chapters: [
        {
          id: 1,
          title: 'English Grammar',
          duration: '15 heures',
          topics: ['Tenses', 'Vocabulary', 'Conversation'],
          objectives: ['Communicate in English', 'Understand written texts']
        }
      ]
    },
    // NS4 subjects
    'philosophie-ns4': {
      subject: 'Philosophie',
      icon: '💭',
      color: '#7C3AED',
      description: 'Introduction à la pensée philosophique et à l\'éthique.',
      totalHours: '120 heures',
      chapters: [
        {
          id: 1,
          title: 'Introduction à la philosophie',
          duration: '15 heures',
          topics: ['Qu\'est-ce que la philosophie?', 'Les grands courants', 'Méthode philosophique'],
          objectives: ['Comprendre la démarche philosophique', 'Développer l\'esprit critique']
        }
      ]
    },
    'physique-ns4': {
      subject: 'Physique',
      icon: '⚛️',
      color: '#8B5CF6',
      description: 'Physique avancée : mécanique, optique et électromagnétisme.',
      totalHours: '150 heures',
      chapters: [
        {
          id: 1,
          title: 'Mécanique avancée',
          duration: '25 heures',
          topics: ['Dynamique', 'Énergie', 'Quantité de mouvement'],
          objectives: ['Maîtriser les lois de la mécanique', 'Résoudre des problèmes complexes']
        }
      ]
    },
    'chimie-ns4': {
      subject: 'Chimie',
      icon: '🧪',
      color: '#10B981',
      description: 'Chimie organique et inorganique.',
      totalHours: '120 heures',
      chapters: [
        {
          id: 1,
          title: 'Structure atomique',
          duration: '20 heures',
          topics: ['Atomes', 'Molécules', 'Liaisons chimiques'],
          objectives: ['Comprendre la structure de la matière', 'Maîtriser les réactions chimiques']
        }
      ]
    },
    'biologie-ns4': {
      subject: 'Biologie',
      icon: '🧬',
      color: '#059669',
      description: 'Biologie cellulaire et génétique.',
      totalHours: '135 heures',
      chapters: [
        {
          id: 1,
          title: 'Génétique',
          duration: '25 heures',
          topics: ['ADN', 'Hérédité', 'Mutations'],
          objectives: ['Comprendre les mécanismes de l\'hérédité', 'Étudier la génétique moléculaire']
        }
      ]
    },
    'geographie-ns4': {
      subject: 'Géographie',
      icon: '🌍',
      color: '#DC2626',
      description: 'Géographie physique et humaine.',
      totalHours: '165 heures',
      chapters: [
        {
          id: 1,
          title: 'Géographie physique',
          duration: '30 heures',
          topics: ['Relief', 'Climat', 'Hydrographie'],
          objectives: ['Comprendre les phénomènes physiques', 'Analyser les paysages naturels']
        }
      ]
    },
    'histoire-ns4': {
      subject: 'Histoire',
      icon: '🏛️',
      color: '#D97706',
      description: 'Histoire contemporaine mondiale.',
      totalHours: '120 heures',
      chapters: [
        {
          id: 1,
          title: 'Le XXe siècle',
          duration: '25 heures',
          topics: ['Guerres mondiales', 'Guerre froide', 'Décolonisation'],
          objectives: ['Comprendre l\'histoire contemporaine', 'Analyser les enjeux actuels']
        }
      ]
    },
    'anglais-ns4': {
      subject: 'Anglais',
      icon: '🇬🇧',
      color: '#0891B2',
      description: 'Anglais avancé et littérature anglophone.',
      totalHours: '105 heures',
      chapters: [
        {
          id: 1,
          title: 'Advanced English',
          duration: '20 heures',
          topics: ['Literature', 'Advanced grammar', 'Essay writing'],
          objectives: ['Master advanced English', 'Analyze literary works']
        }
      ]
    },
    'economie-ns4': {
      subject: 'Économie',
      icon: '💼',
      color: '#F59E0B',
      description: 'Principes d\'économie et gestion.',
      totalHours: '75 heures',
      chapters: [
        {
          id: 1,
          title: 'Microéconomie',
          duration: '15 heures',
          topics: ['Offre et demande', 'Marchés', 'Prix'],
          objectives: ['Comprendre les mécanismes économiques', 'Analyser les marchés']
        }
      ]
    }
  }

  const key = `${subject}-${className}`
  return programmes[key] || null
}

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
  overviewCard: {
    marginHorizontal: 24,
    borderRadius: 20,
    padding: 24,
    marginBottom: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  overviewHeader: {
    marginBottom: 12,
  },
  overviewTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  overviewDescription: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statBadge: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    flex: 1,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  chaptersSection: {
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 20,
    letterSpacing: 0.3,
  },
  chapterWrapper: {
    marginBottom: 16,
  },
  chapterCard: {
    borderRadius: 18,
    padding: 20,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  chapterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  chapterNumber: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chapterNumberText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
  },
  chapterHeaderText: {
    flex: 1,
  },
  chapterTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  chapterDuration: {
    fontSize: 13,
    fontWeight: '600',
  },
  expandIcon: {
    fontSize: 28,
    fontWeight: '300',
    width: 32,
    textAlign: 'center',
  },
  chapterContent: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.08)',
  },
  contentSection: {
    marginBottom: 20,
  },
  contentSectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: 0.2,
  },
  topicItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
    paddingLeft: 8,
  },
  topicBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
    marginRight: 12,
  },
  topicText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  objectiveItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
    paddingLeft: 8,
  },
  objectiveBullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
    marginRight: 12,
  },
  objectiveText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  bottomSpacing: {
    height: 40,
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
})

export default ProgrammePage
