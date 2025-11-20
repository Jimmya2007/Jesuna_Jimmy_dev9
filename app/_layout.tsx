import { ThemeProvider, DefaultTheme } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { createContext, useContext, useMemo, useState, useEffect } from 'react';
import { useColorScheme, ActivityIndicator, View, Text } from 'react-native';
import { UserProvider, useUser } from '../components/UserProvider';
import { DrawerProvider } from '../components/DrawerProvider';
import { LanguageProvider } from './contexts/LanguageContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoadingScreen from '../components/LoadingScreen';
import MenuDrawer from '../components/MenuDrawer';
import NotificationDrawer from '../components/NotificationDrawer';
import ErrorBoundary from '../components/ErrorBoundary';

const AppThemeContext = createContext<any>(null);

export const useAppTheme = () => useContext(AppThemeContext);

// Composant de protection des routes
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    if (loading || isNavigating) return;

    const inAuthGroup = segments[0] === '(auth)';

    // If user is authenticated and on auth pages, redirect to tabs
    if (user && inAuthGroup) {
      setIsNavigating(true);
      setTimeout(() => {
        router.replace('/(tabs)');
        setIsNavigating(false);
      }, 100);
    }
    // Allow everyone to access tabs and index - no restrictions
  }, [user, loading, segments]);

  // Afficher un écran de chargement pendant la vérification
  // if (loading || isNavigating) {
  //   return <LoadingScreen message="Chargement..." />;
  // }

  return <>{children}</>;
}

export default function RootLayout() {
  const systemScheme = useColorScheme();
  const [overrideDark, setOverrideDark] = useState<boolean | null>(false);

  const isDark = overrideDark !== null ? overrideDark : systemScheme === 'dark';

  const lightColors = {
    primary: '#007AFF',
    background: '#FFFFFF',
    card: '#FFFFFF',
    surface: '#F9FAFB',
    homeBackground: '#DBEAFE',
    text: '#000000',
    textSecondary: '#000000',
    textTertiary: '#000000',
    border: '#E5E7EB',
    notification: '#FF3B30'
  };

  const darkColors = {
    primary: '#60A5FA',
    background: '#0B1220',
    card: '#0F172A',
    surface: '#111827',
    homeBackground: '#0B1220',
    text: '#F3F4F6',
    textSecondary: '#CBD5E1',
    textTertiary: '#94A3B8',
    border: '#1F2937',
    notification: '#F87171'
  };

  const theme = useMemo(() => ({
    colors: isDark ? darkColors : lightColors,
    dark: isDark,
    isDarkMode: isDark,
    toggleTheme: () => setOverrideDark(prev => (prev === null ? !isDark : !prev)),
    setTheme: (dark: boolean) => setOverrideDark(dark),
  }), [isDark]);

  return (
    <ErrorBoundary>
      <AppThemeContext.Provider value={theme}>
        <ThemeProvider value={DefaultTheme}>
          <ErrorBoundary>
            <AuthProvider>
              <ErrorBoundary>
                <UserProvider>
                  <ErrorBoundary>
                    <DrawerProvider>
                      <ErrorBoundary>
                        <LanguageProvider>
                          <ErrorBoundary>
                            <ProtectedRoute>
                              <Stack screenOptions={{ headerShown: false }} initialRouteName="(tabs)">
                                <Stack.Screen name="(auth)" options={{ headerShown: false }} />
                                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                                <Stack.Screen name="settings" options={{ headerShown: false }} />
                                <Stack.Screen name="subject" options={{ headerShown: false }} />
                                <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
                              </Stack>
                              <MenuDrawer />
                              <NotificationDrawer />
                            </ProtectedRoute>
                            <StatusBar style={isDark ? 'light' : 'dark'} />
                          </ErrorBoundary>
                        </LanguageProvider>
                      </ErrorBoundary>
                    </DrawerProvider>
                  </ErrorBoundary>
                </UserProvider>
              </ErrorBoundary>
            </AuthProvider>
          </ErrorBoundary>
        </ThemeProvider>
      </AppThemeContext.Provider>
    </ErrorBoundary>
  );
}
