import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Target,
  TrendingUp,
  DollarSign,
  CheckCircle,
  AlertCircle,
  Download,
  Lightbulb,
} from "lucide-react";
import {
  RadialBarChart,
  RadialBar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";

const SuccessPrediction = ({
  startupData,
  trendAnalysis,
  competitionAnalysis,
  onAnalysisComplete,
}) => {
  const navigate = useNavigate();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [successProbability, setSuccessProbability] = useState(null);
  const [fundingPotential, setFundingPotential] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!startupData) {
      navigate("/input");
    }
  }, [startupData, navigate]);

  const predictSuccess = async () => {
    if (!startupData || !trendAnalysis || !competitionAnalysis) {
      setError("Please complete trend and competition analysis first");
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      // Call API for success prediction
      const response = await fetch(
        "http://localhost:8000/api/success/predict",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            startup: {
              name: startupData.name,
              industry: startupData.industry,
              description: startupData.description,
              pitch: startupData.pitch,
            },
            trend_score: trendAnalysis.trendScore || 0,
            competition_score: competitionAnalysis.competitionScore || "Medium",
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to predict success");
      }

      const data = await response.json();

      setSuccessProbability(data.success_probability);
      setFundingPotential(data.funding_potential);
      setRecommendations(data.recommendations || []);

      // Create analysis results
      const results = {
        successProbability: data.success_probability,
        successLabel: data.success_label,
        fundingPotential: data.funding_potential,
        recommendations: data.recommendations,
        modelInfo: data.model_info,
        timestamp: new Date().toISOString(),
      };

      setAnalysisResults(results);
      onAnalysisComplete(results);
    } catch (err) {
      console.error("Success prediction error:", err);

      // Fallback to mock prediction
      const mockScore = calculateMockSuccess(
        trendAnalysis.trendScore || 50,
        competitionAnalysis.competitionScore || "Medium"
      );

      const mockResults = {
        successProbability: mockScore,
        successLabel: getSuccessLabel(mockScore),
        fundingPotential: mockScore * 10000,
        recommendations: generateMockRecommendations(
          mockScore,
          trendAnalysis.trendScore,
          competitionAnalysis.competitionScore
        ),
        modelInfo: { model_loaded: false, note: "Mock prediction" },
        timestamp: new Date().toISOString(),
      };

      setAnalysisResults(mockResults);
      onAnalysisComplete(mockResults);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const calculateMockSuccess = (trendScore, competitionScore) => {
    let baseScore = (trendScore / 100) * 60;

    const competitionWeights = {
      Low: 1.2,
      Medium: 1.0,
      High: 0.7,
    };

    baseScore *= competitionWeights[competitionScore] || 1.0;
    baseScore += Math.random() * 10; // Add some variation
    baseScore = Math.max(0, Math.min(100, baseScore));

    return Math.round(baseScore);
  };

  const getSuccessLabel = (score) => {
    if (score >= 70) return "High Success";
    if (score >= 50) return "Moderate Success";
    if (score >= 30) return "Low Success";
    return "Very Low Success";
  };

  const generateMockRecommendations = (
    successScore,
    trendScore,
    competitionScore
  ) => {
    const recommendations = [];

    if (trendScore < 40) {
      recommendations.push(
        "⚠️ Low trend scores. Consider pivoting to trending keywords."
      );
    } else if (trendScore > 80) {
      recommendations.push(
        "✅ Excellent trend alignment. Capitalize on trending topics."
      );
    }

    if (competitionScore === "High") {
      recommendations.push(
        "🔴 High competition. Focus on unique differentiation."
      );
    } else if (competitionScore === "Low") {
      recommendations.push("🟢 Low competition - great market opportunity.");
    }

    if (successScore < 40) {
      recommendations.push("📊 Improve pitch quality and value proposition.");
      recommendations.push("💡 Refine business model and target segments.");
    } else if (successScore >= 70) {
      recommendations.push(
        "🌟 Strong potential! Focus on execution and funding."
      );
    }

    return recommendations;
  };

  const getScoreColor = (score) => {
    if (score >= 70) return "text-success-600";
    if (score >= 50) return "text-warning-600";
    if (score >= 30) return "text-orange-600";
    return "text-danger-600";
  };

  const getScoreBgColor = (score) => {
    if (score >= 70) return "bg-success-100";
    if (score >= 50) return "bg-warning-100";
    if (score >= 30) return "bg-orange-100";
    return "bg-danger-100";
  };

  const exportResults = () => {
    if (!analysisResults) return;

    const dataStr = JSON.stringify(analysisResults, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `success-prediction-${startupData.name.replace(
      /\s+/g,
      "-"
    )}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Data for radial chart
  const radialData = [
    {
      name: "Success Probability",
      value: successProbability || 0,
      fill: getFillColor(successProbability || 0),
    },
  ];

  function getFillColor(score) {
    if (score >= 70) return "#22c55e";
    if (score >= 50) return "#f59e0b";
    if (score >= 30) return "#f97316";
    return "#ef4444";
  }

  // Data for pie chart showing success vs failure
  const pieData = [
    { name: "Success Probability", value: successProbability || 0 },
    { name: "Remaining Risk", value: 100 - (successProbability || 0) },
  ];

  const COLORS = ["#22c55e", "#e5e7eb"];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Success Prediction
        </h1>
        <p className="text-lg text-gray-600">
          ML-powered prediction of startup success and funding potential
        </p>
      </div>

      {/* Analysis Summary Cards */}
      {trendAnalysis && competitionAnalysis && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Trend Score</p>
                <p className="text-2xl font-bold text-gray-900">
                  {trendAnalysis.trendScore}%
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-primary-600" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Competition</p>
                <p className="text-2xl font-bold text-gray-900">
                  {competitionAnalysis.competitionScore}
                </p>
              </div>
              <Target className="w-8 h-8 text-warning-600" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Success Probability
                </p>
                <p
                  className={`text-2xl font-bold ${getScoreColor(
                    successProbability || 0
                  )}`}
                >
                  {successProbability !== null ? `${successProbability}%` : "—"}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-success-600" />
            </div>
          </div>
        </div>
      )}

      {/* Analysis Controls */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Run ML Prediction
            </h2>
            <p className="text-gray-600">
              Predict success probability using trained ML models with trend and
              competition data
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
              onClick={predictSuccess}
              disabled={isAnalyzing || !trendAnalysis || !competitionAnalysis}
              className="btn-primary flex items-center space-x-2 disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <div className="loading-spinner"></div>
                  <span>Predicting...</span>
                </>
              ) : (
                <>
                  <Target className="w-4 h-4" />
                  <span>Predict Success</span>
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
          {/* Main Prediction Display */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Success Prediction
              </h2>
              <div
                className={`px-4 py-2 rounded-full ${getScoreBgColor(
                  successProbability
                )}`}
              >
                <span
                  className={`font-bold text-lg ${getScoreColor(
                    successProbability
                  )}`}
                >
                  {analysisResults.successLabel}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Radial Chart */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4 text-center">
                  Success Probability
                </h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart
                      innerRadius="60%"
                      outerRadius="90%"
                      data={radialData}
                      startAngle={180}
                      endAngle={0}
                    >
                      <RadialBar
                        dataKey="value"
                        cornerRadius={10}
                        fill="#3b82f6"
                      />
                      <Legend
                        wrapperStyle={{ paddingTop: "20px" }}
                        formatter={(value, entry) => `${entry.payload.value}%`}
                      />
                      <Tooltip />
                    </RadialBarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Metrics Display */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Key Metrics
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Target className="w-8 h-8 text-primary-600" />
                        <div>
                          <p className="text-sm text-gray-600">
                            Success Probability
                          </p>
                          <p
                            className={`text-2xl font-bold ${getScoreColor(
                              successProbability
                            )}`}
                          >
                            {successProbability}%
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <DollarSign className="w-8 h-8 text-success-600" />
                        <div>
                          <p className="text-sm text-gray-600">
                            Funding Potential
                          </p>
                          <p className="text-2xl font-bold text-success-600">
                            ${fundingPotential.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    {analysisResults.modelInfo && (
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <p className="text-sm font-medium text-blue-900">
                          Model Information
                        </p>
                        <p className="text-xs text-blue-700 mt-1">
                          {analysisResults.modelInfo.model_loaded
                            ? `Model: ${
                                analysisResults.modelInfo.model_name
                              } | Accuracy: ${(
                                analysisResults.modelInfo.accuracy * 100
                              ).toFixed(1)}%`
                            : "Using mock prediction. Train models for accurate results."}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Pie Chart */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Success vs Risk
                  </h3>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <div className="card">
              <div className="flex items-center space-x-2 mb-6">
                <Lightbulb className="w-6 h-6 text-warning-600" />
                <h2 className="text-xl font-semibold text-gray-900">
                  Actionable Recommendations
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recommendations.map((rec, index) => (
                  <div
                    key={index}
                    className="flex items-start space-x-3 p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-100"
                  >
                    <AlertCircle className="w-5 h-5 text-primary-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-800">{rec}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Risk Factors */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Risk Analysis
            </h2>
            <div className="space-y-4">
              {successProbability < 50 && (
                <div className="flex items-start space-x-3 p-4 bg-danger-50 rounded-lg border border-danger-200">
                  <AlertCircle className="w-5 h-5 text-danger-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-danger-900">
                      Moderate Risk Detected
                    </p>
                    <p className="text-sm text-danger-700 mt-1">
                      Consider strategic pivots to improve success probability
                    </p>
                  </div>
                </div>
              )}

              {trendAnalysis && trendAnalysis.trendScore < 40 && (
                <div className="flex items-start space-x-3 p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <TrendingUp className="w-5 h-5 text-orange-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-orange-900">
                      Low Trend Score
                    </p>
                    <p className="text-sm text-orange-700 mt-1">
                      Market interest for your keywords is low. Consider
                      repositioning.
                    </p>
                  </div>
                </div>
              )}

              {competitionAnalysis &&
                competitionAnalysis.competitionScore === "High" && (
                  <div className="flex items-start space-x-3 p-4 bg-warning-50 rounded-lg border border-warning-200">
                    <Target className="w-5 h-5 text-warning-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-warning-900">
                        High Competition
                      </p>
                      <p className="text-sm text-warning-700 mt-1">
                        Intense market competition detected. Focus on unique
                        value proposition.
                      </p>
                    </div>
                  </div>
                )}
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={() => navigate("/competition-scoring")}
          className="btn-secondary"
        >
          Back to Competition Scoring
        </button>
        {analysisResults && (
          <button
            onClick={() => navigate("/")}
            className="btn-primary flex items-center space-x-2"
          >
            <span>Complete Analysis</span>
            <CheckCircle className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default SuccessPrediction;
