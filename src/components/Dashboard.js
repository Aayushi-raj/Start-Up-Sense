import React from "react";
import { Link } from "react-router-dom";
import {
  TrendingUp,
  Users,
  BarChart3,
  ArrowRight,
  AlertCircle,
  Target,
} from "lucide-react";

const Dashboard = ({ currentStartup, analysisResults }) => {
  const hasStartupData = currentStartup !== null;
  const hasAnalysisResults = analysisResults !== null;

  const quickActions = [
    {
      title: "Add Startup Data",
      description: "Input your startup information for analysis",
      icon: BarChart3,
      path: "/input",
      color: "bg-primary-500",
      available: true,
    },
    {
      title: "Trend Analysis",
      description: "Analyze market trends using Google Trends data",
      icon: TrendingUp,
      path: "/trend-analysis",
      color: "bg-success-500",
      available: hasStartupData,
    },
    {
      title: "Competition Scoring",
      description: "Evaluate market competition and similarity",
      icon: Users,
      path: "/competition-scoring",
      color: "bg-warning-500",
      available: hasStartupData,
    },
    {
      title: "Success Prediction",
      description: "ML-powered prediction of startup success potential",
      icon: Target,
      path: "/success-prediction",
      color: "bg-indigo-500",
      available:
        hasStartupData &&
        analysisResults?.trendScore &&
        analysisResults?.competitionScore,
    },
  ];

  const getScoreColor = (score) => {
    if (score >= 80) return "text-success-600";
    if (score >= 60) return "text-warning-600";
    return "text-danger-600";
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    if (score >= 40) return "Fair";
    return "Poor";
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">StartUpSense</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Analyze market trends and competition for your startup using advanced
          ML algorithms and Google Trends data.
        </p>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Startup Data</p>
              <p className="text-2xl font-bold text-gray-900">
                {hasStartupData ? "Loaded" : "Not Loaded"}
              </p>
            </div>
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center ${
                hasStartupData ? "bg-success-100" : "bg-gray-100"
              }`}
            >
              <BarChart3
                className={`w-6 h-6 ${
                  hasStartupData ? "text-success-600" : "text-gray-400"
                }`}
              />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Trend Analysis
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {analysisResults?.trendScore
                  ? `${analysisResults.trendScore}%`
                  : "Pending"}
              </p>
            </div>
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center ${
                analysisResults?.trendScore ? "bg-success-100" : "bg-gray-100"
              }`}
            >
              <TrendingUp
                className={`w-6 h-6 ${
                  analysisResults?.trendScore
                    ? "text-success-600"
                    : "text-gray-400"
                }`}
              />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Competition Score
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {analysisResults?.competitionScore
                  ? analysisResults.competitionScore
                  : "Pending"}
              </p>
            </div>
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center ${
                analysisResults?.competitionScore
                  ? "bg-warning-100"
                  : "bg-gray-100"
              }`}
            >
              <Users
                className={`w-6 h-6 ${
                  analysisResults?.competitionScore
                    ? "text-warning-600"
                    : "text-gray-400"
                }`}
              />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Success Probability
              </p>
              <p
                className={`text-2xl font-bold ${
                  analysisResults?.successProbability
                    ? getScoreColor(analysisResults.successProbability)
                    : "text-gray-900"
                }`}
              >
                {analysisResults?.successProbability
                  ? `${analysisResults.successProbability}%`
                  : "Pending"}
              </p>
            </div>
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center ${
                analysisResults?.successProbability
                  ? "bg-indigo-100"
                  : "bg-gray-100"
              }`}
            >
              <Target
                className={`w-6 h-6 ${
                  analysisResults?.successProbability
                    ? "text-indigo-600"
                    : "text-gray-400"
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <Link
                key={index}
                to={action.available ? action.path : "#"}
                className={`card analysis-card ${
                  action.available
                    ? "cursor-pointer hover:shadow-lg"
                    : "opacity-50 cursor-not-allowed"
                }`}
              >
                <div className="flex items-start space-x-4">
                  <div
                    className={`w-12 h-12 rounded-lg ${action.color} flex items-center justify-center flex-shrink-0`}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {action.title}
                    </h3>
                    <p className="text-gray-600 mb-4">{action.description}</p>
                    {action.available ? (
                      <div className="flex items-center text-primary-600 font-medium">
                        <span>Get Started</span>
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </div>
                    ) : (
                      <div className="flex items-center text-gray-500">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        <span>Complete previous step</span>
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Analysis Results Summary */}
      {hasAnalysisResults && (
        <div className="card">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Analysis Summary
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {analysisResults.trendScore && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Trend Analysis
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Trend Score</span>
                    <span
                      className={`font-semibold ${getScoreColor(
                        analysisResults.trendScore
                      )}`}
                    >
                      {analysisResults.trendScore}% (
                      {getScoreLabel(analysisResults.trendScore)})
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full progress-bar`}
                      style={{ width: `${analysisResults.trendScore}%` }}
                    ></div>
                  </div>
                </div>
                {analysisResults.keywords && (
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Top Keywords:</p>
                    <div className="flex flex-wrap">
                      {analysisResults.keywords
                        .slice(0, 5)
                        .map((keyword, index) => (
                          <span key={index} className="keyword-tag">
                            {keyword}
                          </span>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {analysisResults.competitionScore && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Competition Analysis
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">
                      Competition Level
                    </span>
                    <span
                      className={`font-semibold px-2 py-1 rounded-full text-xs ${
                        analysisResults.competitionScore === "Low"
                          ? "competition-score-low"
                          : analysisResults.competitionScore === "Medium"
                          ? "competition-score-medium"
                          : "competition-score-high"
                      }`}
                    >
                      {analysisResults.competitionScore}
                    </span>
                  </div>
                  {analysisResults.similarStartups && (
                    <div>
                      <p className="text-sm text-gray-600">
                        Similar startups found:{" "}
                        {analysisResults.similarStartups}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
