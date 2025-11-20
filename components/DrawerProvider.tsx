import React, { createContext, ReactNode, useContext, useState } from 'react';

export interface Notification {
  id: string;
  icon: string;
  iconBg: string;
  title: string;
  body: string;
  time: string;
  category?: string;
  unread: boolean;
}

interface DrawerContextType {
  openMenuDrawer: () => void;
  closeMenuDrawer: () => void;
  openNotificationDrawer: () => void;
  closeNotificationDrawer: () => void;
  unreadCount: number;
  isMenuOpen: boolean;
  isNotificationOpen: boolean;
  notifications: Notification[];
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  addNotification: (notification: Omit<Notification, 'id'>) => void;
}

const DrawerContext = createContext<DrawerContextType | undefined>(undefined);

const INITIAL_NOTIFICATIONS: Notification[] = [
  { 
    id: '1',
    icon: '📝', 
    iconBg: '#dbeafe', 
    title: 'Nouveau devoir posté', 
    body: 'Le professeur de mathématiques a ajouté un nouveau devoir pour vendredi.', 
    time: 'Il y a 2h', 
    category: 'Devoirs',
    unread: true 
  },
  { 
    id: '2',
    icon: '⏰', 
    iconBg: '#fef3c7', 
    title: 'Rappel important', 
    body: 'N\'oubliez pas de réviser vos notes de biologie pour l\'examen de demain.', 
    time: 'Il y a 5h', 
    category: 'Examens',
    unread: true 
  },
  { 
    id: '3',
    icon: '🎯', 
    iconBg: '#d1fae5', 
    title: 'Objectif atteint', 
    body: 'Félicitations ! Vous avez complété 10 cours cette semaine.', 
    time: 'Il y a 8h', 
    category: 'Progrès',
    unread: true 
  },
  { 
    id: '4',
    icon: '📅', 
    iconBg: '#e9d5ff', 
    title: 'Mise à jour du programme', 
    body: 'Le cours d\'histoire a été déplacé en salle 204 aujourd\'hui.', 
    time: 'Hier', 
    category: 'Emploi du temps',
    unread: false 
  },
  { 
    id: '5',
    icon: '📊', 
    iconBg: '#fecaca', 
    title: 'Nouvelle note disponible', 
    body: 'Votre note pour le test de physique est maintenant disponible.', 
    time: 'Il y a 2 jours', 
    category: 'Notes',
    unread: false 
  },
];

export const DrawerProvider = ({ children }: { children: ReactNode }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);

  const unreadCount = notifications.filter(n => n.unread).length;

  const openMenuDrawer = () => setIsMenuOpen(true);
  const closeMenuDrawer = () => setIsMenuOpen(false);
  const openNotificationDrawer = () => setIsNotificationOpen(true);
  const closeNotificationDrawer = () => setIsNotificationOpen(false);

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id 
          ? { ...notification, unread: false }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, unread: false }))
    );
  };

  const addNotification = (notification: Omit<Notification, 'id'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(), // Simple ID generation
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  return (
    <DrawerContext.Provider value={{
      openMenuDrawer,
      closeMenuDrawer,
      openNotificationDrawer,
      closeNotificationDrawer,
      unreadCount,
      isMenuOpen,
      isNotificationOpen,
      notifications,
      markAsRead,
      markAllAsRead,
      addNotification
    }}>
      {children}
    </DrawerContext.Provider>
  );
};

export const useDrawer = () => {
  const context = useContext(DrawerContext);
  if (!context) {
    throw new Error('useDrawer must be used within DrawerProvider');
  }
  return context;
};
