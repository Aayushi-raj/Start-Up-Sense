"""
Training script for Success Prediction Model
Trains RandomForest and XGBoost models to predict startup success/funding potential
"""

import pandas as pd
import numpy as np
import joblib
import os
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import classification_report, accuracy_score, confusion_matrix
import xgboost as xgb
from typing import Dict, List, Tuple

# Feature engineering functions
def calculate_text_features(text: str) -> Dict[str, float]:
    """Calculate features from pitch text"""
    if pd.isna(text) or not text:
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

def transform_merged_dataset(df: pd.DataFrame) -> pd.DataFrame:
    """
    Transform the merged_startups_with_descriptions.csv to the format expected by training
    
    Maps:
    - description -> pitch
    - category_code -> industry
    - funding_total_usd -> funding_amount
    - label -> success (1 for operating/IPO, 0 for closed)
    """
    print("Transforming merged dataset...")
    
    # Map category codes to readable industries
    category_map = {
        'software': 'Technology',
        'web': 'Technology',
        'mobile': 'Technology',
        'enterprise': 'Technology',
        'ecommerce': 'E-commerce',
        'advertising': 'Media',
        'games_video': 'Media',
        'health': 'Healthcare',
        'biotech': 'Healthcare',
        'medical': 'Healthcare',
        'finance': 'Finance',
        'other': 'Other',
        'hardware': 'Technology',
        'education': 'Education',
        'manufacturing': 'Manufacturing',
        'retail': 'Retail',
        'energy': 'Energy',
    }
    
    # Create new dataframe with mapped columns
    new_df = pd.DataFrame()
    
    # Map columns
    new_df['name'] = df['name']
    new_df['industry'] = df['category_code'].map(lambda x: category_map.get(str(x).lower(), 'Other') if pd.notna(x) else 'Other')
    new_df['pitch'] = df['description'].fillna('')
    
    # Handle funding
    new_df['funding_amount'] = df['funding_total_usd'].fillna(0)
    
    # Estimate team size from funding (rough heuristic)
    new_df['team_size'] = (df['funding_total_usd'] / 100000).clip(lower=1, upper=100).astype(int)
    
    # Use startup_age as experience proxy
    new_df['years_experience'] = df['startup_age'].fillna(5).clip(lower=0, upper=20)
    
    # Generate trend scores (would need actual trend analysis, using random for now)
    np.random.seed(42)
    new_df['trend_score'] = np.random.uniform(30, 90, len(df))
    
    # Generate competition scores based on category (would need actual analysis)
    high_comp_categories = ['software', 'web', 'mobile', 'advertising', 'games_video']
    medium_comp_categories = ['enterprise', 'ecommerce', 'finance', 'health']
    new_df['competition_score'] = df['category_code'].apply(
        lambda x: 'High' if str(x).lower() in high_comp_categories 
        else 'Medium' if str(x).lower() in medium_comp_categories 
        else 'Low'
    )
    
    # Map success: 1 for operating/IPO, 0 for closed
    status_map = {'operating': 1, 'ipo': 1, 'closed': 0, 'acquired': 1}
    new_df['success'] = df['status_encoded'].map(lambda x: 1 if x == 3 else 0)  # 3 is operating in encoded
    
    print(f"Transformed dataset: {len(new_df)} rows, Success rate: {new_df['success'].mean():.2%}")
    
    return new_df

