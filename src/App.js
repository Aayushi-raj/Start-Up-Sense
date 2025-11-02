import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Dashboard from "./components/Dashboard";
import TrendAnalysis from "./components/TrendAnalysis";
import CompetitionScoring from "./components/CompetitionScoring";
import SuccessPrediction from "./components/SuccessPrediction";
import StartupInput from "./components/StartupInput";
import ErrorBoundary from "./components/ErrorBoundary";
import { ToastProvider } from "./components/ToastContainer";
import "./App.css";

function App() {
  const [currentStartup, setCurrentStartup] = useState(null);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [trendResults, setTrendResults] = useState(null);
  const [competitionResults, setCompetitionResults] = useState(null);
  const [successResults, setSuccessResults] = useState(null);

  const handleStartupSubmit = (startupData) => {
    setCurrentStartup(startupData);
    // Here you would typically call your ML API
    console.log("Startup data submitted:", startupData);
  };

  const handleAnalysisComplete = (results) => {
    setAnalysisResults(results);
  };

  const handleTrendComplete = (results) => {
    setTrendResults(results);
    setAnalysisResults(results);
  };

  const handleCompetitionComplete = (results) => {
    setCompetitionResults(results);
    setAnalysisResults(results);
  };

  const handleSuccessComplete = (results) => {
    setSuccessResults(results);
    setAnalysisResults(results);
  };

  return (
    <ErrorBoundary>
      <ToastProvider>
        <Router>
          <div className="min-h-screen bg-gray-50">
            <Header />
            <main className="container mx-auto px-4 py-8">
              <Routes>
                <Route
                  path="/"
                  element={
                    <Dashboard
                      currentStartup={currentStartup}
                      analysisResults={analysisResults}
                    />
                  }
                />
                <Route
                  path="/input"
                  element={
                    <StartupInput
                      onSubmit={handleStartupSubmit}
                      currentStartup={currentStartup}
                    />
                  }
                />
                <Route
                  path="/trend-analysis"
                  element={
                    <TrendAnalysis
                      startupData={currentStartup}
                      onAnalysisComplete={handleTrendComplete}
                    />
                  }
                />
                <Route
                  path="/competition-scoring"
                  element={
                    <CompetitionScoring
                      startupData={currentStartup}
                      onAnalysisComplete={handleCompetitionComplete}
                    />
                  }
                />
                <Route
                  path="/success-prediction"
                  element={
                    <SuccessPrediction
                      startupData={currentStartup}
                      trendAnalysis={trendResults}
                      competitionAnalysis={competitionResults}
                      onAnalysisComplete={handleSuccessComplete}
                    />
                  }
                />
              </Routes>
            </main>
          </div>
        </Router>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
