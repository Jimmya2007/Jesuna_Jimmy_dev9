import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useAppTheme } from '../app/_layout';

interface ClassSelectionModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectClass: (className: string) => void;
}

const ClassSelectionModal: React.FC<ClassSelectionModalProps> = ({ visible, onClose, onSelectClass }) => {
  const theme = useAppTheme();
  const classes = [
    { id: '9af', name: '9ème Année Fondamentale', icon: '📚' },
    { id: 'ns4', name: 'Secondaire 4', icon: '🎓' },
    { id: 'philo', name: 'Philosophie', icon: '🤔' },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.modalContent, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Sélectionnez votre classe</Text>
          <ScrollView style={styles.classList}>
            {classes.map((cls) => (
              <TouchableOpacity
                key={cls.id}
                style={[styles.classItem, { backgroundColor: theme.colors.surface }]}
                onPress={() => {
                  onSelectClass(cls.id);
                  onClose();
                }}
              >
                <Text style={styles.classIcon}>{cls.icon}</Text>
                <Text style={[styles.className, { color: theme.colors.text }]}>{cls.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity style={[styles.closeButton, { backgroundColor: theme.colors.primary }]} onPress={onClose}>
            <Text style={styles.closeButtonText}>Fermer</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    borderRadius: 20,
    padding: 20,
    width: '90%',
    maxHeight: '70%',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  classList: {
    maxHeight: 300,
  },
  classItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  classIcon: {
    fontSize: 30,
    marginRight: 15,
  },
  className: {
    fontSize: 16,
    flex: 1,
  },
  closeButton: {
    marginTop: 20,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ClassSelectionModal;
