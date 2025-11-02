# Quick Start: Success Prediction Model

## Overview

The Success Prediction Model has been successfully integrated into your ML Startup Analyzer application. This feature predicts the probability of startup success and funding potential based on pitch text, trend scores, and competition analysis.

## What Was Added

### Backend

1. **Training Script** (`backend/train_success_model.py`)

   - Trains RandomForest and XGBoost models
   - Generates synthetic dataset if no CSV provided
   - Saves model artifacts (model, scaler, features, metadata)

2. **API Endpoint** (`backend/app.py`)

   - `/api/success/predict` - Predict success probability
   - Feature engineering functions
   - Mock predictions if models not trained

3. **Dependencies** (`backend/requirements.txt`)
   - Added XGBoost >= 2.1.3

### Frontend

1. **Component** (`src/components/SuccessPrediction.js`)

   - Success probability visualization
   - Funding potential estimates
   - Actionable recommendations
   - Risk analysis

2. **Integration**
   - Dashboard shows success probability card
   - New route: `/success-prediction`
   - Workflow: Trend → Competition → Success Prediction

## Quick Setup

### Step 1: Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### Step 2: Train the Model (Optional)

If you have a dataset:

```bash
# Place your dataset as 'startup_dataset.csv' in backend/
python train_success_model.py
```

If you don't have a dataset, the system will:

- Generate synthetic training data automatically
- Train models and save artifacts
- Work with mock predictions until models are trained

### Step 3: Start the Application

```bash
# Terminal 1: Start Backend
cd backend
python -m uvicorn app:app --reload

# Terminal 2: Start Frontend
cd ..  # Back to project root
npm start
```

### Step 4: Use the Feature

1. Navigate to http://localhost:3000
2. Add your startup data
3. Run Trend Analysis
4. Run Competition Scoring
5. Click "Success Prediction" to get ML-powered prediction

## Workflow

```
Add Startup Data
      ↓
Trend Analysis (Google Trends)
      ↓
Competition Scoring (Similarity Analysis)
      ↓
Success Prediction (ML Model) ← NEW!
      ↓
Dashboard Summary
```

## Features

### Success Prediction Provides:

- **Success Probability** (0-100%): Overall success likelihood
- **Success Label**: High/Moderate/Low/Very Low Success
- **Funding Potential**: Estimated funding amount
- **Recommendations**: Actionable insights
- **Risk Analysis**: Key risk factors identified
- **Visual Charts**: Radial bars and pie charts

### Model Features Used:

- Pitch text: Length, word count, sentiment
- Industry: One-hot encoded categories
- Trend score: Google Trends popularity
- Competition: Low/Medium/High encoding
- Team metrics: Size, experience estimates

## API Usage

### Request

```json
POST /api/success/predict

{
  "startup": {
    "name": "My Startup",
    "industry": "Technology",
    "description": "...",
    "pitch": "We revolutionize..."
  },
  "trend_score": 75.5,
  "competition_score": "Low"
}
```

### Response

```json
{
  "success_probability": 82.45,
  "success_label": "High Success",
  "funding_potential": 1236750.0,
  "recommendations": [...],
  "model_info": {
    "model_loaded": true,
    "model_name": "XGBoost",
    "accuracy": 0.8750
  }
}
```

## Adding Your Own Dataset

To train with real data:

1. Create a CSV file with these columns:

   - `name`: Startup name
   - `industry`: Industry category
   - `pitch`: Pitch text
   - `funding_amount`: Funding amount
   - `team_size`: Team size
   - `years_experience`: Years of experience
   - `trend_score`: Trend popularity (0-100)
   - `competition_score`: Low/Medium/High
   - `success`: 1 for success, 0 for failure

2. Save as `backend/startup_dataset.csv`

3. Run training:

```bash
python train_success_model.py
```

## Troubleshooting

### Models Not Loading

- Check if model files exist in `backend/` directory
- Files needed: `success_model.joblib`, `success_scaler.joblib`, etc.
- Run training script to generate them

### API Errors

- Ensure backend is running on port 8000
- Check browser console for errors
- Verify CORS is enabled in backend

### Mock vs Real Predictions

- Mock predictions work without training
- Train models for accurate predictions
- Check `model_info.model_loaded` in response

## Next Steps

1. **Add Real Data**: Replace synthetic data with actual startup dataset
2. **Tune Models**: Adjust hyperparameters for better accuracy
3. **Feature Engineering**: Add more features (traffic, social media, etc.)
4. **A/B Testing**: Compare model performance
5. **Retraining**: Periodically retrain as new data arrives

## Documentation

- Full documentation: `backend/SUCCESS_PREDICTION_README.md`
- Model training: See `train_success_model.py` comments
- API reference: See `app.py` docstrings

## Support

For issues or questions:

1. Check the troubleshooting section
2. Review the full README
3. Check browser console and backend logs
4. Verify all dependencies are installed

---

**Note**: The model currently uses synthetic data for demonstration. For production use, train with real startup success data.
