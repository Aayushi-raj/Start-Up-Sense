import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Target,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Download,
  RefreshCw,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const CompetitionScoring = ({ startupData, onAnalysisComplete }) => {
  const navigate = useNavigate();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [competitionScore, setCompetitionScore] = useState(null);
  const [similarStartups, setSimilarStartups] = useState([]);
  const [similarityMetrics, setSimilarityMetrics] = useState({});
  const [error, setError] = useState(null);

  // Mock data for demonstration
  const mockSimilarStartups = [
    {
      id: 1,
      name: "TechCorp AI",
      industry: "Technology",
      description: "AI-powered automation solutions for businesses",
      similarity: 0.87,
      funding: "Series A",
      location: "San Francisco, CA",
    },
    {
      id: 2,
      name: "DataFlow Systems",
      industry: "Technology",
      description: "Machine learning platform for data analytics",
      similarity: 0.82,
      funding: "Seed",
      location: "New York, NY",
    },
    {
      id: 3,
      name: "AutoMind Inc",
      industry: "Technology",
      description: "Automated decision-making tools using AI",
      similarity: 0.79,
      funding: "Series B",
      location: "Austin, TX",
    },
    {
      id: 4,
      name: "SmartAnalytics",
      industry: "Technology",
      description: "AI-driven business intelligence platform",
      similarity: 0.74,
      funding: "Pre-seed",
      location: "Seattle, WA",
    },
    {
      id: 5,
      name: "IntelliProcess",
      industry: "Technology",
      description: "Process automation using machine learning",
      similarity: 0.71,
      funding: "Series A",
      location: "Boston, MA",
    },
  ];

  const mockSimilarityMetrics = {
    textSimilarity: 0.78,
    industryMatch: 0.95,
    keywordOverlap: 0.82,
    marketSegment: 0.88,
  };

  const competitionLevels = [
    {
      level: "Low",
      threshold: 0.3,
      color: "#22c55e",
      description: "Minimal competition",
    },
    {
      level: "Medium",
      threshold: 0.6,
      color: "#f59e0b",
      description: "Moderate competition",
    },
    {
      level: "High",
      threshold: 1.0,
      color: "#ef4444",
      description: "High competition",
    },
  ];

  useEffect(() => {
    if (!startupData) {
      navigate("/input");
    }
  }, [startupData, navigate]);

  const analyzeCompetition = async () => {
    if (!startupData) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 2500));

      // Calculate competition score based on similarity
      const avgSimilarity =
        mockSimilarStartups.reduce(
          (sum, startup) => sum + startup.similarity,
          0
        ) / mockSimilarStartups.length;
      const competitionScore =
        avgSimilarity > 0.7 ? "High" : avgSimilarity > 0.4 ? "Medium" : "Low";

      setCompetitionScore(competitionScore);
      setSimilarStartups(mockSimilarStartups);
      setSimilarityMetrics(mockSimilarityMetrics);

      // Create analysis results
      const results = {
        competitionScore,
        similarStartups: mockSimilarStartups.length,
        similarityMetrics: mockSimilarityMetrics,
        similarStartupsList: mockSimilarStartups,
        timestamp: new Date().toISOString(),
      };

      setAnalysisResults(results);
      onAnalysisComplete(results);
    } catch (err) {
      setError("Failed to analyze competition. Please try again.");
      console.error("Competition analysis error:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getCompetitionColor = (level) => {
    const levelData = competitionLevels.find((l) => l.level === level);
    return levelData ? levelData.color : "#6b7280";
  };

  const getCompetitionDescription = (level) => {
    const levelData = competitionLevels.find((l) => l.level === level);
    return levelData ? levelData.description : "Unknown";
  };

  const getSimilarityColor = (similarity) => {
    if (similarity >= 0.8) return "text-danger-600";
    if (similarity >= 0.6) return "text-warning-600";
    return "text-success-600";
  };

  const getSimilarityIcon = (similarity) => {
    if (similarity >= 0.8)
      return <XCircle className="w-4 h-4 text-danger-600" />;
    if (similarity >= 0.6)
      return <AlertTriangle className="w-4 h-4 text-warning-600" />;
    return <CheckCircle className="w-4 h-4 text-success-600" />;
  };

  const exportResults = () => {
    if (!analysisResults) return;

    const dataStr = JSON.stringify(analysisResults, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `competition-analysis-${startupData.name.replace(
      /\s+/g,
      "-"
    )}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const pieData = [
    {
      name: "High Similarity",
      value: similarStartups.filter((s) => s.similarity >= 0.8).length,
      color: "#ef4444",
    },
    {
      name: "Medium Similarity",
      value: similarStartups.filter(
        (s) => s.similarity >= 0.6 && s.similarity < 0.8
      ).length,
      color: "#f59e0b",
    },
    {
      name: "Low Similarity",
      value: similarStartups.filter((s) => s.similarity < 0.6).length,
      color: "#22c55e",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Competition Scoring
        </h1>
        <p className="text-lg text-gray-600">
          Analyze market competition and identify similar startups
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
              <p className="text-sm text-gray-600">Description</p>
              <p className="text-sm bg-gray-50 p-3 rounded-lg mt-1">
                {startupData.description}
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
              Compare your startup against existing companies using ML
              similarity analysis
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
              onClick={analyzeCompetition}
              disabled={isAnalyzing}
              className="btn-primary flex items-center space-x-2 disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <div className="loading-spinner"></div>
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Target className="w-4 h-4" />
                  <span>Analyze Competition</span>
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
            <AlertTriangle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Analysis Results */}
      {analysisResults && (
        <div className="space-y-8">
          {/* Competition Score */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Competition Level
              </h2>
              <div className="flex items-center space-x-3">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-xl"
                  style={{
                    backgroundColor: getCompetitionColor(competitionScore),
                  }}
                >
                  {competitionScore}
                </div>
                <div>
                  <p className="text-sm text-gray-600">Competition Level</p>
                  <p className="font-semibold text-gray-900">
                    {getCompetitionDescription(competitionScore)}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">
                Based on similarity analysis with {similarStartups.length}{" "}
                similar startups found in the market.
                {competitionScore === "High" &&
                  " Consider differentiating your value proposition."}
                {competitionScore === "Medium" &&
                  " There is moderate competition. Focus on your unique advantages."}
                {competitionScore === "Low" &&
                  " Great opportunity with minimal direct competition."}
              </p>
            </div>
          </div>

          {/* Similarity Metrics */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Similarity Analysis
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {Object.entries(similarityMetrics).map(([metric, value]) => (
                <div key={metric} className="text-center">
                  <div className="w-20 h-20 mx-auto mb-3 rounded-full bg-primary-100 flex items-center justify-center">
                    <span className="text-2xl font-bold text-primary-600">
                      {Math.round(value * 100)}%
                    </span>
                  </div>
                  <h3 className="font-medium text-gray-900 capitalize">
                    {metric.replace(/([A-Z])/g, " $1").trim()}
                  </h3>
                </div>
              ))}
            </div>
          </div>

          {/* Similarity Distribution */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Similarity Distribution
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Distribution Chart
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Similarity Breakdown
                </h3>
                <div className="space-y-3">
                  {pieData.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-2">
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: item.color }}
                        ></div>
                        <span className="text-sm font-medium">{item.name}</span>
                      </div>
                      <span className="text-sm text-gray-600">
                        {item.value} startups
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Similar Startups */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Similar Startups
            </h2>
            <div className="space-y-4">
              {similarStartups.map((startup) => (
                <div
                  key={startup.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {startup.name}
                        </h3>
                        <span className="text-sm text-gray-600">
                          ({startup.funding})
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        {startup.description}
                      </p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span>📍 {startup.location}</span>
                        <span>🏢 {startup.industry}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      {getSimilarityIcon(startup.similarity)}
                      <span
                        className={`font-semibold ${getSimilarityColor(
                          startup.similarity
                        )}`}
                      >
                        {Math.round(startup.similarity * 100)}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Strategic Recommendations
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Competitive Advantages
                </h3>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3 p-3 bg-success-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-success-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-success-800">
                        Unique Value Proposition
                      </p>
                      <p className="text-sm text-success-700">
                        Focus on what makes your startup different from
                        competitors
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3 p-3 bg-success-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-success-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-success-800">
                        Market Positioning
                      </p>
                      <p className="text-sm text-success-700">
                        Identify underserved market segments
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Risk Mitigation
                </h3>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3 p-3 bg-warning-50 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-warning-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-warning-800">
                        Monitor Competitors
                      </p>
                      <p className="text-sm text-warning-700">
                        Keep track of similar startups and their progress
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3 p-3 bg-warning-50 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-warning-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-warning-800">
                        Differentiation Strategy
                      </p>
                      <p className="text-sm text-warning-700">
                        Develop unique features or business models
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={() => navigate("/trend-analysis")}
          className="btn-secondary"
        >
          Back to Trend Analysis
        </button>
        {analysisResults && (
          <button
            onClick={() => navigate("/success-prediction")}
            className="btn-primary flex items-center space-x-2"
          >
            <span>Next: Success Prediction</span>
            <Target className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default CompetitionScoring;
