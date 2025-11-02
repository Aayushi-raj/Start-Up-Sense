// Mock API service for development and testing
// This simulates the backend API responses

/**
 * Simulate API delay
 */
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Mock Startup Data
 */
const mockStartups = [
  {
    id: 1,
    name: "TechCorp AI",
    industry: "Technology",
    description: "AI-powered automation solutions for businesses",
    pitch:
      "We provide cutting-edge AI solutions that automate complex business processes, reducing costs and increasing efficiency.",
    funding: "Series A",
    location: "San Francisco, CA",
    teamSize: "21-50",
    website: "https://techcorp-ai.com",
    tags: ["AI", "Automation", "SaaS", "B2B"],
  },
  {
    id: 2,
    name: "DataFlow Systems",
    industry: "Technology",
    description: "Machine learning platform for data analytics",
    pitch:
      "Our ML platform helps companies extract valuable insights from their data through advanced analytics and predictive modeling.",
    funding: "Seed",
    location: "New York, NY",
    teamSize: "6-20",
    website: "https://dataflow-systems.com",
    tags: ["ML", "Analytics", "Data Science", "B2B"],
  },
  {
    id: 3,
    name: "AutoMind Inc",
    industry: "Technology",
    description: "Automated decision-making tools using AI",
    pitch:
      "We develop AI-powered decision support systems that help businesses make better, faster decisions.",
    funding: "Series B",
    location: "Austin, TX",
    teamSize: "51-100",
    website: "https://automind-inc.com",
    tags: ["AI", "Decision Support", "Automation", "B2B"],
  },
];

/**
 * Mock Trend Data
 */
const generateMockTrendData = () => {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return months.map((month) => ({
    month,
    score: Math.floor(Math.random() * 40) + 60, // 60-100
  }));
};

/**
 * Mock Keywords with scores
 */
const generateMockKeywords = (pitchText) => {
  const keywords = [
    { keyword: "artificial intelligence", score: 95, trend: "up" },
    { keyword: "machine learning", score: 88, trend: "up" },
    { keyword: "automation", score: 82, trend: "up" },
    { keyword: "data analytics", score: 76, trend: "stable" },
    { keyword: "cloud computing", score: 71, trend: "down" },
    { keyword: "blockchain", score: 65, trend: "down" },
    { keyword: "IoT", score: 58, trend: "stable" },
    { keyword: "cybersecurity", score: 85, trend: "up" },
  ];

  // Extract some keywords from pitch text
  const extractedKeywords = pitchText
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter((word) => word.length > 3)
    .slice(0, 5)
    .map((word) => ({
      keyword: word,
      count: Math.floor(Math.random() * 5) + 1,
    }));

  return { extractedKeywords, keywordScores: keywords };
};

/**
 * Mock Competition Analysis
 */
const generateMockCompetition = (startupData) => {
  const similarStartups = mockStartups
    .filter((startup) => startup.id !== startupData.id)
    .map((startup) => ({
      ...startup,
      similarity: Math.random() * 0.4 + 0.6, // 0.6-1.0
    }))
    .sort((a, b) => b.similarity - a.similarity);

  const avgSimilarity =
    similarStartups.reduce((sum, s) => sum + s.similarity, 0) /
    similarStartups.length;
  const competitionScore =
    avgSimilarity > 0.8 ? "High" : avgSimilarity > 0.6 ? "Medium" : "Low";

  const similarityMetrics = {
    textSimilarity: Math.random() * 0.3 + 0.7, // 0.7-1.0
    industryMatch: Math.random() * 0.2 + 0.8, // 0.8-1.0
    keywordOverlap: Math.random() * 0.4 + 0.6, // 0.6-1.0
    marketSegment: Math.random() * 0.3 + 0.7, // 0.7-1.0
  };

  return {
    competitionScore,
    similarStartups,
    similarityMetrics,
  };
};

/**
 * Mock API Service
 */
