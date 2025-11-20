import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Base URL for your API (you can set this in environment variables)
const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://your-api-url.com/api';

// Create axios instance with default configuration
const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000, // 15 seconds timeout for mobile
  headers: {
    'Content-Type': 'application/json',
  },
});

// Function to get auth token from AsyncStorage
const getAuthToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem('authToken');
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
};

// Function to set auth token in AsyncStorage
export const setAuthToken = async (token: string): Promise<void> => {
  try {
    await AsyncStorage.setItem('authToken', token);
  } catch (error) {
    console.error('Error setting auth token:', error);
  }
};

// Function to remove auth token from AsyncStorage
export const removeAuthToken = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem('authToken');
  } catch (error) {
    console.error('Error removing auth token:', error);
  }
};

// Request interceptor for adding auth tokens, logging, etc.
apiClient.interceptors.request.use(
  async (config) => {
    // Add auth token if available
    const token = await getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    
    return config;
  },
  (error) => {
    console.error('❌ API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for handling responses and errors
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error) => {
    console.error('❌ API Response Error:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });
    
    // Handle common error cases
    if (error.response?.status === 401) {
      // Handle unauthorized access - remove token and redirect to login
      await removeAuthToken();
      // You can add navigation to login screen here
      // NavigationService.navigate('Login');
    }
    
    if (error.response?.status >= 500) {
      // You can show a toast or alert here
    }
    
    if (!error.response) {
      // Handle network errors
    }
    
    return Promise.reject(error);
  }
);

// API utility functions with better error handling for React Native
export const api = {
  // GET request
  get: async <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    try {
      const response = await apiClient.get<T>(url, config);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Request failed');
    }
  },

  // POST request
  post: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    try {
      const response = await apiClient.post<T>(url, data, config);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Request failed');
    }
  },

  // PUT request
  put: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    try {
      const response = await apiClient.put<T>(url, data, config);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Request failed');
    }
  },

  // PATCH request
  patch: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    try {
      const response = await apiClient.patch<T>(url, data, config);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Request failed');
    }
  },

  // DELETE request
  delete: async <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    try {
      const response = await apiClient.delete<T>(url, config);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Request failed');
    }
  },

  // Upload file (for React Native)
  uploadFile: async <T = any>(
    url: string, 
    fileUri: string, 
    fileName: string, 
    fileType: string,
    additionalData?: Record<string, any>
  ): Promise<T> => {
    try {
      const formData = new FormData();
      
      // Add file to form data
      formData.append('file', {
        uri: fileUri,
        name: fileName,
        type: fileType,
      } as any);

      // Add additional data if provided
      if (additionalData) {
        Object.keys(additionalData).forEach(key => {
          formData.append(key, additionalData[key]);
        });
      }

      const response = await apiClient.post<T>(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Upload failed');
    }
  },

  // Upload multiple files
  uploadMultipleFiles: async <T = any>(
    url: string,
    files: Array<{ uri: string; name: string; type: string }>,
    additionalData?: Record<string, any>
  ): Promise<T> => {
    try {
      const formData = new FormData();
      
      // Add files to form data
      files.forEach((file, index) => {
        formData.append(`files[${index}]`, {
          uri: file.uri,
          name: file.name,
          type: file.type,
        } as any);
      });

      // Add additional data if provided
      if (additionalData) {
        Object.keys(additionalData).forEach(key => {
          formData.append(key, additionalData[key]);
        });
      }

      const response = await apiClient.post<T>(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || error.message || 'Upload failed');
    }
  },
};

// Export the axios instance for direct use if needed
export default apiClient;

// Types for common API responses
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Error handling utility
export const handleApiError = (error: any): string => {
  if (error.response) {
    // Server responded with error status
    return error.response.data?.message || `Server error: ${error.response.status}`;
  } else if (error.request) {
    // Request was made but no response received
    return 'Network error - please check your connection';
  } else {
    // Something else happened
    return error.message || 'An unexpected error occurred';
  }
};

// Example usage functions for your app
export const exampleApiCalls = {
  // Example: User authentication
  login: async (email: string, password: string) => {
    const response = await api.post<{ token: string; user: any }>('/auth/login', {
      email,
      password,
    });
    
    // Save token after successful login
    if (response.token) {
      await setAuthToken(response.token);
    }
    
    return response;
  },

  // Example: Logout
  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // Logout API call failed, but continuing with local logout
    } finally {
      await removeAuthToken();
    }
  },

  // Example: Fetch user profile
  fetchUserProfile: async () => {
    return api.get<{ id: string; name: string; email: string }>('/user/profile');
  },

  // Example: Update user profile
  updateUserProfile: async (userData: { name?: string; email?: string }) => {
    return api.put<{ success: boolean }>('/user/profile', userData);
  },

  // Example: Upload profile picture
  uploadProfilePicture: async (imageUri: string) => {
    return api.uploadFile<{ imageUrl: string }>(
      '/user/profile/picture',
      imageUri,
      'profile.jpg',
      'image/jpeg'
    );
  },
};