def load_or_generate_dataset() -> pd.DataFrame:
    """
    Load dataset from CSV if exists, otherwise generate synthetic dataset
    For production, replace this with your actual dataset loading logic
    """
    # Try different possible CSV file names
    possible_csv_files = [
        "merged_startups_with_descriptions.csv",
        "startup_dataset.csv"
    ]
    
    for csv_path in possible_csv_files:
        if os.path.exists(csv_path):
            print(f"Loading dataset from {csv_path}")
            df = pd.read_csv(csv_path)
            
            # Check if this is the real merged dataset and transform it
            if 'description' in df.columns and 'category_code' in df.columns:
                print("Detected merged_startups_with_descriptions.csv - transforming...")
                df = transform_merged_dataset(df)
            elif 'pitch' in df.columns and 'industry' in df.columns:
                print("Detected startup_dataset.csv - using as is")
                pass  # Already in correct format
            else:
                print("Warning: CSV format not recognized, trying synthetic data...")
                break
            
            return df
    
    # Generate synthetic dataset for demonstration
    print("No suitable dataset found. Generating synthetic dataset...")
    np.random.seed(42)
    n_samples = 1000
    
    industries = ['Technology', 'Healthcare', 'Finance', 'Education', 'E-commerce', 
                  'Manufacturing', 'Retail', 'Energy', 'Other']
    
    data = {
        'name': [f'Startup_{i}' for i in range(n_samples)],
        'industry': np.random.choice(industries, n_samples),
        'pitch': [generate_synthetic_pitch(ind) for ind in np.random.choice(industries, n_samples)],
        'funding_amount': np.random.lognormal(mean=13, sigma=1.5, size=n_samples),
        'team_size': np.random.randint(1, 100, n_samples),
        'years_experience': np.random.uniform(0, 15, n_samples),
    }
    
    df = pd.DataFrame(data)
    
    # Calculate trend score and competition score as features
    df['trend_score'] = np.random.uniform(0, 100, n_samples)
    df['competition_score'] = np.random.choice(['Low', 'Medium', 'High'], n_samples)
    
    # Generate target variable based on features
    df['success'] = generate_success_label(df)
    
    # Save for future use
    df.to_csv(csv_path, index=False)
    print(f"Synthetic dataset saved to {csv_path}")
    
    return df

def generate_synthetic_pitch(industry: str) -> str:
    """Generate synthetic pitch text based on industry"""
    templates = {
        'Technology': "We are revolutionizing the {tech_field} industry through innovative {solution_type} solutions. Our platform leverages cutting-edge {technology} to help businesses {benefit}. With our unique approach, we're poised to capture significant market share.",
        'Healthcare': "Our healthcare startup is transforming patient care through {innovation_type}. We combine medical expertise with advanced technology to deliver {improvement}. Our solution addresses critical gaps in {medical_area}.",
        'Finance': "We're disrupting traditional finance with our {product_type} platform. Our technology enables {benefit} while maintaining security and compliance. We serve {target_market} with innovative financial solutions.",
        'Education': "Education technology is our passion. We're building the future of learning through {edtech_solution}. Our platform helps {beneficiaries} achieve better outcomes in {education_area}.",
    }
    
    tech_fields = ['AI', 'IoT', 'cloud computing', 'data analytics', 'automation']
    solution_types = ['AI-powered', 'automated', 'scalable', 'enterprise-grade']
    innovations = ['digital diagnostics', 'telemedicine', 'AI-assisted care', 'patient monitoring']
    
    template = templates.get(industry, "We are building innovative solutions in the {industry} space.")
    
    # Simple template filling
    if industry == 'Technology':
        pitch = f"We are revolutionizing the {np.random.choice(tech_fields)} industry through innovative {np.random.choice(solution_types)} solutions."
    elif industry == 'Healthcare':
        pitch = f"Our healthcare startup is transforming patient care through {np.random.choice(innovations)}."
    else:
        pitch = template.format(
            industry=industry,
            tech_field=np.random.choice(tech_fields),
            solution_type=np.random.choice(solution_types),
            innovation_type=np.random.choice(innovations),
            product_type='fintech',
            benefit='seamless transactions',
            target_market='SMBs',
            edtech_solution='AI tutoring',
            beneficiaries='students',
            education_area='STEM',
        )
    
    # Add more variation
    pitch += f" With {np.random.randint(2, 20)} years of combined experience, our team is uniquely positioned to succeed."
    pitch += f" Market analysis shows strong demand for our solution."
    
    return pitch

def generate_success_label(df: pd.DataFrame) -> int:
    """Generate success labels based on feature combinations"""
    success_prob = (
        df['trend_score'] / 100 * 0.3 +
        (df['funding_amount'] / df['funding_amount'].max()) * 0.2 +
        np.where(df['competition_score'] == 'Low', 0.3, 0) +
        np.where(df['competition_score'] == 'Medium', 0.1, 0) +
        np.random.uniform(0, 0.2, len(df))
    )
    
    return (success_prob > 0.5).astype(int)

def prepare_features(df: pd.DataFrame) -> Tuple[pd.DataFrame, np.ndarray]:
    """Extract and prepare features from dataset"""
    print("Extracting features...")
    
    # Extract text features
    text_features = pd.DataFrame([calculate_text_features(text) for text in df['pitch']])
    
    # Industry encoding
    industries = df['industry'].unique()
    industry_features = pd.DataFrame([calculate_industry_features(ind, industries) 
                                      for ind in df['industry']])
    
    # Competition score encoding
    competition_map = {'Low': 0, 'Medium': 1, 'High': 2}
    competition_encoded = df['competition_score'].map(competition_map)
    
    # Combine all features
    features = pd.concat([
        text_features,
        industry_features,
        df[['trend_score', 'funding_amount', 'team_size', 'years_experience']],
        pd.DataFrame({'competition_encoded': competition_encoded})
    ], axis=1)
    
    # Target variable
    target = df['success'].values
    
    return features, target

