import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

// Create axios instance with default configuration
const api: AxiosInstance = axios.create({
  timeout: 10000, // 10 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth tokens, logging, etc.
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    // const token = getAuthToken(); // You can implement this function
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    
    // console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for handling responses and errors
api.interceptors.response.use(
  (response: AxiosResponse) => {
    // console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('❌ API Response Error:', error.response?.status, error.response?.data);
    
    // Handle common error cases
    if (error.response?.status === 401) {
      // Handle unauthorized access
      // console.log('🔐 Unauthorized access - redirecting to login');
      // You can add logout logic here
    }
    
    if (error.response?.status >= 500) {
      // Handle server errors
      // console.log('🔥 Server error occurred');
    }
    
    return Promise.reject(error);
  }
);

// API utility functions
export const apiUtils = {
  // GET request
  get: async <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    const response = await api.get<T>(url, config);
    return response.data;
  },

  // POST request
  post: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    const response = await api.post<T>(url, data, config);
    return response.data;
  },

  // PUT request
  put: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    const response = await api.put<T>(url, data, config);
    return response.data;
  },

  // PATCH request
  patch: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    const response = await api.patch<T>(url, data, config);
    return response.data;
  },

  // DELETE request
  delete: async <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    const response = await api.delete<T>(url, config);
    return response.data;
  },

  // Upload file
  uploadFile: async <T = any>(url: string, file: FormData, config?: AxiosRequestConfig): Promise<T> => {
    const response = await api.post<T>(url, file, {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config?.headers,
      },
    });
    return response.data;
  },

  // Download file
  downloadFile: async (url: string, filename: string, config?: AxiosRequestConfig): Promise<void> => {
    const response = await api.get(url, {
      ...config,
      responseType: 'blob',
    });

    // Create blob link to download
    const blob = new Blob([response.data]);
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  },
};

// Export the axios instance for direct use if needed
export default api;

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
}

// Example usage functions
export const exampleApiCalls = {
  // Example: Fetch user profile
  fetchUserProfile: async (userId: string) => {
    return apiUtils.get<{ id: string; name: string; email: string }>(`/users/${userId}`);
  },

  // Example: Update user profile
  updateUserProfile: async (userId: string, userData: { name?: string; email?: string }) => {
    return apiUtils.put<{ success: boolean }>(`/users/${userId}`, userData);
  },

  // Example: Fetch paginated data
  fetchPaginatedData: async (page: number = 1, limit: number = 10) => {
    return apiUtils.get<PaginatedResponse<any>>(`/data?page=${page}&limit=${limit}`);
  },

  // Example: Upload image
  uploadImage: async (imageFile: File) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    return apiUtils.uploadFile<{ imageUrl: string }>('/upload/image', formData);
  },
};
