import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

// Types for our data structure
interface Video {
  id: string
  title: string
  url: string
  duration: string
}

interface Lesson {
  id: string
  title: string
  duration: string
  videoUrl?: string
  videos?: Video[]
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
  totalDuration: string
  lessons: Lesson[]
}

// Initialize Firebase Admin (you'll need to add your service account key)
const initializeFirebaseAdmin = () => {
  if (getApps().length === 0) {
    // You need to add your Firebase service account key here
    // Download it from Firebase Console > Project Settings > Service Accounts
    const serviceAccount = require('./serviceAccountKey.json')
    
    initializeApp({
      credential: cert(serviceAccount),
      projectId: 'your-project-id' // Replace with your actual project ID
    })
  }
  
  return getFirestore()
}

// All your chapter data (copied from your existing code)
const getAllChapterData = (): Record<string, ChapterData> => {
  return {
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
        }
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
        }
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
        }
      ]
    },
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
}

// Migration function
const migrateVideoData = async () => {
  console.log('🚀 Starting video data migration...')
  
  const db = initializeFirebaseAdmin()
  const chapters = getAllChapterData()
  
  let totalChapters = 0
  let totalLessons = 0
  let totalVideos = 0
  
  try {
    for (const [chapterId, chapterData] of Object.entries(chapters)) {
      console.log(`📚 Migrating chapter: ${chapterData.title}`)
      
      // Create subject document if it doesn't exist
      const subjectRef = db.collection('subjects').doc(chapterData.subject.toLowerCase().replace(/[^a-z0-9]/g, '-'))
      await subjectRef.set({
        name: chapterData.subject,
        icon: chapterData.subjectIcon,
        color: chapterData.subjectColor,
        createdAt: new Date(),
        updatedAt: new Date()
      }, { merge: true })
      
      // Create chapter document
      const chapterRef = subjectRef.collection('chapters').doc(chapterId)
      await chapterRef.set({
        id: chapterData.id,
        title: chapterData.title,
        description: chapterData.description,
        totalDuration: chapterData.totalDuration,
        subject: chapterData.subject,
        subjectIcon: chapterData.subjectIcon,
        subjectColor: chapterData.subjectColor,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      
      totalChapters++
      
      // Create lesson documents
      for (const lesson of chapterData.lessons) {
        console.log(`  📖 Adding lesson: ${lesson.title}`)
        
        const lessonRef = chapterRef.collection('lessons').doc(lesson.id)
        
        // Prepare lesson data
        const lessonData: any = {
          id: lesson.id,
          title: lesson.title,
          duration: lesson.duration,
          content: lesson.content,
          exercises: lesson.exercises || 0,
          createdAt: new Date(),
          updatedAt: new Date()
        }
        
        // Handle videos (both single videoUrl and multiple videos array)
        if (lesson.videos && lesson.videos.length > 0) {
          lessonData.videos = lesson.videos
          totalVideos += lesson.videos.length
          console.log(`    🎥 Added ${lesson.videos.length} videos`)
        } else if (lesson.videoUrl) {
          lessonData.videos = [{
            id: 'video-1',
            title: 'Vidéo 1',
            url: lesson.videoUrl,
            duration: lesson.duration
          }]
          totalVideos += 1
          console.log(`    🎥 Added 1 video`)
        }
        
        await lessonRef.set(lessonData)
        totalLessons++
      }
      
      console.log(`✅ Chapter "${chapterData.title}" migrated successfully`)
    }
    
    console.log('\n🎉 Migration completed successfully!')
    console.log(`📊 Summary:`)
    console.log(`   • ${totalChapters} chapters migrated`)
    console.log(`   • ${totalLessons} lessons created`)
    console.log(`   • ${totalVideos} videos added`)
    
  } catch (error) {
    console.error('❌ Migration failed:', error)
    throw error
  }
}

// Export the migration function
export { migrateVideoData }

// Run migration if this file is executed directly
if (require.main === module) {
  migrateVideoData()
    .then(() => {
      console.log('✅ Migration script completed')
      process.exit(0)
    })
    .catch((error) => {
      console.error('❌ Migration script failed:', error)
      process.exit(1)
    })
}
