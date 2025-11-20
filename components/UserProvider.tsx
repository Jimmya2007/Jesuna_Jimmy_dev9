import {
  createUserWithEmailAndPassword, // <-- Importé pour l'envoi d'e-mail
  User as FirebaseUser,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, addDoc, collection, Timestamp, query, where, onSnapshot, deleteDoc, QuerySnapshot, DocumentData, orderBy } from 'firebase/firestore';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { auth, db } from '../config/firebaseConfig'; // <-- Assurez-vous que ce chemin est correct

// Le type pour votre utilisateur reste similaire
interface User {
  uid: string;
  fullName: string;
  email: string;
  selectedClass?: string;
  isGuest?: boolean;
}

// Type pour les résultats de quiz
interface QuizResult {
  userId: string;
  userName: string;
  subject: string;
  chapterId: string;
  chapterTitle: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  answers: Array<{
    questionId: number;
    question: string;
    userAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
  }>;
  completedAt: Date;
  selectedClass: string;
}

// Type pour les tâches
export interface Task {
  id?: string; // ID Firestore (optionnel lors de la création)
  userId: string;
  userName: string;
  title: string;
  time: string; // Format: "14:00 - 16:00"
  subject: string;
  color: string; // Couleur hex
  icon: string; // Emoji
  priority: 'high' | 'medium' | 'low';
  duration: string; // Format: "2h"
  date: Date; // Date de la tâche
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Type pour les sessions d'étude
export interface StudySession {
  id?: string;
  userId: string;
  userName: string;
  subject: string;
  duration: number; // en minutes
  date: Date;
  completed: boolean;
  icon: string;
  color: string;
  createdAt: Date;
}

// Type pour les objectifs
export interface Goal {
  id?: string;
  userId: string;
  userName: string;
  type: 'taskCompletion' | 'studyHours'; // Type d'objectif
  target: number; // Cible à atteindre
  progress: number; // Progression actuelle
  period: 'daily' | 'weekly' | 'monthly'; // Période
  startDate: Date; // Date de début de la période
  endDate: Date; // Date de fin de la période
  completed: boolean; // Si l'objectif est atteint
  createdAt: Date;
}

// Type pour la progression des matières
export interface SubjectProgress {
  id?: string;
  userId: string;
  subject: string; // Nom de la matière
  totalChapters: number; // Nombre total de chapitres
  completedChapters: number; // Chapitres complétés
  progress: number; // Pourcentage (0-100)
  lastUpdated: Date;
}

// Type pour les notes
export interface Note {
  id?: string;
  userId: string;
  userName: string;
  title: string;
  content: string;
  category?: string; // Optionnel: pour catégoriser les notes
  createdAt: Date;
  updatedAt: Date;
}

// Type pour les notes/grades scolaires
export interface Grade {
  id?: string;
  userId: string;
  userName: string;
  subject: string;
  type: string; // 'Devoir', 'Examen', 'Quiz', etc.
  score: number;
  maxScore: number;
  coefficient: number;
  period: string; // 'T1', 'T2', 'T3'
  date: Date;
  selectedClass: string;
  createdAt: Date;
}

// Le type pour le contexte est mis à jour
interface UserContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean; // Ajout pour une vérification facile
  isGuest: boolean; // Check if user is in guest mode
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  selectClass: (className: string) => Promise<void>;
  isClassLocked: (className: string) => boolean;
  clearAllData: () => Promise<void>;
  saveQuizResult: (quizData: Omit<QuizResult, 'userId' | 'userName' | 'completedAt' | 'selectedClass'>) => Promise<string>;
  continueAsGuest: () => void;
  // Fonctions pour gérer les tâches
  tasks: Task[];
  tasksLoading: boolean;
  addTask: (taskData: Omit<Task, 'id' | 'userId' | 'userName' | 'createdAt' | 'updatedAt' | 'completed'>) => Promise<string>;
  updateTask: (taskId: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  toggleTaskComplete: (taskId: string) => Promise<void>;
  getTasksByDate: (date: Date) => Task[];
  // Fonctions pour gérer les sessions d'étude
  studySessions: StudySession[];
  sessionsLoading: boolean;
  addStudySession: (sessionData: Omit<StudySession, 'id' | 'userId' | 'userName' | 'createdAt'>) => Promise<string>;
  getSessionsByDateRange: (startDate: Date, endDate: Date) => StudySession[];
  getTotalStudyHours: (startDate: Date, endDate: Date) => number;
  // Fonctions pour gérer les objectifs
  goals: Goal[];
  goalsLoading: boolean;
  addGoal: (goalData: Omit<Goal, 'id' | 'userId' | 'userName' | 'progress' | 'completed' | 'createdAt'>) => Promise<string>;
  updateGoalProgress: (goalId: string, progress: number) => Promise<void>;
  getActiveGoals: () => Goal[];
  deleteGoal: (goalId: string) => Promise<void>;
  // Fonctions pour gérer la progression des matières
  subjectProgress: SubjectProgress[];
  getSubjectProgress: (subject: string) => SubjectProgress | undefined;
  updateSubjectProgress: (subject: string, completedChapters: number, totalChapters: number) => Promise<void>;
  // Fonctions pour gérer les notes
  notes: Note[];
  notesLoading: boolean;
  addNote: (noteData: Omit<Note, 'id' | 'userId' | 'userName' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateNote: (noteId: string, updates: Partial<Note>) => Promise<void>;
  deleteNote: (noteId: string) => Promise<void>;
  // Fonctions pour gérer les notes scolaires/grades
  grades: Grade[];
  gradesLoading: boolean;
  addGrade: (gradeData: Omit<Grade, 'id' | 'userId' | 'userName' | 'createdAt'>) => Promise<string>;
  updateGrade: (gradeId: string, updates: Partial<Grade>) => Promise<void>;
  deleteGrade: (gradeId: string) => Promise<void>;
  getGradesBySubject: (subject: string) => Grade[];
  getGradesByPeriod: (period: string) => Grade[];
  calculateSubjectAverage: (subject: string, period?: string) => number;
  calculateGeneralAverage: (period?: string) => number;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true); // Commence à true
  const [isGuest, setIsGuest] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [studySessions, setStudySessions] = useState<StudySession[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [goalsLoading, setGoalsLoading] = useState(false);
  const [subjectProgress, setSubjectProgress] = useState<SubjectProgress[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [gradesLoading, setGradesLoading] = useState(false);

  // Écouteur d'état d'authentification
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        try {
          // Récupérer les données utilisateur depuis Firestore
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);
          
          if (userDoc.exists()) {
            const userData = userDoc.data();
            
            setUser({
              uid: firebaseUser.uid,
              fullName: userData.fullName,
              email: userData.email,
              selectedClass: userData.selectedClass || undefined,
            });
          } else {
            // Create a new user document without a class
            await setDoc(userDocRef, {
              uid: firebaseUser.uid,
              fullName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
              email: firebaseUser.email || '',
              selectedClass: '',
              createdAt: new Date().toISOString(),
            });
            
            setUser({
              uid: firebaseUser.uid,
              fullName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
              email: firebaseUser.email || '',
              selectedClass: undefined,
            });
          }
        } catch (error: any) {
          // If offline or error, create user from Firebase Auth data without class
          setUser({
            uid: firebaseUser.uid,
            fullName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
            email: firebaseUser.email || '',
            selectedClass: undefined,
          });
        }
      } else {
        // Si l'utilisateur n'est pas connecté
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe(); // Nettoyage
  }, []);

