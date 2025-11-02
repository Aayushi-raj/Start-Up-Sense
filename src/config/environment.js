// Environment configuration
const config = {
  // API Configuration
  API_URL: process.env.REACT_APP_API_URL || "http://localhost:8000/api",
  USE_MOCK_API: process.env.REACT_APP_USE_MOCK_API === "true",

  // Application Configuration
  APP_NAME: process.env.REACT_APP_APP_NAME || "ML Startup Analyzer",
  VERSION: process.env.REACT_APP_VERSION || "1.0.0",

  // Development Configuration
  DEBUG:
    process.env.REACT_APP_DEBUG === "true" ||
    process.env.NODE_ENV === "development",
  LOG_LEVEL: process.env.REACT_APP_LOG_LEVEL || "info",

  // Feature Flags
  ENABLE_ANALYTICS: process.env.REACT_APP_ENABLE_ANALYTICS === "true",
  ENABLE_ERROR_REPORTING:
    process.env.REACT_APP_ENABLE_ERROR_REPORTING === "true",

  // Analysis Configuration
  MAX_KEYWORDS: 10,
  TREND_TIMEFRAME: "12m",
  SIMILARITY_THRESHOLD: 0.6,
  MAX_SIMILAR_STARTUPS: 10,

  // UI Configuration
  TOAST_DURATION: 5000,
  LOADING_TIMEOUT: 30000,
  CHART_ANIMATION_DURATION: 1000,
};

export default config;
