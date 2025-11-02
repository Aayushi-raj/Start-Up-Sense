from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import pandas as pd
import numpy as np
from pytrends.request import TrendReq
import time
from random import uniform
import nltk
import re
from collections import Counter
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import StandardScaler, LabelEncoder
import joblib
import os
import xgboost as xgb

# Ensure NLTK stopwords are available
try:
	nltk.data.find("corpora/stopwords")
except LookupError:
	nltk.download("stopwords")

from nltk.corpus import stopwords

app = FastAPI(title="Trend Analysis API", version="1.0.0")

# CORS for local dev
app.add_middleware(
	CORSMiddleware,
	allow_origins=["*"],
	allow_credentials=True,
	allow_methods=["*"],
	allow_headers=["*"],
)

# Initialize shared state
pytrends = TrendReq(hl="en-US", tz=360)
stop_words = set(stopwords.words("english"))
trend_cache: Dict[tuple, float] = {}

MODEL_PATH = "trend_model.joblib"
SCALER_PATH = "trend_scaler.joblib"
SUCCESS_MODEL_PATH = "success_model.joblib"
SUCCESS_SCALER_PATH = "success_scaler.joblib"
SUCCESS_FEATURES_PATH = "success_features.joblib"
SUCCESS_METADATA_PATH = "success_metadata.joblib"

def extract_keywords(text: str, top_k: int = 10) -> List[Dict[str, Any]]:
	words = re.findall(r"\b[a-zA-Z]{3,}\b", str(text).lower())
	words = [w for w in words if w not in stop_words]
	freq = Counter(words)
	return [{"keyword": w, "count": c} for w, c in freq.most_common(top_k)]

def get_trend_score_fast(keywords: List[str]) -> float:
	if not keywords:
		return 0.0
	key = tuple(sorted(keywords))
	if key in trend_cache:
		return trend_cache[key]
	try:
		pytrends.build_payload(keywords, cat=0, timeframe="today 12-m", geo="IN")
		data = pytrends.interest_over_time()
		avg_score = data[keywords].mean().mean() if not data.empty else 0.0
	except Exception:
		avg_score = 0.0
	trend_cache[key] = float(avg_score)
	time.sleep(uniform(1, 2))
	return float(avg_score)

def load_or_train_dummy():
	# Fallback small scaler+model in case you don't have a dataset piped in yet
	if os.path.exists(MODEL_PATH) and os.path.exists(SCALER_PATH):
		return joblib.load(MODEL_PATH), joblib.load(SCALER_PATH)
	scaler = StandardScaler()
	X = np.array([10, 20, 30, 40, 50, 60, 70, 80, 90]).reshape(-1, 1)
	Xs = scaler.fit_transform(X)
	y = (X.flatten() > 45).astype(int)
	model = LinearRegression().fit(Xs, y)
	joblib.dump(model, MODEL_PATH)
	joblib.dump(scaler, SCALER_PATH)
	return model, scaler

model, scaler = load_or_train_dummy()

# Load success prediction models
def load_success_models():
	"""Load success prediction model and scaler"""
	if os.path.exists(SUCCESS_MODEL_PATH) and os.path.exists(SUCCESS_SCALER_PATH):
		try:
			success_model = joblib.load(SUCCESS_MODEL_PATH)
			success_scaler = joblib.load(SUCCESS_SCALER_PATH)
			success_features = joblib.load(SUCCESS_FEATURES_PATH) if os.path.exists(SUCCESS_FEATURES_PATH) else None
			success_metadata = joblib.load(SUCCESS_METADATA_PATH) if os.path.exists(SUCCESS_METADATA_PATH) else None
			print("Success prediction models loaded successfully")
			return success_model, success_scaler, success_features, success_metadata
		except Exception as e:
			print(f"Error loading success models: {e}")
			return None, None, None, None
	return None, None, None, None

success_model, success_scaler, success_features, success_metadata = load_success_models()

def calculate_text_features(text: str) -> Dict[str, float]:
	"""Calculate features from pitch text"""
	if not text:
		return {
			'text_length': 0,
			'word_count': 0,
			'avg_word_length': 0,
			'sentences_count': 0,
			'exclamations': 0,
			'questions': 0,
			'uppercase_ratio': 0,
		}
	
	text_str = str(text)
	sentences = text_str.split('.')
	words = text_str.split()
	
	return {
		'text_length': len(text_str),
		'word_count': len(words),
		'avg_word_length': np.mean([len(w) for w in words]) if words else 0,
		'sentences_count': len([s for s in sentences if s.strip()]),
		'exclamations': text_str.count('!'),
		'questions': text_str.count('?'),
		'uppercase_ratio': sum(1 for c in text_str if c.isupper()) / len(text_str) if text_str else 0,
	}

