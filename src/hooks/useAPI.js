import { useState, useCallback } from "react";
import {
  startupAPI,
  trendAPI,
  competitionAPI,
  analysisAPI,
} from "../services/api";
import mockAPI from "../services/mockAPI";

// Configuration for using mock API in development
const USE_MOCK_API = process.env.REACT_APP_USE_MOCK_API === "true";

/**
 * Custom hook for API calls with loading states and error handling
 */
export const useAPI = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const executeAPI = useCallback(async (apiCall) => {
    setLoading(true);
    setError(null);

    try {
      const result = await apiCall();
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, executeAPI };
};

/**
 * Hook for startup-related API calls
 */
export const useStartupAPI = () => {
  const { loading, error, executeAPI } = useAPI();

  const submitStartup = useCallback(
    async (startupData) => {
      return executeAPI(() =>
        USE_MOCK_API
          ? mockAPI.startup.submit(startupData)
          : startupAPI.submitStartup(startupData)
      );
    },
    [executeAPI]
  );

  const getStartup = useCallback(
    async (startupId) => {
      return executeAPI(() =>
        USE_MOCK_API
          ? mockAPI.startup.get(startupId)
          : startupAPI.getStartup(startupId)
      );
    },
    [executeAPI]
  );

  const updateStartup = useCallback(
    async (startupId, updateData) => {
      return executeAPI(() =>
        USE_MOCK_API
          ? mockAPI.startup.update(startupId, updateData)
          : startupAPI.updateStartup(startupId, updateData)
      );
    },
    [executeAPI]
  );

  const deleteStartup = useCallback(
    async (startupId) => {
      return executeAPI(() =>
        USE_MOCK_API
          ? mockAPI.startup.delete(startupId)
          : startupAPI.deleteStartup(startupId)
      );
    },
    [executeAPI]
  );

  return {
    loading,
    error,
    submitStartup,
    getStartup,
    updateStartup,
    deleteStartup,
  };
};

/**
 * Hook for trend analysis API calls
 */
export const useTrendAPI = () => {
  const { loading, error, executeAPI } = useAPI();

  const extractKeywords = useCallback(
    async (text) => {
      return executeAPI(() =>
        USE_MOCK_API
          ? mockAPI.trend.extractKeywords(text)
          : trendAPI.extractKeywords(text)
      );
    },
    [executeAPI]
  );

  const getTrendsData = useCallback(
    async (keywords, timeframe) => {
      return executeAPI(() =>
        USE_MOCK_API
          ? mockAPI.trend.getTrendsData(keywords, timeframe)
          : trendAPI.getTrendsData(keywords, timeframe)
      );
    },
    [executeAPI]
  );

  const calculateTrendScore = useCallback(
    async (startupData) => {
      return executeAPI(() =>
        USE_MOCK_API
          ? mockAPI.trend.calculateScore(startupData)
          : trendAPI.calculateTrendScore(startupData)
      );
    },
    [executeAPI]
  );

  const getCachedTrends = useCallback(
    async (startupId) => {
      return executeAPI(() =>
        USE_MOCK_API
          ? mockAPI.trend.getCached(startupId)
          : trendAPI.getCachedTrends(startupId)
      );
    },
    [executeAPI]
  );

  return {
    loading,
    error,
    extractKeywords,
    getTrendsData,
    calculateTrendScore,
    getCachedTrends,
  };
};

/**
 * Hook for competition analysis API calls
 */
export const useCompetitionAPI = () => {
  const { loading, error, executeAPI } = useAPI();

  const analyzeCompetition = useCallback(
    async (startupData) => {
      return executeAPI(() =>
        USE_MOCK_API
          ? mockAPI.competition.analyze(startupData)
          : competitionAPI.analyzeCompetition(startupData)
      );
    },
    [executeAPI]
  );

  const getSimilarStartups = useCallback(
    async (startupData, limit) => {
      return executeAPI(() =>
        USE_MOCK_API
          ? mockAPI.competition.getSimilar(startupData, limit)
          : competitionAPI.getSimilarStartups(startupData, limit)
      );
    },
    [executeAPI]
  );

  const calculateSimilarity = useCallback(
    async (startup1, startup2) => {
      return executeAPI(() =>
        USE_MOCK_API
          ? mockAPI.competition.calculateSimilarity(startup1, startup2)
          : competitionAPI.calculateSimilarity(startup1, startup2)
      );
    },
    [executeAPI]
  );

  const getCompetitionScore = useCallback(
    async (startupData) => {
      return executeAPI(() =>
        USE_MOCK_API
          ? mockAPI.competition.getScore(startupData)
          : competitionAPI.getCompetitionScore(startupData)
      );
    },
    [executeAPI]
  );

  return {
    loading,
    error,
    analyzeCompetition,
    getSimilarStartups,
    calculateSimilarity,
    getCompetitionScore,
  };
};

/**
 * Hook for complete analysis API calls
 */
export const useAnalysisAPI = () => {
  const { loading, error, executeAPI } = useAPI();

  const runCompleteAnalysis = useCallback(
    async (startupData) => {
      return executeAPI(() =>
        USE_MOCK_API
          ? mockAPI.analysis.runComplete(startupData)
          : analysisAPI.runCompleteAnalysis(startupData)
      );
    },
    [executeAPI]
  );

  const getAnalysisStatus = useCallback(
    async (analysisId) => {
      return executeAPI(() =>
        USE_MOCK_API
          ? mockAPI.analysis.getStatus(analysisId)
          : analysisAPI.getAnalysisStatus(analysisId)
      );
    },
    [executeAPI]
  );

  const getAnalysisResults = useCallback(
    async (analysisId) => {
      return executeAPI(() =>
        USE_MOCK_API
          ? mockAPI.analysis.getResults(analysisId)
          : analysisAPI.getAnalysisResults(analysisId)
      );
    },
    [executeAPI]
  );

  return {
    loading,
    error,
    runCompleteAnalysis,
    getAnalysisStatus,
    getAnalysisResults,
  };
};

/**
 * Hook for managing analysis state
 */
export const useAnalysisState = () => {
  const [currentStartup, setCurrentStartup] = useState(null);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const startAnalysis = useCallback((startupData) => {
    setCurrentStartup(startupData);
    setIsAnalyzing(true);
    setAnalysisResults(null);
  }, []);

  const completeAnalysis = useCallback((results) => {
    setAnalysisResults(results);
    setIsAnalyzing(false);
  }, []);

  const resetAnalysis = useCallback(() => {
    setCurrentStartup(null);
    setAnalysisResults(null);
    setIsAnalyzing(false);
  }, []);

  return {
    currentStartup,
    analysisResults,
    isAnalyzing,
    startAnalysis,
    completeAnalysis,
    resetAnalysis,
  };
};

export default {
  useAPI,
  useStartupAPI,
  useTrendAPI,
  useCompetitionAPI,
  useAnalysisAPI,
  useAnalysisState,
};
