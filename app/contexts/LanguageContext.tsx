import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Language = 'fr' | 'ht' | 'en' | 'es';

interface Translations {
  [key: string]: {
    [lang in Language]: string;
  };
}

const translations: Translations = {
  welcome: {
    fr: 'Bienvenue',
    ht: 'Byenveni',
    en: 'Welcome',
    es: 'Bienvenido'
  },
  home: {
    fr: 'Accueil',
    ht: 'Akèy',
    en: 'Home',
    es: 'Inicio'
  },
  courses: {
    fr: 'Cours',
    ht: 'Kou',
    en: 'Courses',
    es: 'Cursos'
  },
  profile: {
    fr: 'Profil',
    ht: 'Pwofil',
    en: 'Profile',
    es: 'Perfil'
  },
  settings: {
    fr: 'Paramètres',
    ht: 'Paramèt',
    en: 'Settings',
    es: 'Configuración'
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>('fr');

  const t = (key: string): string => {
    return translations[key]?.[language] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};