  // Fonction d'inscription avec Firebase
  const register = async (name: string, email: string, password: string) => {
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      await setDoc(doc(db, 'users', firebaseUser.uid), {
        uid: firebaseUser.uid,
        fullName: name,
        email: email.toLowerCase(),
        createdAt: new Date().toISOString(),
        selectedClass: '', // No class assigned - user must choose
      });
      
      // Note: Email verification removed for now to allow immediate access
      // Uncomment below to re-enable email verification:
      // await sendEmailVerification(firebaseUser);

    } finally {
      setLoading(false);
    }
  };

  // Fonction de connexion avec Firebase
  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // L'écouteur onAuthStateChanged s'occupera du reste
    } finally {
      setLoading(false);
    }
  };

  // Fonction de déconnexion avec Firebase
  const logout = async () => {
    setLoading(true);
    try {
      await signOut(auth);
      setUser(null);
      setIsGuest(false);
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour continuer en tant qu'invité
  const continueAsGuest = () => {
    setIsGuest(true);
    setUser({
      uid: 'guest',
      fullName: 'Invité',
      email: '',
      isGuest: true
    });
    setLoading(false);
  };

  // Fonction pour sélectionner une classe
  const selectClass = async (className: string) => {
    if (user) {
      // Guest users can select class but it won't be saved
      if (user.isGuest) {
        setUser({ ...user, selectedClass: className });
        return;
      }
      
      // Mise à jour optimiste de l'état local IMMÉDIATEMENT
      setUser({ ...user, selectedClass: className });
      
      try {
        // Ensuite sauvegarder dans Firebase
        const userDocRef = doc(db, 'users', user.uid);
        
        // Use setDoc with merge to create document if it doesn't exist
        await setDoc(userDocRef, {
          uid: user.uid,
          fullName: user.fullName,
          email: user.email,
          selectedClass: className,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (error: any) {
        // En cas d'erreur réseau, on garde l'état local
        // L'utilisateur peut continuer à utiliser l'app hors ligne
      }
    }
  };

  const isClassLocked = (className: string) => {
    if (!user || !user.selectedClass) return false;
    return user.selectedClass !== className;
  };

  // clearAllData est maintenant essentiellement la même chose que logout
  const clearAllData = async () => {
    await logout();
  };

  // Fonction pour sauvegarder les résultats d'un quiz
  const saveQuizResult = async (
    quizData: Omit<QuizResult, 'userId' | 'userName' | 'completedAt' | 'selectedClass'>
  ): Promise<string> => {
    if (!user) {
      throw new Error('User must be logged in to save quiz results');
    }

    if (user.isGuest) {
      throw new Error('Guest users must sign up to save quiz results');
    }

    if (!user.selectedClass) {
      throw new Error('User must have a selected class to save quiz results');
    }

    try {
      // Créer le document de résultat complet
      const quizResult: Omit<QuizResult, 'completedAt'> & { completedAt: Timestamp } = {
        userId: user.uid,
        userName: user.fullName,
        selectedClass: user.selectedClass,
        ...quizData,
        completedAt: Timestamp.now(),
      };

      // Ajouter le document à la collection quizResults
      const docRef = await addDoc(collection(db, 'quizResults'), quizResult);
      
      return docRef.id;
    } catch (error: any) {
      throw error;
    }
  };

  // ========== FONCTIONS POUR GÉRER LES TÂCHES ==========

  // Écouter les tâches de l'utilisateur en temps réel
  useEffect(() => {
    if (!user || user.isGuest) {
      setTasks([]);
      return;
    }
    setTasksLoading(true);
    const tasksQuery = query(
      collection(db, 'tasks'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(tasksQuery, (snapshot: QuerySnapshot<DocumentData>) => {
      const tasksData: Task[] = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          date: data.date?.toDate() || new Date(),
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        } as Task;
      });
      setTasks(tasksData);
      setTasksLoading(false);
    }, (error) => {
      setTasksLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Ajouter une nouvelle tâche
  const addTask = async (
    taskData: Omit<Task, 'id' | 'userId' | 'userName' | 'createdAt' | 'updatedAt' | 'completed'>
  ): Promise<string> => {
    if (!user) {
      throw new Error('User must be logged in to add tasks');
    }

    if (user.isGuest) {
      throw new Error('Guest users cannot save tasks');
    }

    try {
      const newTask = {
        userId: user.uid,
        userName: user.fullName,
        ...taskData,
        completed: false,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        date: Timestamp.fromDate(taskData.date),
      };

      const docRef = await addDoc(collection(db, 'tasks'), newTask);
      
      return docRef.id;
    } catch (error: any) {
      throw error;
    }
  };

  // Mettre à jour une tâche
  const updateTask = async (taskId: string, updates: Partial<Task>): Promise<void> => {
    if (!user || user.isGuest) {
      throw new Error('User must be logged in to update tasks');
    }

    try {
      const taskRef = doc(db, 'tasks', taskId);
      const updateData: any = {
        ...updates,
        updatedAt: Timestamp.now(),
      };

      // Convert Date to Timestamp if date is being updated
      if (updates.date) {
        updateData.date = Timestamp.fromDate(updates.date);
      }

      await updateDoc(taskRef, updateData);
    } catch (error: any) {
      throw error;
    }
  };

  // Supprimer une tâche
  const deleteTask = async (taskId: string): Promise<void> => {
    if (!user || user.isGuest) {
      throw new Error('User must be logged in to delete tasks');
    }

    try {
      await deleteDoc(doc(db, 'tasks', taskId));
    } catch (error: any) {
      throw error;
    }
  };

  // Basculer l'état de complétion d'une tâche
  const toggleTaskComplete = async (taskId: string): Promise<void> => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) {
      throw new Error('Task not found');
    }

    const wasCompleted = task.completed;
    await updateTask(taskId, { completed: !task.completed });

    // Mettre à jour les objectifs de complétion de tâches
    if (!wasCompleted && user && !user.isGuest) {
      // La tâche vient d'être complétée, mettre à jour les objectifs actifs
      const activeTaskGoals = goals.filter(goal => 
        goal.type === 'taskCompletion' && 
        new Date(goal.endDate) >= new Date() &&
        !goal.completed
      );

      for (const goal of activeTaskGoals) {
        // Compter les tâches complétées dans la période de l'objectif
        const completedTasksInPeriod = tasks.filter(t => {
          const taskDate = new Date(t.date);
          return t.completed && 
                 taskDate >= new Date(goal.startDate) && 
                 taskDate <= new Date(goal.endDate);
        }).length;

        // La tâche actuelle n'est pas encore dans la liste mise à jour, donc on ajoute 1
        const newProgress = completedTasksInPeriod + 1;
        
        if (goal.id) {
          await updateGoalProgress(goal.id, newProgress);
        }
      }
    }
  };

  // Obtenir les tâches par date
  const getTasksByDate = (date: Date): Task[] => {
    return tasks.filter(task => {
      const taskDate = new Date(task.date);
      return taskDate.toDateString() === date.toDateString();
    });
  };

  // ========== FONCTIONS POUR GÉRER LES SESSIONS D'ÉTUDE ==========

  // Écouter les sessions d'étude de l'utilisateur en temps réel
  useEffect(() => {
    if (!user || user.isGuest) {
      setStudySessions([]);
      return;
    }

    setSessionsLoading(true);
    const sessionsQuery = query(
      collection(db, 'studySessions'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(sessionsQuery, (snapshot: QuerySnapshot<DocumentData>) => {
      const sessionsData: StudySession[] = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          date: data.date?.toDate() || new Date(),
          createdAt: data.createdAt?.toDate() || new Date(),
        } as StudySession;
      });
      setStudySessions(sessionsData);
      setSessionsLoading(false);
    }, (error) => {
      setSessionsLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Ajouter une nouvelle session d'étude
  const addStudySession = async (
    sessionData: Omit<StudySession, 'id' | 'userId' | 'userName' | 'createdAt'>
  ): Promise<string> => {
    if (!user) {
      throw new Error('User must be logged in to add study sessions');
    }

    if (user.isGuest) {
      throw new Error('Guest users cannot save study sessions');
    }

    try {
      const newSession = {
        userId: user.uid,
        userName: user.fullName,
        ...sessionData,
        createdAt: Timestamp.now(),
        date: Timestamp.fromDate(sessionData.date),
      };

      const docRef = await addDoc(collection(db, 'studySessions'), newSession);
      
      // Update study hours goals if the session is completed
      if (sessionData.completed) {
        const activeStudyGoals = goals.filter(goal => 
          goal.type === 'studyHours' && 
          new Date(goal.endDate) >= new Date() &&
          !goal.completed
        );

        for (const goal of activeStudyGoals) {
          // Calculate total study hours in the goal period
          const sessionsInPeriod = studySessions.filter(session => {
            const sessionDate = new Date(session.date);
            return session.completed &&
                   sessionDate >= new Date(goal.startDate) && 
                   sessionDate <= new Date(goal.endDate);
          });
          
          // Add the current session duration
          const totalMinutes = sessionsInPeriod.reduce((total, session) => total + session.duration, 0) + sessionData.duration;
          const newProgress = Math.round((totalMinutes / 60) * 10) / 10; // Convert to hours with 1 decimal
          
          if (goal.id) {
            await updateGoalProgress(goal.id, newProgress);
          }
        }
      }
      
      return docRef.id;
    } catch (error: any) {
      throw error;
    }
  };

  // Obtenir les sessions par plage de dates
  const getSessionsByDateRange = (startDate: Date, endDate: Date): StudySession[] => {
    return studySessions.filter(session => {
      const sessionDate = new Date(session.date);
      return sessionDate >= startDate && sessionDate <= endDate;
    });
  };

  // Calculer le total d'heures d'étude
  const getTotalStudyHours = (startDate: Date, endDate: Date): number => {
    const sessions = getSessionsByDateRange(startDate, endDate);
    const totalMinutes = sessions.reduce((total, session) => total + session.duration, 0);
    return Math.round((totalMinutes / 60) * 10) / 10; // Arrondi à 1 décimale
  };

  // ========== FONCTIONS POUR GÉRER LES OBJECTIFS ==========

  // Écouter les objectifs de l'utilisateur en temps réel
  useEffect(() => {
    if (!user || user.isGuest) {
      setGoals([]);
      return;
    }
    setGoalsLoading(true);
    const goalsQuery = query(
      collection(db, 'goals'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(goalsQuery, (snapshot: QuerySnapshot<DocumentData>) => {
      const goalsData: Goal[] = snapshot.docs.map(doc => {
        const data = doc.data();
        const goal = {
          id: doc.id,
          ...data,
          startDate: data.startDate?.toDate() || new Date(),
          endDate: data.endDate?.toDate() || new Date(),
          createdAt: data.createdAt?.toDate() || new Date(),
        } as Goal;
        
        return goal;
      });
      
      setGoals(goalsData);
      setGoalsLoading(false);
    }, (error) => {
      setGoalsLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Calculer les dates de début et fin selon la période
  const calculatePeriodDates = (period: 'daily' | 'weekly' | 'monthly'): { startDate: Date, endDate: Date } => {
    const now = new Date();
    let startDate = new Date();
    let endDate = new Date();

    if (period === 'daily') {
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(23, 59, 59, 999);
    } else if (period === 'weekly') {
      const dayOfWeek = now.getDay();
      const monday = new Date(now);
      monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
      monday.setHours(0, 0, 0, 0);
      startDate = monday;
      endDate = new Date(monday);
      endDate.setDate(monday.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
    } else if (period === 'monthly') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      endDate.setHours(23, 59, 59, 999);
    }

    return { startDate, endDate };
  };

  // Ajouter un nouvel objectif
  const addGoal = async (
    goalData: Omit<Goal, 'id' | 'userId' | 'userName' | 'progress' | 'completed' | 'createdAt'>
  ): Promise<string> => {
    if (!user) {
      throw new Error('User must be logged in to add goals');
    }

    if (user.isGuest) {
      throw new Error('Guest users cannot save goals');
    }

    try {
      // Calculate initial progress based on existing data
      let initialProgress = 0;
      
      if (goalData.type === 'taskCompletion') {
        // Count completed tasks in the goal period
        initialProgress = tasks.filter(task => {
          const taskDate = new Date(task.date);
          return task.completed && 
                 taskDate >= goalData.startDate && 
                 taskDate <= goalData.endDate;
        }).length;
      } else if (goalData.type === 'studyHours') {
        // Calculate study hours in the goal period
        const sessionsInPeriod = studySessions.filter(session => {
          const sessionDate = new Date(session.date);
          return session.completed &&
                 sessionDate >= goalData.startDate && 
                 sessionDate <= goalData.endDate;
        });
        const totalMinutes = sessionsInPeriod.reduce((total, session) => total + session.duration, 0);
        initialProgress = Math.round((totalMinutes / 60) * 10) / 10; // Convert to hours with 1 decimal
      }

      const newGoal = {
        userId: user.uid,
        userName: user.fullName,
        ...goalData,
        progress: initialProgress,
        completed: initialProgress >= goalData.target,
        createdAt: Timestamp.now(),
        startDate: Timestamp.fromDate(goalData.startDate),
        endDate: Timestamp.fromDate(goalData.endDate),
      };

      const docRef = await addDoc(collection(db, 'goals'), newGoal);
      
      return docRef.id;
    } catch (error: any) {
      throw new Error(`Failed to create goal: ${error.message || error}`);
    }
  };

  // Mettre à jour la progression d'un objectif
  const updateGoalProgress = async (goalId: string, progress: number): Promise<void> => {
    if (!user) {
      throw new Error('User must be logged in to update goals');
    }

    try {
      const goalRef = doc(db, 'goals', goalId);
      const goal = goals.find(g => g.id === goalId);
      
      if (!goal) return;

      const completed = progress >= goal.target;
      
      await updateDoc(goalRef, {
        progress,
        completed
      });
    } catch (error: any) {
      throw error;
    }
  };

  // Obtenir les objectifs actifs (non expirés)
  const getActiveGoals = (): Goal[] => {
    const now = new Date();
    const activeGoals = goals.filter(goal => {
      const goalEndDate = new Date(goal.endDate);
      const isActive = goalEndDate >= now;
      
      return isActive;
    });
    
    return activeGoals;
  };

  // Supprimer un objectif
  const deleteGoal = async (goalId: string): Promise<void> => {
    if (!user) {
      throw new Error('User must be logged in to delete goals');
    }

    try {
      await deleteDoc(doc(db, 'goals', goalId));
    } catch (error: any) {
      throw error;
    }
  };

  // ========== FONCTIONS POUR GÉRER LES NOTES ==========

  // Écouter les notes de l'utilisateur en temps réel
  useEffect(() => {
    if (!user || user.isGuest) {
      setNotes([]);
      return;
    }

    setNotesLoading(true);
    const notesQuery = query(
      collection(db, 'notes'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(notesQuery, (snapshot: QuerySnapshot<DocumentData>) => {
      const notesData: Note[] = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        } as Note;
      });
      setNotes(notesData);
      setNotesLoading(false);
    }, (error) => {
      setNotesLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Ajouter une nouvelle note
  const addNote = async (
    noteData: Omit<Note, 'id' | 'userId' | 'userName' | 'createdAt' | 'updatedAt'>
  ): Promise<string> => {
    if (!user) {
      throw new Error('User must be logged in to add notes');
    }

    if (user.isGuest) {
      throw new Error('Guest users cannot save notes');
    }

    try {
      const newNote = {
        userId: user.uid,
        userName: user.fullName,
        ...noteData,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      const docRef = await addDoc(collection(db, 'notes'), newNote);
      return docRef.id;
    } catch (error: any) {
      throw error;
    }
  };

  // Mettre à jour une note
  const updateNote = async (noteId: string, updates: Partial<Note>): Promise<void> => {
    if (!user || user.isGuest) {
      throw new Error('User must be logged in to update notes');
    }

    try {
      const noteRef = doc(db, 'notes', noteId);
      const updateData: any = {
        ...updates,
        updatedAt: Timestamp.now(),
      };

      await updateDoc(noteRef, updateData);
    } catch (error: any) {
      throw error;
    }
  };

  // Supprimer une note
  const deleteNote = async (noteId: string): Promise<void> => {
    if (!user || user.isGuest) {
      throw new Error('User must be logged in to delete notes');
    }

    try {
      await deleteDoc(doc(db, 'notes', noteId));
    } catch (error: any) {
      throw error;
    }
  };

  // ========== FONCTIONS POUR GÉRER LA PROGRESSION DES MATIÈRES ==========

  // Écouter la progression des matières en temps réel
  useEffect(() => {
    if (!user || user.isGuest) {
      setSubjectProgress([]);
      return;
    }

    const progressQuery = query(
      collection(db, 'subjectProgress'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(progressQuery, (snapshot: QuerySnapshot<DocumentData>) => {
      const progressData: SubjectProgress[] = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          lastUpdated: data.lastUpdated?.toDate() || new Date(),
        } as SubjectProgress;
      });
      setSubjectProgress(progressData);
    });

    return () => unsubscribe();
  }, [user]);

  // Obtenir la progression d'une matière
  const getSubjectProgress = (subject: string): SubjectProgress | undefined => {
    return subjectProgress.find(p => p.subject === subject);
  };

  // Mettre à jour la progression d'une matière
  const updateSubjectProgress = async (
    subject: string,
    completedChapters: number,
    totalChapters: number
  ): Promise<void> => {
    if (!user || user.isGuest) {
      throw new Error('User must be logged in to update progress');
    }

    try {
      const progress = totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0;
      
      // Chercher si la progression existe déjà
      const existingProgress = subjectProgress.find(p => p.subject === subject);

      if (existingProgress && existingProgress.id) {
        // Mettre à jour
        const progressRef = doc(db, 'subjectProgress', existingProgress.id);
        await updateDoc(progressRef, {
          completedChapters,
          totalChapters,
          progress,
          lastUpdated: Timestamp.now()
        });
      } else {
        // Créer nouveau
        await addDoc(collection(db, 'subjectProgress'), {
          userId: user.uid,
          subject,
          completedChapters,
          totalChapters,
          progress,
          lastUpdated: Timestamp.now()
        });
      }
    } catch (error: any) {
      throw error;
    }
  };

  // ========== FONCTIONS POUR GÉRER LES NOTES SCOLAIRES/GRADES ==========

  // Écouter les notes en temps réel
  useEffect(() => {
    if (!user || user.isGuest) {
      setGrades([]);
      return;
    }

    setGradesLoading(true);
    const gradesQuery = query(
      collection(db, 'grades'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(gradesQuery, (snapshot: QuerySnapshot<DocumentData>) => {
      const gradesData: Grade[] = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          date: data.date?.toDate() || new Date(),
          createdAt: data.createdAt?.toDate() || new Date(),
        } as Grade;
      });
      
      // Sort by date in descending order (newest first)
      gradesData.sort((a, b) => b.date.getTime() - a.date.getTime());
      
      setGrades(gradesData);
      setGradesLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Ajouter une nouvelle note
  const addGrade = async (
    gradeData: Omit<Grade, 'id' | 'userId' | 'userName' | 'createdAt'>
  ): Promise<string> => {
    if (!user || user.isGuest) {
      throw new Error('Utilisateur non authentifié');
    }

    try {
      const docRef = await addDoc(collection(db, 'grades'), {
        ...gradeData,
        userId: user.uid,
        userName: user.fullName,
        selectedClass: user.selectedClass || '',
        date: Timestamp.fromDate(gradeData.date),
        createdAt: Timestamp.now()
      });
      return docRef.id;
    } catch (error: any) {
      throw error;
    }
  };

  // Mettre à jour une note
  const updateGrade = async (gradeId: string, updates: Partial<Grade>): Promise<void> => {
    if (!user || user.isGuest) {
      throw new Error('Utilisateur non authentifié');
    }

    try {
      const updateData = { ...updates };
      if (updates.date) {
        updateData.date = Timestamp.fromDate(updates.date) as any;
      }
      await updateDoc(doc(db, 'grades', gradeId), updateData);
    } catch (error: any) {
      throw error;
    }
  };

  // Supprimer une note
  const deleteGrade = async (gradeId: string): Promise<void> => {
    if (!user || user.isGuest) {
      throw new Error('Utilisateur non authentifié');
    }

    try {
      await deleteDoc(doc(db, 'grades', gradeId));
    } catch (error: any) {
      throw error;
    }
  };

  // Obtenir les notes par matière
  const getGradesBySubject = (subject: string): Grade[] => {
    return grades.filter(grade => grade.subject === subject);
  };

  // Obtenir les notes par période
  const getGradesByPeriod = (period: string): Grade[] => {
    return grades.filter(grade => grade.period === period);
  };

  // Calculer la moyenne d'une matière
  const calculateSubjectAverage = (subject: string, period?: string): number => {
    let subjectGrades = getGradesBySubject(subject);
    
    if (period) {
      subjectGrades = subjectGrades.filter(grade => grade.period === period);
    }

    if (subjectGrades.length === 0) return 0;

    let totalPoints = 0;
    let totalCoefficients = 0;

    subjectGrades.forEach(grade => {
      const gradeOn10 = (grade.score / grade.maxScore) * 10;
      totalPoints += gradeOn10 * grade.coefficient;
      totalCoefficients += grade.coefficient;
    });

    return totalCoefficients > 0 ? totalPoints / totalCoefficients : 0;
  };

  // Calculer la moyenne générale
  const calculateGeneralAverage = (period?: string): number => {
    let filteredGrades = grades;
    
    if (period) {
      filteredGrades = getGradesByPeriod(period);
    }

    if (filteredGrades.length === 0) return 0;

    // Grouper par matière
    const subjectAverages: { [subject: string]: number } = {};
    const subjects = [...new Set(filteredGrades.map(grade => grade.subject))];

    subjects.forEach(subject => {
      subjectAverages[subject] = calculateSubjectAverage(subject, period);
    });

    // Calculer la moyenne générale (moyenne des moyennes par matière)
    const averages = Object.values(subjectAverages).filter(avg => avg > 0);
    return averages.length > 0 ? averages.reduce((sum, avg) => sum + avg, 0) / averages.length : 0;
  };

  return (
    <UserContext.Provider value={{
      user,
      loading,
      isAuthenticated: !!user && !isGuest, // Authenticated means real user, not guest
      isGuest,
      login,
      logout,
      register,
      selectClass,
      isClassLocked,
      clearAllData,
      saveQuizResult,
      continueAsGuest,
      // Fonctions et états pour les tâches
      tasks,
      tasksLoading,
      addTask,
      updateTask,
      deleteTask,
      toggleTaskComplete,
      getTasksByDate,
      // Fonctions et états pour les sessions d'étude
      studySessions,
      sessionsLoading,
      addStudySession,
      getSessionsByDateRange,
      getTotalStudyHours,
      // Fonctions et états pour les objectifs
      goals,
      goalsLoading,
      addGoal,
      updateGoalProgress,
      getActiveGoals,
      deleteGoal,
      // Fonctions et états pour la progression des matières
      subjectProgress,
      getSubjectProgress,
      updateSubjectProgress,
      // Fonctions et états pour les notes
      notes,
      notesLoading,
      addNote,
      updateNote,
      deleteNote,
      // Fonctions et états pour les grades
      grades,
      gradesLoading,
      addGrade,
      updateGrade,
      deleteGrade,
      getGradesBySubject,
      getGradesByPeriod,
      calculateSubjectAverage,
      calculateGeneralAverage
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

// Export du type QuizResult pour utilisation dans d'autres composants
export type { QuizResult };
