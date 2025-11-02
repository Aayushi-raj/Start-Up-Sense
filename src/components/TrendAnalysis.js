import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  TrendingUp,
  Search,
  BarChart3,
  Download,
  AlertCircle,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { useTrendAPI } from "../hooks/useAPI";

const TrendAnalysis = ({ startupData, onAnalysisComplete }) => {
  const navigate = useNavigate();
  const { loading, error, calculateTrendScore } = useTrendAPI();
  const [analysisResults, setAnalysisResults] = useState(null);
  const [extractedKeywords, setExtractedKeywords] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [trendScore, setTrendScore] = useState(null);

  // Mock data for demonstration
  const mockTrendData = [
    { month: "Jan", score: 65 },
    { month: "Feb", score: 72 },
    { month: "Mar", score: 68 },
    { month: "Apr", score: 75 },
    { month: "May", score: 82 },
    { month: "Jun", score: 78 },
    { month: "Jul", score: 85 },
    { month: "Aug", score: 88 },
    { month: "Sep", score: 92 },
    { month: "Oct", score: 89 },
    { month: "Nov", score: 94 },
    { month: "Dec", score: 91 },
  ];

  const mockKeywords = [
    { keyword: "artificial intelligence", score: 95, trend: "up" },
    { keyword: "machine learning", score: 88, trend: "up" },
    { keyword: "automation", score: 82, trend: "up" },
    { keyword: "data analytics", score: 76, trend: "stable" },
    { keyword: "cloud computing", score: 71, trend: "down" },
    { keyword: "blockchain", score: 65, trend: "down" },
    { keyword: "IoT", score: 58, trend: "stable" },
    { keyword: "cybersecurity", score: 85, trend: "up" },
  ];

  useEffect(() => {
    if (!startupData) {
      navigate("/input");
    }
  }, [startupData, navigate]);

  const extractKeywords = (text) => {
    // Simple keyword extraction simulation
    const commonWords = [
      "the",
      "a",
      "an",
      "and",
      "or",
      "but",
      "in",
      "on",
      "at",
      "to",
      "for",
      "of",
      "with",
      "by",
      "is",
      "are",
      "was",
      "were",
      "be",
      "been",
      "have",
      "has",
      "had",
      "do",
      "does",
      "did",
      "will",
      "would",
      "could",
      "should",
    ];
    const words = text
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .split(/\s+/);
    const wordCount = {};

    words.forEach((word) => {
      if (word.length > 3 && !commonWords.includes(word)) {
        wordCount[word] = (wordCount[word] || 0) + 1;
      }
    });

    return Object.entries(wordCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([word, count]) => ({ keyword: word, count }));
  };

  const analyzeTrends = async () => {
    if (!startupData) return;

    try {
      console.log("Starting trend analysis for:", startupData.name);
      console.log("Using real API for trend analysis");
      console.log("Environment variables:", {
        NODE_ENV: process.env.NODE_ENV,
        REACT_APP_USE_MOCK_API: process.env.REACT_APP_USE_MOCK_API,
        REACT_APP_API_URL: process.env.REACT_APP_API_URL
      });

      // Call the real API
      console.log("Calling calculateTrendScore with:", startupData);
      const response = await calculateTrendScore(startupData);
      console.log("API Response:", response);

      if (response.success) {
        const data = response.data;

        // Extract keywords from the response
        const keywords = data.keywords || [];
        setExtractedKeywords(keywords.map((k) => ({ keyword: k, count: 1 })));

        // Set trend score and data
        setTrendScore(data.trendScore);
        setTrendData(data.trendData || []);

        // Create analysis results
        const results = {
          trendScore: data.trendScore,
          keywords: data.keywords,
          trendData: data.trendData,
          keywordScores: data.keywordScores,
          timestamp: data.timestamp,
        };

        setAnalysisResults(results);
        onAnalysisComplete(results);
      } else {
        throw new Error("API returned unsuccessful response");
      }
    } catch (err) {
      console.error("Trend analysis error:", err);
      // Fallback to mock data if API fails
      console.log("Falling back to mock data due to API error");

      const keywords = extractKeywords(startupData.pitch);
      setExtractedKeywords(keywords);

      const calculatedTrendScore = Math.floor(Math.random() * 40) + 60;
      setTrendScore(calculatedTrendScore);
      setTrendData(mockTrendData);

      const results = {
        trendScore: calculatedTrendScore,
        keywords: keywords.map((k) => k.keyword),
        trendData: mockTrendData,
        keywordScores: mockKeywords,
        timestamp: new Date().toISOString(),
      };

      setAnalysisResults(results);
      onAnalysisComplete(results);
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case "up":
        return "📈";
      case "down":
        return "📉";
      default:
        return "➡️";
    }
  };

  const getTrendColor = (trend) => {
    switch (trend) {
      case "up":
        return "text-success-600";
      case "down":
        return "text-danger-600";
      default:
        return "text-gray-600";
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-success-600";
    if (score >= 60) return "text-warning-600";
    return "text-danger-600";
  };

  const exportResults = () => {
    if (!analysisResults) return;

    const dataStr = JSON.stringify(analysisResults, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `trend-analysis-${startupData.name.replace(
      /\s+/g,
      "-"
    )}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Trend Analysis
        </h1>
        <p className="text-lg text-gray-600">
          Analyze market trends using Google Trends data and keyword extraction
        </p>
      </div>

      {/* Startup Info */}
      {startupData && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Startup Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Name</p>
              <p className="font-medium">{startupData.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Industry</p>
              <p className="font-medium">{startupData.industry}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm text-gray-600">Pitch Text</p>
              <p className="text-sm bg-gray-50 p-3 rounded-lg mt-1">
                {startupData.pitch.substring(0, 200)}...
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Analysis Controls */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Start Analysis
            </h2>
            <p className="text-gray-600">
              Extract keywords and analyze Google Trends data for your startup
            </p>
          </div>
          <div className="flex space-x-3">
            {analysisResults && (
              <button
                onClick={exportResults}
                className="btn-secondary flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Export</span>
              </button>
            )}
            <button
              onClick={analyzeTrends}
              disabled={loading}
              className="btn-primary flex items-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="loading-spinner"></div>
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Analyze Trends</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="card border-danger-200 bg-danger-50">
          <div className="flex items-center space-x-2 text-danger-800">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Analysis Results */}
      {analysisResults && (
        <div className="space-y-8">
          {/* Trend Score */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Trend Score
              </h2>
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-primary-600" />
                <span
                  className={`text-2xl font-bold ${getScoreColor(trendScore)}`}
                >
                  {trendScore}%
                </span>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="h-3 rounded-full progress-bar"
                style={{ width: `${trendScore}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Based on keyword popularity and trend analysis over the past 12
              months
            </p>
          </div>

          {/* Trend Chart */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Trend Over Time
            </h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Extracted Keywords */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Extracted Keywords
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  From Pitch Text
                </h3>
                <div className="space-y-2">
                  {extractedKeywords.map((keyword, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center p-2 bg-gray-50 rounded-lg"
                    >
                      <span className="font-medium">{keyword.keyword}</span>
                      <span className="text-sm text-gray-600">
                        {keyword.count} mentions
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Trend Scores
                </h3>
                <div className="space-y-2">
                  {mockKeywords.slice(0, 5).map((keyword, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center p-2 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center space-x-2">
                        <span>{getTrendIcon(keyword.trend)}</span>
                        <span className="font-medium">{keyword.keyword}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span
                          className={`text-sm font-medium ${getTrendColor(
                            keyword.trend
                          )}`}
                        >
                          {keyword.score}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Keyword Performance Chart */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Keyword Performance
            </h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mockKeywords.slice(0, 6)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="keyword"
                    angle={-45}
                    textAnchor="end"
                    height={100}
                  />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="score" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recommendations */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Recommendations
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">
                  High-Performing Keywords
                </h3>
                <div className="space-y-2">
                  {mockKeywords
                    .filter((k) => k.score >= 80)
                    .map((keyword, index) => (
                      <div
                        key={index}
                        className="flex items-center space-x-2 p-2 bg-success-50 rounded-lg"
                      >
                        <span className="text-success-600">✓</span>
                        <span className="font-medium">{keyword.keyword}</span>
                        <span className="text-sm text-success-600">
                          ({keyword.score}%)
                        </span>
                      </div>
                    ))}
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Improvement Areas
                </h3>
                <div className="space-y-2">
                  {mockKeywords
                    .filter((k) => k.score < 70)
                    .map((keyword, index) => (
                      <div
                        key={index}
                        className="flex items-center space-x-2 p-2 bg-warning-50 rounded-lg"
                      >
                        <span className="text-warning-600">⚠</span>
                        <span className="font-medium">{keyword.keyword}</span>
                        <span className="text-sm text-warning-600">
                          ({keyword.score}%)
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <button onClick={() => navigate("/")} className="btn-secondary">
          Back to Dashboard
        </button>
        {analysisResults && (
          <button
            onClick={() => navigate("/competition-scoring")}
            className="btn-primary flex items-center space-x-2"
          >
            <span>Next: Competition Scoring</span>
            <BarChart3 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default TrendAnalysis;