def train_models(X: pd.DataFrame, y: np.ndarray) -> Dict:
    """Train both RandomForest and XGBoost models"""
    print("\nPreparing data...")
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Scale features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    print("\nTraining RandomForest model...")
    rf_model = RandomForestClassifier(
        n_estimators=100,
        max_depth=15,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )
    rf_model.fit(X_train_scaled, y_train)
    
    # Evaluate RF
    y_pred_rf = rf_model.predict(X_test_scaled)
    rf_acc = accuracy_score(y_test, y_pred_rf)
    print(f"RandomForest Accuracy: {rf_acc:.4f}")
    
    print("\nTraining XGBoost model...")
    xgb_model = xgb.XGBClassifier(
        n_estimators=100,
        max_depth=6,
        learning_rate=0.1,
        subsample=0.8,
        colsample_bytree=0.8,
        random_state=42,
        eval_metric='logloss'
    )
    xgb_model.fit(X_train_scaled, y_train)
    
    # Evaluate XGB
    y_pred_xgb = xgb_model.predict(X_test_scaled)
    xgb_acc = accuracy_score(y_test, y_pred_xgb)
    print(f"XGBoost Accuracy: {xgb_acc:.4f}")
    
    # Cross-validation scores
    print("\nRunning cross-validation...")
    rf_scores = cross_val_score(rf_model, X_train_scaled, y_train, cv=5, scoring='accuracy')
    xgb_scores = cross_val_score(xgb_model, X_train_scaled, y_train, cv=5, scoring='accuracy')
    
    print(f"RandomForest CV Score: {rf_scores.mean():.4f} (+/- {rf_scores.std():.4f})")
    print(f"XGBoost CV Score: {xgb_scores.mean():.4f} (+/- {xgb_scores.std():.4f})")
    
    # Choose best model
    if xgb_acc >= rf_acc:
        best_model = xgb_model
        best_name = "XGBoost"
    else:
        best_model = rf_model
        best_name = "RandomForest"
    
    print(f"\nBest model: {best_name} with accuracy {max(rf_acc, xgb_acc):.4f}")
    
    return {
        'model': best_model,
        'model_name': best_name,
        'scaler': scaler,
        'features': list(X.columns),
        'accuracy': max(rf_acc, xgb_acc),
        'rf_model': rf_model,
        'rf_accuracy': rf_acc,
        'xgb_model': xgb_model,
        'xgb_accuracy': xgb_acc,
    }

def save_model_artifacts(model_data: Dict):
    """Save trained model and artifacts"""
    print("\nSaving model artifacts...")
    
    # Save best model
    joblib.dump(model_data['model'], 'success_model.joblib')
    print("✓ Saved: success_model.joblib")
    
    # Save scaler
    joblib.dump(model_data['scaler'], 'success_scaler.joblib')
    print("✓ Saved: success_scaler.joblib")
    
    # Save feature names
    joblib.dump(model_data['features'], 'success_features.joblib')
    print("✓ Saved: success_features.joblib")
    
    # Save model metadata
    metadata = {
        'model_name': model_data['model_name'],
        'accuracy': model_data['accuracy'],
        'features': model_data['features'],
        'feature_count': len(model_data['features']),
    }
    joblib.dump(metadata, 'success_metadata.joblib')
    print("✓ Saved: success_metadata.joblib")
    
    print("\nAll artifacts saved successfully!")

def main():
    print("=" * 80)
    print("STARTUP SUCCESS PREDICTION MODEL TRAINING")
    print("=" * 80)
    
    # Load or generate dataset
    df = load_or_generate_dataset()
    print(f"\nDataset shape: {df.shape}")
    print(f"Success rate: {df['success'].mean():.2%}")
    
    # Prepare features
    X, y = prepare_features(df)
    print(f"\nNumber of features: {X.shape[1]}")
    
    # Train models
    model_data = train_models(X, y)
    
    # Save artifacts
    save_model_artifacts(model_data)
    
    print("\n" + "=" * 80)
    print("TRAINING COMPLETE!")
    print("=" * 80)

if __name__ == "__main__":
    main()

