// app/contexts/AuthContext.tsx

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../config/firebaseConfig';

interface User {
  id: string;
  name: string;
  email: string;
  selectedClass?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  register: (fullName: string, email: string, password: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(true);

  // Écouter les changements d'état d'authentification au démarrage
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      try {
        if (firebaseUser) {
          // Utilisateur connecté - récupérer ses informations depuis Firestore
          try {
            const userDocRef = doc(db, 'users', firebaseUser.uid);
            const userDoc = await getDoc(userDocRef);
            
            if (userDoc.exists()) {
              const userData = userDoc.data();
              setUser({
                id: firebaseUser.uid,
                name: userData.name || userData.fullName || '',
                email: firebaseUser.email || '',
                selectedClass: userData.selectedClass,
              });
            } else {
              // Document utilisateur n'existe pas, créer un profil basique
              setUser({
                id: firebaseUser.uid,
                name: firebaseUser.displayName || '',
                email: firebaseUser.email || '',
              });
            }
          } catch (firestoreError: any) {
            // Si Firestore échoue (hors ligne), utiliser les données Firebase Auth
            console.warn('Firestore hors ligne, utilisation des données Auth:', firestoreError.message);
            setUser({
              id: firebaseUser.uid,
              name: firebaseUser.displayName || '',
              email: firebaseUser.email || '',
            });
          }
        } else {
          // Utilisateur non connecté
          setUser(null);
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des données utilisateur:', error);
        // Ne pas mettre user à null en cas d'erreur réseau
        // L'utilisateur peut rester connecté même hors ligne
      } finally {
        if (initializing) setInitializing(false);
        setLoading(false);
      }
    });

    // Cleanup subscription
    return () => unsubscribe();
  }, [initializing]);

  // Fonction d'inscription
  const register = async (fullName: string, email: string, password: string): Promise<boolean> => {
    try {
      // Créer l'utilisateur dans Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      // Sauvegarder les informations de l'utilisateur dans Firestore
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      await setDoc(userDocRef, {
        name: fullName,
        fullName: fullName,
        email: email.toLowerCase(),
        createdAt: new Date().toISOString(),
      });

      // onAuthStateChanged mettra à jour l'état automatiquement
      return true;
    } catch (error: any) {
      console.error('Erreur lors de l\'inscription:', error);
      throw error; // Propager l'erreur pour un traitement spécifique
    }
  };

  // Fonction de connexion
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // Connecter l'utilisateur avec Firebase Auth
      await signInWithEmailAndPassword(auth, email, password);
      // onAuthStateChanged mettra à jour l'état automatiquement
      return true;
    } catch (error: any) {
      console.error('Erreur lors de la connexion:', error);
      throw error; // Propager l'erreur pour un traitement spécifique
    }
  };

  // Fonction de déconnexion
  const logout = async (): Promise<void> => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook personnalisé pour utiliser le contexte d'authentification
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé à l\'intérieur d\'un AuthProvider');
  }
  return context;
};
