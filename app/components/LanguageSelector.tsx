import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useLanguage, Language } from '../contexts/LanguageContext';

interface LanguageSelectorProps {
  onClose?: () => void;
}

const LanguageSelector = ({ onClose }: LanguageSelectorProps) => {
  const { language, setLanguage } = useLanguage();

  const languages: { code: Language; label: string; flag: string }[] = [
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
    { code: 'ht', label: 'Kreyòl', flag: '🇭🇹' },
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'es', label: 'Español', flag: '🇪🇸' },
  ];

  return (
    <View style={styles.container}>
      {languages.map((lang) => (
        <TouchableOpacity
          key={lang.code}
          style={[
            styles.languageButton,
            language === lang.code && styles.selectedLanguage
          ]}
          onPress={() => {
            setLanguage(lang.code);
            onClose?.();
          }}
        >
          <Text style={styles.flag}>{lang.flag}</Text>
          <Text style={[
            styles.label,
            language === lang.code && styles.selectedLabel
          ]}>
            {lang.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    padding: 10,
  },
  languageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    margin: 5,
    borderRadius: 10,
    backgroundColor: '#f0f0f0',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedLanguage: {
    borderColor: '#007AFF',
    backgroundColor: '#e6f2ff',
  },
  flag: {
    fontSize: 24,
    marginRight: 8,
  },
  label: {
    fontSize: 14,
    color: '#333',
  },
  selectedLabel: {
    fontWeight: 'bold',
    color: '#007AFF',
  },
});

export default LanguageSelector;