export const mockAPI = {
  // Startup API
  startup: {
    submit: async (startupData) => {
      await delay(1000);
      return {
        success: true,
        data: {
          id: Date.now(),
          ...startupData,
          createdAt: new Date().toISOString(),
        },
      };
    },

    get: async (startupId) => {
      await delay(500);
      const startup = mockStartups.find((s) => s.id === parseInt(startupId));
      return {
        success: true,
        data: startup,
      };
    },

    update: async (startupId, updateData) => {
      await delay(800);
      return {
        success: true,
        data: {
          id: startupId,
          ...updateData,
          updatedAt: new Date().toISOString(),
        },
      };
    },

    delete: async (startupId) => {
      await delay(500);
      return {
        success: true,
        message: "Startup deleted successfully",
      };
    },
  },

  // Trend Analysis API
  trend: {
    extractKeywords: async (text) => {
      await delay(1500);
      const { extractedKeywords } = generateMockKeywords(text);
      return {
        success: true,
        data: {
          keywords: extractedKeywords,
        },
      };
    },

    getTrendsData: async (keywords, timeframe = "12m") => {
      await delay(2000);
      return {
        success: true,
        data: {
          trends: generateMockTrendData(),
          keywords,
          timeframe,
        },
      };
    },

    calculateScore: async (startupData) => {
      await delay(2500);
      const trendScore = Math.floor(Math.random() * 40) + 60; // 60-100
      const { extractedKeywords, keywordScores } = generateMockKeywords(
        startupData.pitch
      );

      return {
        success: true,
        data: {
          trendScore,
          keywords: extractedKeywords.map((k) => k.keyword),
          trendData: generateMockTrendData(),
          keywordScores,
          timestamp: new Date().toISOString(),
        },
      };
    },

    getCached: async (startupId) => {
      await delay(300);
      return {
        success: true,
        data: {
          cached: true,
          lastUpdated: new Date().toISOString(),
        },
      };
    },
  },

  // Competition Analysis API
  competition: {
    analyze: async (startupData) => {
      await delay(3000);
      const competitionData = generateMockCompetition(startupData);

      return {
        success: true,
        data: {
          ...competitionData,
          timestamp: new Date().toISOString(),
        },
      };
    },

    getSimilar: async (startupData, limit = 10) => {
      await delay(2000);
      const competitionData = generateMockCompetition(startupData);

      return {
        success: true,
        data: {
          similarStartups: competitionData.similarStartups.slice(0, limit),
        },
      };
    },

    calculateSimilarity: async (startup1, startup2) => {
      await delay(1000);
      const similarity = Math.random() * 0.4 + 0.6; // 0.6-1.0

      return {
        success: true,
        data: {
          similarity,
          metrics: {
            textSimilarity: Math.random() * 0.3 + 0.7,
            industryMatch: Math.random() * 0.2 + 0.8,
            keywordOverlap: Math.random() * 0.4 + 0.6,
          },
        },
      };
    },

    getScore: async (startupData) => {
      await delay(1500);
      const competitionData = generateMockCompetition(startupData);

      return {
        success: true,
        data: {
          competitionScore: competitionData.competitionScore,
          similarStartups: competitionData.similarStartups.length,
        },
      };
    },
  },

  // Complete Analysis API
  analysis: {
    runComplete: async (startupData) => {
      await delay(4000);

      // Generate trend analysis
      const trendScore = Math.floor(Math.random() * 40) + 60;
      const { extractedKeywords, keywordScores } = generateMockKeywords(
        startupData.pitch
      );

      // Generate competition analysis
      const competitionData = generateMockCompetition(startupData);

      return {
        success: true,
        data: {
          analysisId: Date.now(),
          startupId: startupData.id || Date.now(),
          trendAnalysis: {
            trendScore,
            keywords: extractedKeywords.map((k) => k.keyword),
            trendData: generateMockTrendData(),
            keywordScores,
          },
          competitionAnalysis: competitionData,
          timestamp: new Date().toISOString(),
          status: "completed",
        },
      };
    },

    getStatus: async (analysisId) => {
      await delay(500);
      return {
        success: true,
        data: {
          analysisId,
          status: "completed",
          progress: 100,
          timestamp: new Date().toISOString(),
        },
      };
    },

    getResults: async (analysisId) => {
      await delay(800);
      // Return mock results
      return {
        success: true,
        data: {
          analysisId,
          results: {
            trendScore: 85,
            competitionScore: "Medium",
            keywords: ["AI", "automation", "machine learning"],
            similarStartups: 5,
          },
        },
      };
    },
  },

  // Utility functions
  utils: {
    checkHealth: async () => {
      await delay(200);
      return {
        success: true,
        data: {
          status: "healthy",
          timestamp: new Date().toISOString(),
          version: "1.0.0",
        },
      };
    },

    uploadFile: async (file, endpoint) => {
      await delay(2000);
      return {
        success: true,
        data: {
          filename: file.name,
          size: file.size,
          url: `https://mock-api.com/uploads/${file.name}`,
        },
      };
    },
  },
};

export default mockAPI;
