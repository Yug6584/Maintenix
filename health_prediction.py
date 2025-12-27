"""
GearGuard Health Prediction Module
===================================
Predicts equipment health score (0-100) using historical maintenance and usage data.

This model uses regression to predict the continuous health score based on:
- Equipment age and warranty status
- Maintenance history (frequency, duration, overdue patterns)
- Usage patterns (daily hours, load levels)
- Historical breakdown patterns
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Tuple, Dict, Any
import pickle
import os

from sklearn.ensemble import GradientBoostingRegressor
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

np.random.seed(42)

# =============================================================================
# EQUIPMENT MASTER DATA
# =============================================================================

EQUIPMENT_MASTER = {
    "EQ-OFF-001": {"name": "Office Printer", "code": "PR-01", "location": "Admin Office", "department": "Office", "category": "printer"},
    "EQ-OFF-002": {"name": "Office Printer", "code": "PR-02", "location": "HR Office", "department": "Office", "category": "printer"},
    "EQ-OFF-003": {"name": "Desktop Computer", "code": "PC-01", "location": "Accounts", "department": "Office", "category": "computer"},
    "EQ-OFF-004": {"name": "Desktop Computer", "code": "PC-02", "location": "Reception", "department": "Office", "category": "computer"},
    "EQ-OFF-005": {"name": "Laptop", "code": "LAP-01", "location": "IT Manager", "department": "Office", "category": "computer"},
    "EQ-OFF-006": {"name": "Network Router", "code": "RT-01", "location": "Server Room", "department": "Office", "category": "network"},
    "EQ-OFF-007": {"name": "Air Conditioner", "code": "AC-01", "location": "Conference Room", "department": "Office", "category": "hvac"},
    "EQ-PROD-001": {"name": "CNC Machine", "code": "CNC-01", "location": "Production Floor A", "department": "Production", "category": "machinery"},
    "EQ-PROD-002": {"name": "CNC Machine", "code": "CNC-02", "location": "Production Floor B", "department": "Production", "category": "machinery"},
    "EQ-PROD-003": {"name": "Conveyor Belt", "code": "CON-01", "location": "Assembly Line", "department": "Production", "category": "machinery"},
    "EQ-PROD-004": {"name": "Hydraulic Press", "code": "HP-01", "location": "Press Section", "department": "Production", "category": "machinery"},
    "EQ-PROD-005": {"name": "Air Compressor", "code": "ACMP-01", "location": "Utility Room", "department": "Production", "category": "utility"},
    "EQ-PROD-006": {"name": "Electric Motor", "code": "EM-01", "location": "Packaging Unit", "department": "Production", "category": "machinery"},
    "EQ-PROD-007": {"name": "Electrical Control Panel", "code": "ECP-01", "location": "Control Room", "department": "Production", "category": "electrical"},
}

CATEGORY_DEGRADATION = {
    "printer": 8, "computer": 6, "network": 4, "hvac": 10,
    "machinery": 12, "utility": 9, "electrical": 7,
}


# =============================================================================
# DATA GENERATION FOR HEALTH PREDICTION
# =============================================================================

def generate_health_training_data(n_samples: int = 500) -> pd.DataFrame:
    """
    Generate training data for health score prediction.
    Health score is calculated based on realistic degradation factors.
    """
    today = datetime.now().date()
    data = []
    
    categories = list(CATEGORY_DEGRADATION.keys())
    
    for i in range(n_samples):
        category = np.random.choice(categories)
        degradation_rate = CATEGORY_DEGRADATION[category]
        
        # Equipment age (0-10 years in days)
        age_days = np.random.randint(30, 3650)
        age_years = age_days / 365.0
        
        # Warranty status
        warranty_years = np.random.choice([1, 2, 3], p=[0.3, 0.5, 0.2])
        warranty_expired = 1 if age_years > warranty_years else 0
        
        # Maintenance history
        breakdowns_30d = np.random.poisson(0.5 + age_years * 0.3)
        breakdowns_90d = breakdowns_30d + np.random.poisson(1.0 + age_years * 0.5)
        overdue_count = np.random.poisson(0.2 + age_years * 0.2)
        total_maintenance_hours = np.random.uniform(0, 50) * (1 + age_years * 0.3)
        
        # Usage patterns
        avg_daily_usage = np.random.uniform(1, 16)
        high_load_ratio = np.random.uniform(0, 0.8)
        
        # Calculate realistic health score
        base_health = 100
        
        # Age degradation
        age_penalty = age_years * degradation_rate
        
        # Breakdown penalty
        breakdown_penalty = breakdowns_90d * 3 + breakdowns_30d * 5
        
        # Overdue maintenance penalty
        overdue_penalty = overdue_count * 4
        
        # High usage penalty
        usage_penalty = (avg_daily_usage / 8) * 5 + high_load_ratio * 10
        
        # Warranty bonus (maintained equipment)
        warranty_bonus = 5 if not warranty_expired else 0
        
        # Random variation
        noise = np.random.normal(0, 5)
        
        health_score = base_health - age_penalty - breakdown_penalty - overdue_penalty - usage_penalty + warranty_bonus + noise
        health_score = max(0, min(100, int(health_score)))
        
        data.append({
            'equipment_id': i + 1,
            'category': category,
            'equipment_age_days': age_days,
            'warranty_expired': warranty_expired,
            'breakdowns_30d': min(breakdowns_30d, 10),
            'breakdowns_90d': min(breakdowns_90d, 20),
            'overdue_count': min(overdue_count, 10),
            'total_maintenance_hours': round(total_maintenance_hours, 1),
            'avg_daily_usage': round(avg_daily_usage, 1),
            'high_load_ratio': round(high_load_ratio, 2),
            'health_score': health_score
        })
    
    return pd.DataFrame(data)


# =============================================================================
# FEATURE ENGINEERING
# =============================================================================

def prepare_features(df: pd.DataFrame) -> Tuple[pd.DataFrame, pd.Series]:
    """Prepare features and target for model training."""
    feature_cols = [
        'equipment_age_days', 'warranty_expired', 'breakdowns_30d',
        'breakdowns_90d', 'overdue_count', 'total_maintenance_hours',
        'avg_daily_usage', 'high_load_ratio'
    ]
    X = df[feature_cols].copy()
    y = df['health_score']
    return X, y


# =============================================================================
# MODEL TRAINING
# =============================================================================

def train_health_model(X: pd.DataFrame, y: pd.Series, test_size: float = 0.2):
    """Train GradientBoostingRegressor for health prediction."""
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=test_size, random_state=42)
    
    model = GradientBoostingRegressor(
        n_estimators=150, max_depth=5, learning_rate=0.1,
        min_samples_split=5, min_samples_leaf=3, random_state=42
    )
    model.fit(X_train, y_train)
    
    # Evaluate
    y_pred = model.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    rmse = np.sqrt(mean_squared_error(y_test, y_pred))
    r2 = r2_score(y_test, y_pred)
    
    # Cross-validation
    cv_scores = cross_val_score(model, X, y, cv=5, scoring='r2')
    
    print("=" * 50)
    print("HEALTH PREDICTION MODEL TRAINING RESULTS")
    print("=" * 50)
    print(f"MAE:  {mae:.2f} (avg error in health points)")
    print(f"RMSE: {rmse:.2f}")
    print(f"R²:   {r2:.4f} ({r2*100:.1f}% variance explained)")
    print(f"CV R² (5-fold): {cv_scores.mean():.4f} ± {cv_scores.std():.4f}")
    print("=" * 50)
    
    return model, {'mae': mae, 'rmse': rmse, 'r2': r2, 'cv_r2_mean': cv_scores.mean()}


def save_health_model(model, output_dir: str = "."):
    """Save health model to pickle file."""
    path = os.path.join(output_dir, 'health_model.pkl')
    with open(path, 'wb') as f:
        pickle.dump(model, f)
    print(f"Saved: {path}")


def load_health_model(model_dir: str = "."):
    """Load health model from pickle file."""
    path = os.path.join(model_dir, 'health_model.pkl')
    if not os.path.exists(path):
        raise FileNotFoundError(f"Health model not found: {path}")
    with open(path, 'rb') as f:
        return pickle.load(f)


# =============================================================================
# PREDICTION INTERFACE
# =============================================================================

def predict_health(
    equipment_age_days: int,
    warranty_expired: int,
    breakdowns_30d: int,
    breakdowns_90d: int,
    overdue_count: int,
    total_maintenance_hours: float,
    avg_daily_usage: float,
    high_load_ratio: float,
    equipment_id: str = None,
    model_dir: str = "."
) -> dict:
    """
    Predict equipment health score.
    
    Returns dict with predicted health, confidence, and equipment info.
    """
    # Validate inputs
    if equipment_age_days < 0:
        raise ValueError("equipment_age_days must be non-negative")
    if warranty_expired not in [0, 1]:
        raise ValueError("warranty_expired must be 0 or 1")
    if any(v < 0 for v in [breakdowns_30d, breakdowns_90d, overdue_count, total_maintenance_hours, avg_daily_usage]):
        raise ValueError("All numeric inputs must be non-negative")
    if not 0 <= high_load_ratio <= 1:
        raise ValueError("high_load_ratio must be between 0 and 1")
    
    model = load_health_model(model_dir)
    
    features = pd.DataFrame([[
        equipment_age_days, warranty_expired, breakdowns_30d, breakdowns_90d,
        overdue_count, total_maintenance_hours, avg_daily_usage, high_load_ratio
    ]], columns=[
        'equipment_age_days', 'warranty_expired', 'breakdowns_30d', 'breakdowns_90d',
        'overdue_count', 'total_maintenance_hours', 'avg_daily_usage', 'high_load_ratio'
    ])
    
    predicted_health = model.predict(features)[0]
    # Minimum health = 5 (0 only for scrapped equipment), Maximum = 100
    predicted_health = max(5, min(100, int(round(predicted_health))))
    
    # Confidence based on feature values (higher confidence for typical values)
    age_factor = 1.0 if equipment_age_days < 2500 else 0.9
    breakdown_factor = 1.0 if breakdowns_90d < 10 else 0.85
    confidence = round(min(age_factor, breakdown_factor) * 0.95, 2)
    
    # Health status
    if predicted_health >= 80:
        status = "Excellent"
    elif predicted_health >= 60:
        status = "Good"
    elif predicted_health >= 40:
        status = "Fair"
    elif predicted_health >= 20:
        status = "Poor"
    else:
        status = "Critical"
    
    result = {
        "equipment_id": equipment_id,
        "predicted_health": predicted_health,
        "health_status": status,
        "confidence": confidence
    }
    
    if equipment_id and equipment_id.upper() in EQUIPMENT_MASTER:
        info = EQUIPMENT_MASTER[equipment_id.upper()]
        result["equipment_name"] = info["name"]
        result["location"] = info["location"]
        result["department"] = info["department"]
    
    return result


def get_equipment_info(equipment_id: str) -> dict:
    """Get equipment info by ID."""
    return EQUIPMENT_MASTER.get(equipment_id.upper(), None)


def list_equipment():
    """Print all available equipment."""
    print("\n" + "=" * 90)
    print("EQUIPMENT MASTER LIST")
    print("=" * 90)
    print(f"{'Equipment ID':<15} {'Name':<25} {'Code':<10} {'Location':<20} {'Dept':<12} {'Category'}")
    print("-" * 90)
    for eq_id, info in EQUIPMENT_MASTER.items():
        print(f"{eq_id:<15} {info['name']:<25} {info['code']:<10} {info['location']:<20} {info['department']:<12} {info['category']}")
    print("=" * 90 + "\n")


# =============================================================================
# INTERACTIVE MODE
# =============================================================================

def interactive_predict():
    """Interactive terminal interface for health predictions."""
    print("\n" + "=" * 60)
    print("GearGuard Health Prediction - Interactive Mode")
    print("=" * 60)
    print("Enter equipment details to predict health score.")
    print("Type 'list' to see equipment, 'quit' to exit.\n")
    
    while True:
        try:
            print("-" * 50)
            eq_input = input("Equipment ID or Name (or 'list'/'quit'): ").strip()
            
            if eq_input.lower() in ['quit', 'exit', 'q']:
                print("\nGoodbye!")
                break
            
            if eq_input.lower() == 'list':
                list_equipment()
                continue
            
            equipment_id = None
            if eq_input.upper() in EQUIPMENT_MASTER:
                equipment_id = eq_input.upper()
                print(f"  Found: {EQUIPMENT_MASTER[equipment_id]['name']} ({equipment_id})")
            else:
                for eq_id, info in EQUIPMENT_MASTER.items():
                    if eq_input.lower() in info["name"].lower():
                        equipment_id = eq_id
                        print(f"  Found: {info['name']} ({eq_id})")
                        break
            
            age = int(input("Equipment age (days): "))
            warranty = int(input("Warranty expired (0=No, 1=Yes): "))
            bd30 = int(input("Breakdowns last 30 days: "))
            bd90 = int(input("Breakdowns last 90 days: "))
            overdue = int(input("Overdue maintenance count: "))
            maint_hrs = float(input("Total maintenance hours: "))
            usage = float(input("Avg daily usage (hours): "))
            load = float(input("High load ratio (0-1): "))
            
            result = predict_health(
                equipment_age_days=age, warranty_expired=warranty,
                breakdowns_30d=bd30, breakdowns_90d=bd90,
                overdue_count=overdue, total_maintenance_hours=maint_hrs,
                avg_daily_usage=usage, high_load_ratio=load,
                equipment_id=equipment_id
            )
            
            print("\n" + "=" * 50)
            print("HEALTH PREDICTION RESULT")
            print("=" * 50)
            if result.get("equipment_name"):
                print(f"  Equipment: {result['equipment_name']} ({result['equipment_id']})")
                print(f"  Location:  {result['location']}")
                print(f"  Department: {result['department']}")
            print("-" * 50)
            print(f"  Predicted Health: {result['predicted_health']}/100")
            print(f"  Status: {result['health_status']}")
            print(f"  Confidence: {result['confidence']*100:.0f}%")
            print("=" * 50 + "\n")
            
        except ValueError as e:
            print(f"  Error: {e}")
        except FileNotFoundError:
            print("  Error: Model not found. Run training first.")
        except KeyboardInterrupt:
            print("\n\nGoodbye!")
            break


# =============================================================================
# MAIN
# =============================================================================

def main():
    """Main function to train and save health prediction model."""
    print("\n" + "=" * 60)
    print("GearGuard Health Prediction Model Training")
    print("=" * 60 + "\n")
    
    print("Step 1: Generating training data...")
    df = generate_health_training_data(n_samples=500)
    print(f"  Generated {len(df)} samples")
    print(f"  Health score range: {df['health_score'].min()} - {df['health_score'].max()}")
    print(f"  Health score mean: {df['health_score'].mean():.1f}")
    
    print("\nStep 2: Preparing features...")
    X, y = prepare_features(df)
    print(f"  Features: {list(X.columns)}")
    
    print("\nStep 3: Training model...")
    model, metrics = train_health_model(X, y)
    
    print("\nStep 4: Saving model...")
    save_health_model(model)
    
    print("\nStep 5: Example prediction...")
    example = predict_health(
        equipment_age_days=1500, warranty_expired=1,
        breakdowns_30d=2, breakdowns_90d=5,
        overdue_count=1, total_maintenance_hours=25.0,
        avg_daily_usage=8.0, high_load_ratio=0.4,
        equipment_id="EQ-PROD-004"
    )
    print(f"  Input: Age=1500d, Warranty=Expired, BD30=2, BD90=5")
    print(f"  Output: Health={example['predicted_health']}, Status={example['health_status']}")
    
    print("\n" + "=" * 60)
    print("Training Complete!")
    print("=" * 60 + "\n")
    
    return model, metrics


if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == "--interactive":
        interactive_predict()
    else:
        main()