def calculate_industry_features(industry: str, industries_list: List[str]) -> Dict[str, float]:
	"""One-hot encode industry features"""
	features = {f'industry_{ind}': 0.0 for ind in industries_list}
	if industry and industry in industries_list:
		features[f'industry_{industry}'] = 1.0
	return features

class TextBody(BaseModel):
	text: str

class TrendsBody(BaseModel):
	keywords: List[str]
	timeframe: Optional[str] = "12m"

class StartupData(BaseModel):
	name: Optional[str] = None
	industry: Optional[str] = None
	description: Optional[str] = None
	pitch: str

@app.get("/api/health")
def health():
	return {"status": "ok"}

@app.post("/api/trend/extract-keywords")
def api_extract_keywords(body: TextBody):
	kws = extract_keywords(body.text, top_k=10)
	return {"keywords": kws}

@app.post("/api/trend/google-trends")
def api_google_trends(body: TrendsBody):
	keywords = [k for k in body.keywords if isinstance(k, str) and k.strip()]
	if not keywords:
		return {"trends": [], "keywords": [], "timeframe": body.timeframe}
	pytrends.build_payload(keywords, cat=0, timeframe="today 12-m", geo="IN")
	data = pytrends.interest_over_time()
	if data.empty:
		return {"trends": [], "keywords": keywords, "timeframe": body.timeframe}
	# shape into [{month, score}] like the frontend expects (approximate monthly labeling)
	series = data[keywords].mean(axis=1)
	out = [{"month": idx.strftime("%b %Y") if hasattr(idx, "strftime") else str(idx), "score": float(val)} for idx, val in series.items()]
	return {"trends": out, "keywords": keywords, "timeframe": body.timeframe}

