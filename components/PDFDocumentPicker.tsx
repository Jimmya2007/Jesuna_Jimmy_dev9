import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';

interface PDFDocumentPickerProps {
  onDocumentSelected?: (document: any) => void;
}

const PDFDocumentPicker: React.FC<PDFDocumentPickerProps> = ({ onDocumentSelected }) => {
  const handlePickDocument = () => {
    // Mock document picker - no actual file selection
    Alert.alert(
      'Document Picker',
      'Document selection is simulated in this frontend-only version',
      [
        {
          text: 'OK',
          onPress: () => {
            if (onDocumentSelected) {
              onDocumentSelected({
                name: 'sample.pdf',
                size: 1024,
                uri: 'mock://document.pdf'
              });
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={handlePickDocument}>
        <Text style={styles.buttonText}>📄 Sélectionner un PDF</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default PDFDocumentPicker;
