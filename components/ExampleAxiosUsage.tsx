import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { api } from '../utils/apiClient';
import { useApi, useMotivationalQuote } from '../hooks/useApi';
import { ExternalApiService } from '../services/externalApiService';

// Example component showing different ways to use axios
export const ExampleAxiosUsage: React.FC = () => {
  const [manualData, setManualData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Using the custom hook
  const { data: quoteData, loading: quoteLoading, error: quoteError, refetch } = useMotivationalQuote();

  // Manual API call example
  const fetchDataManually = async () => {
    setLoading(true);
    try {
      // Example 1: Simple GET request
      const response = await api.get('https://jsonplaceholder.typicode.com/posts/1');
      setManualData(response);
      Alert.alert('Success', 'Data fetched successfully!');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  // POST request example
  const createPost = async () => {
    try {
      const newPost = {
        title: 'My Study Session',
        body: 'Had a great study session today!',
        userId: 1,
      };

      const response = await api.post('https://jsonplaceholder.typicode.com/posts', newPost);
      Alert.alert('Success', `Post created with ID: ${response.id}`);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  // Using service class
  const getMotivationalQuote = async () => {
    const result = await ExternalApiService.getMotivationalQuote();
    if (result.success) {
      Alert.alert('Motivational Quote', `"${result.data.content}" - ${result.data.author}`);
    } else {
      Alert.alert('Error', result.error || 'Failed to fetch quote');
    }
  };

  // Multiple concurrent requests
  const fetchMultipleData = async () => {
    setLoading(true);
    try {
      // Using Promise.all for concurrent requests
      const [posts, users, comments] = await Promise.all([
        api.get('https://jsonplaceholder.typicode.com/posts?_limit=5'),
        api.get('https://jsonplaceholder.typicode.com/users?_limit=3'),
        api.get('https://jsonplaceholder.typicode.com/comments?_limit=5'),
      ]);

      Alert.alert(
        'Multiple Data Fetched',
        `Posts: ${posts.length}, Users: ${users.length}, Comments: ${comments.length}`
      );
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Axios Usage Examples</Text>

      {/* Hook-based API call */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Using Custom Hook:</Text>
        {quoteLoading ? (
          <Text>Loading quote...</Text>
        ) : quoteError ? (
          <Text style={styles.error}>Error: {quoteError}</Text>
        ) : quoteData ? (
          <View>
            <Text style={styles.quote}>"{quoteData.content}"</Text>
            <Text style={styles.author}>- {quoteData.author}</Text>
            <TouchableOpacity style={styles.button} onPress={refetch}>
              <Text style={styles.buttonText}>Get New Quote</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>

      {/* Manual API calls */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Manual API Calls:</Text>
        
        <TouchableOpacity 
          style={[styles.button, loading && styles.buttonDisabled]} 
          onPress={fetchDataManually}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Loading...' : 'Fetch Data (GET)'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={createPost}>
          <Text style={styles.buttonText}>Create Post (POST)</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={getMotivationalQuote}>
          <Text style={styles.buttonText}>Get Quote (Service)</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, loading && styles.buttonDisabled]} 
          onPress={fetchMultipleData}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Loading...' : 'Fetch Multiple (Concurrent)'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Display manual data */}
      {manualData && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Fetched Data:</Text>
          <Text style={styles.dataText}>Title: {manualData.title}</Text>
          <Text style={styles.dataText}>Body: {manualData.body}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    marginBottom: 20,
    padding: 15,
    backgroundColor: 'white',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    marginVertical: 5,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  quote: {
    fontSize: 16,
    fontStyle: 'italic',
    marginBottom: 5,
    color: '#333',
  },
  author: {
    fontSize: 14,
    textAlign: 'right',
    color: '#666',
    marginBottom: 10,
  },
  error: {
    color: 'red',
    fontSize: 14,
  },
  dataText: {
    fontSize: 14,
    marginBottom: 5,
    color: '#333',
  },
});
