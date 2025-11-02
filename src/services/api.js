import axios from "axios";

// API Configuration
const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:8000/api";

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor for adding auth tokens
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem("authToken");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// API Service Functions

/**
 * Startup Data API
 */
export const startupAPI = {
  // Submit startup data for analysis
  submitStartup: async (startupData) => {
    try {
      const response = await api.post("/startup/submit", startupData);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to submit startup data: ${error.message}`);
    }
  },

  // Get startup data by ID
  getStartup: async (startupId) => {
    try {
      const response = await api.get(`/startup/${startupId}`);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get startup data: ${error.message}`);
    }
  },

  // Update startup data
  updateStartup: async (startupId, updateData) => {
    try {
      const response = await api.put(`/startup/${startupId}`, updateData);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to update startup data: ${error.message}`);
    }
  },

  // Delete startup data
  deleteStartup: async (startupId) => {
    try {
      const response = await api.delete(`/startup/${startupId}`);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to delete startup data: ${error.message}`);
    }
  },
};

/**
 * Trend Analysis API
 */
export const trendAPI = {
  // Extract keywords from text
  extractKeywords: async (text) => {
    try {
      const response = await api.post("/trend/extract-keywords", { text });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to extract keywords: ${error.message}`);
    }
  },

  // Get Google Trends data
  getTrendsData: async (keywords, timeframe = "12m") => {
    try {
      const response = await api.post("/trend/google-trends", {
        keywords,
        timeframe,
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get trends data: ${error.message}`);
    }
  },

  // Calculate trend score
  calculateTrendScore: async (startupData) => {
    try {
      const response = await api.post("/trend/calculate-score", startupData);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to calculate trend score: ${error.message}`);
    }
  },

  // Get cached trend results
  getCachedTrends: async (startupId) => {
    try {
      const response = await api.get(`/trend/cached/${startupId}`);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get cached trends: ${error.message}`);
    }
  },
};

/**
 * Competition Analysis API
 */
export const competitionAPI = {
  // Analyze competition
  analyzeCompetition: async (startupData) => {
    try {
      const response = await api.post("/competition/analyze", startupData);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to analyze competition: ${error.message}`);
    }
  },

  // Get similar startups
  getSimilarStartups: async (startupData, limit = 10) => {
    try {
      const response = await api.post("/competition/similar", {
        ...startupData,
        limit,
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get similar startups: ${error.message}`);
    }
  },

  // Calculate similarity metrics
  calculateSimilarity: async (startup1, startup2) => {
    try {
      const response = await api.post("/competition/similarity", {
        startup1,
        startup2,
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to calculate similarity: ${error.message}`);
    }
  },

  // Get competition score
  getCompetitionScore: async (startupData) => {
    try {
      const response = await api.post("/competition/score", startupData);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get competition score: ${error.message}`);
    }
  },
};

/**
 * Analysis API (Combined)
 */
export const analysisAPI = {
  // Run complete analysis
  runCompleteAnalysis: async (startupData) => {
    try {
      const response = await api.post("/analysis/complete", startupData);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to run complete analysis: ${error.message}`);
    }
  },

  // Get analysis status
  getAnalysisStatus: async (analysisId) => {
    try {
      const response = await api.get(`/analysis/status/${analysisId}`);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get analysis status: ${error.message}`);
    }
  },

  // Get analysis results
  getAnalysisResults: async (analysisId) => {
    try {
      const response = await api.get(`/analysis/results/${analysisId}`);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get analysis results: ${error.message}`);
    }
  },
};

/**
 * Utility Functions
 */
export const apiUtils = {
  // Check if API is available
  checkHealth: async () => {
    try {
      const response = await api.get("/health");
      return response.data;
    } catch (error) {
      throw new Error(`API health check failed: ${error.message}`);
    }
  },

  // Upload file
  uploadFile: async (file, endpoint) => {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await api.post(endpoint, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } catch (error) {
      throw new Error(`File upload failed: ${error.message}`);
    }
  },

  // Download file
  downloadFile: async (endpoint, filename) => {
    try {
      const response = await api.get(endpoint, {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      throw new Error(`File download failed: ${error.message}`);
    }
  },
};

export default api;
