import { api } from '../utils/apiClient';

// Example service for external API calls
export class ExternalApiService {
  
  // Example: Fetch weather data
  static async getWeatherData(city: string) {
    try {
      // Example using a weather API
      const response = await api.get(`/weather?q=${city}&appid=YOUR_API_KEY`);
      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      console.error('Weather API Error:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // Example: Fetch study resources from an external API
  static async getStudyResources(subject: string) {
    try {
      const response = await api.get(`/study-resources?subject=${encodeURIComponent(subject)}`);
      return {
        success: true,
        data: response.data || response,
      };
    } catch (error: any) {
      console.error('Study Resources API Error:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // Example: Send feedback to external service
  static async sendFeedback(feedback: {
    userId: string;
    message: string;
    rating: number;
    category: string;
  }) {
    try {
      const response = await api.post('/feedback', feedback);
      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      console.error('Feedback API Error:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // Example: Fetch motivational quotes
  static async getMotivationalQuote() {
    try {
      // Using a free quotes API
      const response = await api.get('https://api.quotable.io/random?tags=motivational');
      return {
        success: true,
        data: {
          content: response.content,
          author: response.author,
        },
      };
    } catch (error: any) {
      console.error('Quotes API Error:', error.message);
      return {
        success: false,
        error: error.message,
        data: {
          content: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
          author: "Winston Churchill"
        }
      };
    }
  }

  // Example: Upload study notes to cloud storage
  static async uploadStudyNotes(noteData: {
    title: string;
    content: string;
    subject: string;
    userId: string;
  }) {
    try {
      const response = await api.post('/notes/upload', noteData);
      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      console.error('Notes Upload Error:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // Example: Sync data with external service
  static async syncUserData(userData: {
    tasks: any[];
    goals: any[];
    sessions: any[];
    notes: any[];
  }) {
    try {
      const response = await api.post('/sync', {
        ...userData,
        timestamp: new Date().toISOString(),
      });
      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      console.error('Sync Error:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // Example: Get study statistics from analytics service
  static async getStudyAnalytics(userId: string, timeRange: 'week' | 'month' | 'year') {
    try {
      const response = await api.get(`/analytics/study?userId=${userId}&range=${timeRange}`);
      return {
        success: true,
        data: response,
      };
    } catch (error: any) {
      console.error('Analytics API Error:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // Example: Check for app updates
  static async checkForUpdates(currentVersion: string) {
    try {
      const response = await api.get(`/app/version?current=${currentVersion}`);
      return {
        success: true,
        data: {
          hasUpdate: response.hasUpdate,
          latestVersion: response.latestVersion,
          updateUrl: response.updateUrl,
          isRequired: response.isRequired,
        },
      };
    } catch (error: any) {
      console.error('Update Check Error:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  }
}