@app.post("/api/trend/calculate-score")
def api_calculate_score(startup: StartupData):
	kws = [k["keyword"] for k in extract_keywords(startup.pitch, top_k=10)]
	avg_score = get_trend_score_fast(kws)
	Xt = scaler.transform([[avg_score]])
	pred = float(model.predict(Xt)[0])
	label = "High" if pred > 0.5 else "Low"
	# Build keywordScores for charts (mocked per-keyword score using same avg)
	keyword_scores = [{"keyword": k, "score": int(max(0, min(100, avg_score))), "trend": "up" if avg_score >= 50 else "down"} for k in kws[:8]]
	# Build trendData series from score baseline
	trend_data = [{"month": m, "score": int(max(0, min(100, avg_score + d)))} for m, d in zip(
		["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
		[ -5, 0, 3, 6, 10, 8, 12, 9, 5, 2, 7, 4 ]
	)]
	return {
		"trendScore": int(max(0, min(100, round(avg_score)))),
		"keywords": kws,
		"trendData": trend_data,
		"keywordScores": keyword_scores,
		"timestamp": pd.Timestamp.utcnow().isoformat()
	}

class SuccessPredictionBody(BaseModel):
	startup: StartupData
	trend_score: float
	competition_score: str

@app.post("/api/success/predict")
def api_predict_success(body: SuccessPredictionBody):
	"""
	Predict startup success probability based on pitch text, trend score, and competition level.
	
	Args:
		body: Request body containing startup data, trend_score, and competition_score
	
	Returns:
		Success prediction with probability score and recommendations
	"""
	startup = body.startup
	trend_score = body.trend_score
	competition_score = body.competition_score
	# If models not loaded, return mock prediction
	if success_model is None or success_scaler is None:
		# Mock prediction based on rules
		mock_score = (
			trend_score / 100 * 0.4 +
			(0.3 if competition_score == "Low" else 0.15 if competition_score == "Medium" else 0.0) +
			np.random.uniform(0.1, 0.3)
		)
		mock_score = max(0, min(100, mock_score * 100))
		return {
			"success_probability": round(mock_score, 2),
			"success_label": "High Success" if mock_score >= 60 else "Moderate Success" if mock_score >= 40 else "Low Success",
			"funding_potential": round(mock_score * 10000, 2),
			"recommendations": generate_mock_recommendations(mock_score, trend_score, competition_score),
			"model_info": {
				"model_loaded": False,
				"note": "Using mock predictions. Train models first."
			}
		}
	
	try:
		# Extract features
		text_feats = calculate_text_features(startup.pitch)
		
		# Get industry features
		industries = ['Technology', 'Healthcare', 'Finance', 'Education', 'E-commerce', 
					  'Manufacturing', 'Retail', 'Energy', 'Other']
		industry_feats = calculate_industry_features(startup.industry, industries)
		
		# Competition encoding
		competition_map = {'Low': 0, 'Medium': 1, 'High': 2}
		competition_encoded = competition_map.get(competition_score, 1)
		
		# Mock additional features (in production, these would come from actual data)
		funding_amount = 100000 * (trend_score / 100)  # Estimate based on trend
		team_size = 10  # Default estimate
		years_experience = 5  # Default estimate
		
		# Combine features in expected order
		features_dict = {
			**text_feats,
			**industry_feats,
			'trend_score': trend_score,
			'funding_amount': funding_amount,
			'team_size': team_size,
			'years_experience': years_experience,
			'competition_encoded': competition_encoded
		}
		
		# Get feature order from saved features
		if success_features:
			feature_vector = [features_dict.get(f, 0.0) for f in success_features]
		else:
			feature_vector = list(features_dict.values())
		
		# Scale and predict
		feature_array = np.array(feature_vector).reshape(1, -1)
		scaled_features = success_scaler.transform(feature_array)
		
		# Get prediction probability
		if hasattr(success_model, 'predict_proba'):
			probabilities = success_model.predict_proba(scaled_features)[0]
			success_prob = probabilities[1] if len(probabilities) > 1 else probabilities[0]
		else:
			success_prob = float(success_model.predict(scaled_features)[0])
		
		# Convert to 0-100 scale
		success_score = success_prob * 100
		
		# Determine label
		if success_score >= 70:
			label = "High Success"
			potential = success_score * 15000
		elif success_score >= 50:
			label = "Moderate Success"
			potential = success_score * 12000
		elif success_score >= 30:
			label = "Low Success"
			potential = success_score * 8000
		else:
			label = "Very Low Success"
			potential = success_score * 5000
		
		# Generate recommendations
		recommendations = generate_recommendations(success_score, trend_score, competition_score, startup.industry)
		
		return {
			"success_probability": round(success_score, 2),
			"success_label": label,
			"funding_potential": round(potential, 2),
			"recommendations": recommendations,
			"model_info": {
				"model_loaded": True,
				"model_name": success_metadata.get('model_name', 'Unknown') if success_metadata else 'Unknown',
				"accuracy": success_metadata.get('accuracy', 0.0) if success_metadata else 0.0
			}
		}
	
	except Exception as e:
		print(f"Error in success prediction: {e}")
		raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

def generate_mock_recommendations(success_score: float, trend_score: float, competition: str) -> List[str]:
	"""Generate mock recommendations"""
	recommendations = []
	
	if trend_score < 40:
		recommendations.append("Improve market trend alignment - current keywords show low popularity")
	if competition == "High":
		recommendations.append("Differentiate your value proposition to stand out in competitive market")
	if success_score < 50:
		recommendations.append("Focus on strengthening your pitch and market positioning")
	else:
		recommendations.append("Good potential for success - continue refining your approach")
	
	return recommendations

def generate_recommendations(success_score: float, trend_score: float, competition: str, industry: str) -> List[str]:
	"""Generate actionable recommendations based on prediction"""
	recommendations = []
	
	if trend_score < 40:
		recommendations.append("⚠️ Low trend scores detected. Consider pivoting to more trending keywords and technologies.")
	elif trend_score > 80:
		recommendations.append("✅ Excellent trend alignment. Capitalize on trending topics in your pitch and marketing.")
	
	if competition == "High":
		recommendations.append("🔴 High competition detected. Focus on unique differentiation and niche market segments.")
	elif competition == "Low":
		recommendations.append("🟢 Low competition - great opportunity to capture market share early.")
	
	if success_score < 40:
		recommendations.append("📊 Improve pitch quality: focus on clear value proposition and market need.")
		recommendations.append("💡 Consider refining your business model and target customer segments.")
	elif success_score >= 70:
		recommendations.append("🌟 Strong success potential! Focus on execution and securing funding.")
	
	# Industry-specific recommendations
	if industry in ['Technology', 'Healthcare']:
		recommendations.append(f"🔬 Leverage regulatory advantages in {industry} sector for competitive edge.")
	
	return recommendations