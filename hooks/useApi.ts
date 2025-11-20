import { useState, useEffect, useCallback } from 'react';
import { api } from '../utils/apiClient';

// Generic hook for API calls
export function useApi<T = any>(
  url: string,
  options?: {
    immediate?: boolean;
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    data?: any;
    dependencies?: any[];
  }
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async (customData?: any) => {
    setLoading(true);
    setError(null);

    try {
      let response: T;
      const requestData = customData || options?.data;

      switch (options?.method || 'GET') {
        case 'POST':
          response = await api.post<T>(url, requestData);
          break;
        case 'PUT':
          response = await api.put<T>(url, requestData);
          break;
        case 'PATCH':
          response = await api.patch<T>(url, requestData);
          break;
        case 'DELETE':
          response = await api.delete<T>(url);
          break;
        default:
          response = await api.get<T>(url);
      }

      setData(response);
      return response;
    } catch (err: any) {
      const errorMessage = err.message || 'An error occurred';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [url, options?.method, options?.data]);

  useEffect(() => {
    if (options?.immediate !== false) {
      execute();
    }
  }, options?.dependencies || []);

  return {
    data,
    loading,
    error,
    execute,
    refetch: execute,
  };
}

// Hook for fetching data with automatic retry
export function useApiWithRetry<T = any>(
  url: string,
  maxRetries: number = 3,
  retryDelay: number = 1000
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const execute = useCallback(async () => {
    setLoading(true);
    setError(null);
    setRetryCount(0);

    const attemptRequest = async (attempt: number): Promise<T> => {
      try {
        const response = await api.get<T>(url);
        return response;
      } catch (err: any) {
        if (attempt < maxRetries) {
          setRetryCount(attempt + 1);
          await new Promise(resolve => setTimeout(resolve, retryDelay * attempt));
          return attemptRequest(attempt + 1);
        }
        throw err;
      }
    };

    try {
      const response = await attemptRequest(1);
      setData(response);
      return response;
    } catch (err: any) {
      setError(err.message || 'Request failed after retries');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [url, maxRetries, retryDelay]);

  return {
    data,
    loading,
    error,
    retryCount,
    execute,
    refetch: execute,
  };
}

// Hook for paginated data
export function usePaginatedApi<T = any>(
  baseUrl: string,
  initialPage: number = 1,
  pageSize: number = 10
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(initialPage);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);

  const fetchPage = useCallback(async (pageNumber: number, reset: boolean = false) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<{
        data: T[];
        total: number;
        page: number;
        totalPages: number;
        hasNext: boolean;
      }>(`${baseUrl}?page=${pageNumber}&limit=${pageSize}`);

      if (reset) {
        setData(response.data);
      } else {
        setData(prev => [...prev, ...response.data]);
      }

      setTotal(response.total);
      setHasMore(response.hasNext);
      setPage(pageNumber);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, [baseUrl, pageSize]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchPage(page + 1);
    }
  }, [fetchPage, loading, hasMore, page]);

  const refresh = useCallback(() => {
    fetchPage(1, true);
  }, [fetchPage]);

  useEffect(() => {
    fetchPage(1, true);
  }, [fetchPage]);

  return {
    data,
    loading,
    error,
    page,
    hasMore,
    total,
    loadMore,
    refresh,
  };
}

// Hook for file upload with progress
export function useFileUpload() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const upload = useCallback(async (
    url: string,
    fileUri: string,
    fileName: string,
    fileType: string,
    additionalData?: Record<string, any>
  ) => {
    setUploading(true);
    setProgress(0);
    setError(null);

    try {
      // Note: Progress tracking would need additional setup with axios
      const response = await api.uploadFile(url, fileUri, fileName, fileType, additionalData);
      setProgress(100);
      return response;
    } catch (err: any) {
      setError(err.message || 'Upload failed');
      throw err;
    } finally {
      setUploading(false);
    }
  }, []);

  return {
    upload,
    uploading,
    progress,
    error,
  };
}

// Example usage hooks for your specific app
export function useMotivationalQuote() {
  return useApi<{ content: string; author: string }>(
    'https://api.quotable.io/random?tags=motivational',
    { immediate: true }
  );
}

export function useWeatherData(city: string) {
  return useApi<any>(
    `/weather?q=${city}`,
    { 
      immediate: !!city,
      dependencies: [city]
    }
  );
}
