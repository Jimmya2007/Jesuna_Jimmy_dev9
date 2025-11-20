import React, { useState, useCallback } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Alert, StatusBar, Dimensions } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router, useLocalSearchParams } from 'expo-router'
import YoutubePlayer from 'react-native-youtube-iframe'
import { useAppTheme } from './_layout'
import BackButton from '../components/BackButton'

const { width, height } = Dimensions.get('window')

const VideoPlayerScreen = () => {
  const { colors, isDarkMode } = useAppTheme()
  const params = useLocalSearchParams()
  
  // Extract parameters from URL
  const videoUrl = params.url as string
  const title = params.title as string || 'Vidéo de cours'
  const subject = params.subject as string || 'Cours'
  const duration = params.duration as string || ''
  
  const [playing, setPlaying] = useState(false)
  const [isReady, setIsReady] = useState(false)

  // Extract YouTube video ID from URL
  const getYouTubeVideoId = (url: string): string | null => {
    if (!url) return null
    
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
    const match = url.match(regExp)
    
    return (match && match[2].length === 11) ? match[2] : null
  }

  const videoId = getYouTubeVideoId(videoUrl)

  const onStateChange = useCallback((state: string) => {
    if (state === 'ended') {
      setPlaying(false)
      Alert.alert(
        'Vidéo terminée',
        'Vous avez terminé de regarder cette vidéo. Souhaitez-vous retourner au cours ?',
        [
          {
            text: 'Rester ici',
            style: 'cancel',
          },
          {
            text: 'Retourner au cours',
            onPress: () => router.back(),
          },
        ]
      )
    }
  }, [])

  const onReady = useCallback(() => {
    setIsReady(true)
  }, [])

  const onError = useCallback((error: string) => {
    console.error('YouTube Player Error:', error)
    Alert.alert(
      'Erreur de lecture',
      'Impossible de charger la vidéo. Vérifiez votre connexion internet.',
      [
        {
          text: 'Réessayer',
          onPress: () => {
            // Force re-render
            setIsReady(false)
            setTimeout(() => setIsReady(true), 100)
          },
        },
        {
          text: 'Retour',
          onPress: () => router.back(),
        },
      ]
    )
  }, [])

  if (!videoId) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <View style={styles.errorContainer}>
          <BackButton />
          <View style={styles.errorContent}>
            <Text style={styles.errorIcon}>❌</Text>
            <Text style={[styles.errorTitle, { color: colors.text }]}>
              Vidéo non disponible
            </Text>
            <Text style={[styles.errorMessage, { color: colors.textSecondary }]}>
              L'URL de la vidéo n'est pas valide ou la vidéo n'est pas accessible.
            </Text>
            <TouchableOpacity 
              style={[styles.backButton, { backgroundColor: colors.primary }]}
              onPress={() => router.back()}
            >
              <Text style={styles.backButtonText}>Retour au cours</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: '#000000' }]}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      {/* Header with video info */}
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <BackButton />
        <View style={styles.videoInfo}>
          <Text style={[styles.videoTitle, { color: colors.text }]} numberOfLines={2}>
            {title}
          </Text>
          <View style={styles.videoMeta}>
            <Text style={[styles.subjectText, { color: colors.primary }]}>
              📚 {subject}
            </Text>
            {duration && (
              <Text style={[styles.durationText, { color: colors.textSecondary }]}>
                ⏱️ {duration}
              </Text>
            )}
          </View>
        </View>
      </View>

      {/* Video Player Container */}
      <View style={styles.videoContainer}>
        <YoutubePlayer
          height={width * 0.5625} // 16:9 aspect ratio
          width={width}
          play={playing}
          videoId={videoId}
          onChangeState={onStateChange}
          onReady={onReady}
          onError={onError}
          initialPlayerParams={{
            cc_lang_pref: 'fr',
            showClosedCaptions: true,
            modestbranding: true,
            rel: false,
            iv_load_policy: 3,
          }}
          webViewStyle={{
            backgroundColor: '#000000',
          }}
        />
        
        {/* Loading overlay */}
        {!isReady && (
          <View style={styles.loadingOverlay}>
            <Text style={styles.loadingText}>Chargement de la vidéo...</Text>
          </View>
        )}
      </View>

      {/* Controls */}
      <View style={[styles.controls, { backgroundColor: colors.background }]}>
        <TouchableOpacity
          style={[styles.playButton, { backgroundColor: colors.primary }]}
          onPress={() => setPlaying(!playing)}
          disabled={!isReady}
        >
          <Text style={styles.playButtonText}>
            {playing ? '⏸️ Pause' : '▶️ Lecture'}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.fullscreenButton, { backgroundColor: colors.surface }]}
          onPress={() => {
            Alert.alert(
              'Mode plein écran',
              'Tournez votre appareil en mode paysage pour une meilleure expérience.',
              [{ text: 'OK' }]
            )
          }}
        >
          <Text style={[styles.fullscreenButtonText, { color: colors.text }]}>
            🔳 Plein écran
          </Text>
        </TouchableOpacity>
      </View>

      {/* Bottom spacing for safe area */}
      <View style={styles.bottomSpacing} />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 16,
  },
  videoInfo: {
    flex: 1,
  },
  videoTitle: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24,
    marginBottom: 8,
  },
  videoMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  subjectText: {
    fontSize: 14,
    fontWeight: '600',
  },
  durationText: {
    fontSize: 14,
    fontWeight: '500',
  },
  videoContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    position: 'relative',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  controls: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 20,
    gap: 16,
  },
  playButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  playButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  fullscreenButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  fullscreenButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    padding: 24,
  },
  errorContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
  },
  errorIcon: {
    fontSize: 64,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  backButton: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  backButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  bottomSpacing: {
    height: 20,
  },
})

export default VideoPlayerScreen
