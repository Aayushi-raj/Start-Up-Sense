# Success Prediction Model

This directory contains the implementation of the **Success Prediction Model** for startups, which predicts the probability of success and funding potential based on pitch text, trend scores, and competition analysis.

## Overview

The Success Prediction Model uses machine learning algorithms (RandomForest and XGBoost) to predict startup success probability based on:

- **Pitch text features**: Text length, word count, sentiment indicators
- **Industry classification**: One-hot encoded industry tags
- **Trend scores**: Google Trends popularity scores (0-100)
- **Competition levels**: Low/Medium/High competition indicators
- **Additional metadata**: Funding amount estimates, team size, experience

## Files

### Training Script

- `train_success_model.py`: Main training script that:
  - Loads or generates synthetic startup dataset
  - Extracts features from pitch text, industry, and scores
  - Trains both RandomForest and XGBoost models
  - Evaluates models with cross-validation
  - Saves the best model and artifacts

### Model Artifacts (Generated)

- `success_model.joblib`: Trained ML model
- `success_scaler.joblib`: Feature scaler
- `success_features.joblib`: Feature names list
- `success_metadata.joblib`: Model metadata (name, accuracy, etc.)

### Backend Integration

- `app.py`: Contains:
  - `/api/success/predict` endpoint
  - Feature extraction functions
  - Model loading and prediction logic
  - Recommendations generation

## Usage

### Training the Model

```bash
# Navigate to backend directory
cd backend

# Train the model
python train_success_model.py
```

The script will:

1. Load dataset from `startup_dataset.csv` (or generate synthetic data)
2. Extract features from pitch text and metadata
3. Train RandomForest and XGBoost models
4. Compare models and select the best one
5. Save all artifacts to current directory

**Note**: For production use, replace the synthetic data generation with your actual startup dataset.

### Using the API

```python
POST /api/success/predict
Content-Type: application/json

{
  "name": "My Startup",
  "industry": "Technology",
  "description": "AI-powered solutions",
  "pitch": "We revolutionize industries through innovative technology...",
  "trend_score": 75.5,
  "competition_score": "Low"
}
```

**Response:**

```json
{
  "success_probability": 82.45,
  "success_label": "High Success",
  "funding_potential": 1236750.0,
  "recommendations": [
    "✅ Excellent trend alignment. Capitalize on trending topics.",
    "🟢 Low competition - great opportunity to capture market share.",
    "🌟 Strong success potential! Focus on execution and funding."
  ],
  "model_info": {
    "model_loaded": true,
    "model_name": "XGBoost",
    "accuracy": 0.875
  }
}
```

## Model Features

### Text Features

- `text_length`: Total character count
- `word_count`: Number of words
- `avg_word_length`: Average word length
- `sentences_count`: Number of sentences
- `exclamations`: Count of exclamation marks
- `questions`: Count of question marks
- `uppercase_ratio`: Ratio of uppercase characters

### Industry Features

- One-hot encoded industry categories (9 industries)
- Industries: Technology, Healthcare, Finance, Education, E-commerce, Manufacturing, Retail, Energy, Other

### Score Features

- `trend_score`: Google Trends popularity (0-100)
- `competition_encoded`: 0 (Low), 1 (Medium), 2 (High)
- `funding_amount`: Estimated funding potential
- `team_size`: Number of team members
- `years_experience`: Years of combined experience

## Model Performance

With synthetic data, typical performance metrics:

- **RandomForest**: ~85% accuracy
- **XGBoost**: ~88% accuracy (selected as default)
- **Cross-validation**: 5-fold CV for robust evaluation

## Recommendations

The model generates contextual recommendations based on:

- **Trend scores**: Suggestions for improving keyword alignment
- **Competition levels**: Advice on differentiation strategies
- **Success probability**: Action items for improving odds
- **Industry-specific**: Tailored advice based on sector

## Integration with Frontend

The Success Prediction component integrates seamlessly with the existing workflow:

1. **Trend Analysis** → Extracts keywords and calculates trend scores
2. **Competition Scoring** → Analyzes market competition
3. **Success Prediction** → Combines all features for final prediction

All three features work together to provide comprehensive startup analysis.

## Production Deployment

For production use:

1. **Replace synthetic data** with real startup dataset
2. **Add more features**: Funding rounds, traction metrics, team background
3. **Fine-tune models** with grid search or Bayesian optimization
4. **Monitor model performance** with A/B testing
5. **Update models** periodically as new data becomes available

## Dependencies

- scikit-learn >= 1.5.1
- xgboost >= 2.1.3
- pandas >= 2.2.2
- numpy >= 2.0.1
- joblib >= 1.4.2

Install with:

```bash
pip install -r requirements.txt
```

## License

MIT License - see main LICENSE file
