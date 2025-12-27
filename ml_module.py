"""
GearGuard ML Module - Failure Risk and Priority Prediction
===========================================================
Predicts equipment failure risk and maintenance priority using historical data.
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Tuple
import pickle
import os

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, confusion_matrix
from sklearn.preprocessing import LabelEncoder

# Set random seed for reproducibility
np.random.seed(42)

# =============================================================================
# EQUIPMENT MASTER DATA (From your system)
# =============================================================================

EQUIPMENT_MASTER = {
    # Office Department Equipment
    "EQ-OFF-001": {"name": "Office Printer", "code": "PR-01", "location": "Admin Office", "department": "Office"},
    "EQ-OFF-002": {"name": "Office Printer", "code": "PR-02", "location": "HR Office", "department": "Office"},
    "EQ-OFF-003": {"name": "Desktop Computer", "code": "PC-01", "location": "Accounts", "department": "Office"},
    "EQ-OFF-004": {"name": "Desktop Computer", "code": "PC-02", "location": "Reception", "department": "Office"},
    "EQ-OFF-005": {"name": "Laptop", "code": "LAP-01", "location": "IT Manager", "department": "Office"},
    "EQ-OFF-006": {"name": "Network Router", "code": "RT-01", "location": "Server Room", "department": "Office"},
    "EQ-OFF-007": {"name": "Air Conditioner", "code": "AC-01", "location": "Conference Room", "department": "Office"},
    
    # Production Unit Equipment
    "EQ-PROD-001": {"name": "CNC Machine", "code": "CNC-01", "location": "Production Floor A", "department": "Production"},
    "EQ-PROD-002": {"name": "CNC Machine", "code": "CNC-02", "location": "Production Floor B", "department": "Production"},
    "EQ-PROD-003": {"name": "Conveyor Belt", "code": "CON-01", "location": "Assembly Line", "department": "Production"},
    "EQ-PROD-004": {"name": "Hydraulic Press", "code": "HP-01", "location": "Press Section", "department": "Production"},
    "EQ-PROD-005": {"name": "Air Compressor", "code": "ACMP-01", "location": "Utility Room", "department": "Production"},
    "EQ-PROD-006": {"name": "Electric Motor", "code": "EM-01", "location": "Packaging Unit", "department": "Production"},
    "EQ-PROD-007": {"name": "Electrical Control Panel", "code": "ECP-01", "location": "Control Room", "department": "Production"},
}

def get_equipment_info(equipment_id: str) -> dict:
    """Get equipment info by ID."""
    return EQUIPMENT_MASTER.get(equipment_id.upper(), None)

def list_equipment():
    """Print all available equipment."""
    print("\n" + "=" * 80)
    print("EQUIPMENT MASTER LIST")
    print("=" * 80)
    print(f"{'Equipment ID':<15} {'Name':<25} {'Code':<10} {'Location':<20} {'Dept'}")
    print("-" * 80)
    for eq_id, info in EQUIPMENT_MASTER.items():
        print(f"{eq_id:<15} {info['name']:<25} {info['code']:<10} {info['location']:<20} {info['department']}")
    print("=" * 80 + "\n")


# =============================================================================
# DATA GENERATION FUNCTIONS
# =============================================================================

def generate_equipment(n: int = 50) -> pd.DataFrame:
    """
    Generate equipment records with varied age, warranty, and health scores.
    
    Patterns:
    - Older equipment tends to have lower health scores
    - Health scores range from 0-100
    - Purchase dates span last 10 years
    """
    today = datetime.now().date()
    
    equipment_data = []
    for i in range(1, n + 1):
        # Random age: 0-10 years (older equipment more common)
        age_days = np.random.randint(30, 3650)
        purchase_date = today - timedelta(days=age_days)
        
        # Warranty: typically 1-3 years from purchase
        warranty_years = int(np.random.choice([1, 2, 3], p=[0.3, 0.5, 0.2]))
        warranty_end = purchase_date + timedelta(days=warranty_years * 365)
        
        # Health score: older equipment tends to have lower scores
        age_factor = min(age_days / 3650, 1.0)  # 0-1 based on age
        base_health = np.random.randint(40, 100)
        health_score = max(0, min(100, int(base_health - age_factor * 30 + np.random.randint(-10, 10))))
        
        equipment_data.append({
            'equipment_id': i,
            'name': f'Equipment_{i:03d}',
            'purchase_date': purchase_date,
            'warranty_end': warranty_end,
            'health_score': health_score,
            'is_scrapped': False,
            'department_id': np.random.randint(1, 6),
            'team_id': np.random.randint(1, 11)
        })
    
    return pd.DataFrame(equipment_data)


def generate_maintenance_history(equipment_df: pd.DataFrame, n: int = 300) -> pd.DataFrame:
    """
    Generate maintenance history with realistic breakdown patterns.
    
    Patterns:
    - Old equipment has more breakdowns
    - Low health_score equipment has more breakdowns
    - Expired warranty equipment has more breakdowns
    """
    today = datetime.now()
    history_data = []
    
    # Calculate breakdown probability for each equipment
    for _, equip in equipment_df.iterrows():
        equip_id = equip['equipment_id']
        health = equip['health_score']
        purchase_date = equip['purchase_date']
        warranty_end = equip['warranty_end']
        
        # Age factor: older = more breakdowns
        age_days = (today.date() - purchase_date).days
        age_factor = min(age_days / 1825, 2.0)  # Max 2x for 5+ years
        
        # Health factor: lower health = more breakdowns
        health_factor = (100 - health) / 50  # 0-2 range
        
        # Warranty factor: expired = more breakdowns
        warranty_expired = 1 if warranty_end < today.date() else 0
        warranty_factor = 1.5 if warranty_expired else 1.0
        
        # Combined probability weight
        weight = (1 + age_factor + health_factor) * warranty_factor
        
        # Assign weighted number of breakdowns - ensure variety (0, 1, 2+)
        rand_val = np.random.random()
        if rand_val < 0.3:
            num_breakdowns = 0  # 30% no breakdowns
        elif rand_val < 0.6:
            num_breakdowns = 1  # 30% exactly 1 breakdown
        else:
            num_breakdowns = int(np.random.poisson(weight * 2)) + 2  # 40% 2+ breakdowns
        
        for _ in range(num_breakdowns):
            # Random date in last 180 days
            days_ago = np.random.randint(1, 181)
            maint_date = today - timedelta(days=days_ago)
            
            history_data.append({
                'history_id': len(history_data) + 1,
                'equipment_id': equip_id,
                'maintenance_date': maint_date,
                'duration_hours': round(np.random.uniform(0.5, 8.0), 1),
                'was_overdue': np.random.random() < 0.3  # 30% overdue
            })
    
    # Trim or pad to target count
    if len(history_data) > n:
        history_data = history_data[:n]
    elif len(history_data) < n:
        # Add more random records
        while len(history_data) < n:
            equip_id = np.random.choice(equipment_df['equipment_id'])
            days_ago = np.random.randint(1, 181)
            maint_date = today - timedelta(days=days_ago)
            history_data.append({
                'history_id': len(history_data) + 1,
                'equipment_id': equip_id,
                'maintenance_date': maint_date,
                'duration_hours': round(np.random.uniform(0.5, 8.0), 1),
                'was_overdue': np.random.random() < 0.3
            })
    
    # Re-index history_id
    for i, record in enumerate(history_data):
        record['history_id'] = i + 1
    
    return pd.DataFrame(history_data)


def generate_maintenance_request(equipment_df: pd.DataFrame, n: int = 200) -> pd.DataFrame:
    """
    Generate maintenance requests with varied types and priorities.
    
    Patterns:
    - Low health_score equipment gets high priority requests
    - Request types: preventive, corrective, inspection
    """
    today = datetime.now().date()
    request_data = []
    
    request_types = ['preventive', 'corrective', 'inspection']
    statuses = ['pending', 'in_progress', 'completed', 'cancelled']
    
    for i in range(1, n + 1):
        # Pick equipment weighted by inverse health (unhealthy = more requests)
        weights = (101 - equipment_df['health_score']).values
        weights = weights / weights.sum()
        equip_idx = np.random.choice(len(equipment_df), p=weights)
        equip = equipment_df.iloc[equip_idx]
        
        health = equip['health_score']
        
        # Priority based on health score - ensure Medium is generated
        if health < 50:
            priority = np.random.choice(['High', 'Medium', 'Low'], p=[0.6, 0.3, 0.1])
        elif health < 70:
            priority = np.random.choice(['High', 'Medium', 'Low'], p=[0.2, 0.6, 0.2])
        else:
            priority = np.random.choice(['High', 'Medium', 'Low'], p=[0.1, 0.4, 0.5])
        
        # Request type
        if health < 60:
            req_type = np.random.choice(request_types, p=[0.2, 0.6, 0.2])
        else:
            req_type = np.random.choice(request_types, p=[0.5, 0.2, 0.3])
        
        request_data.append({
            'request_id': i,
            'request_type': req_type,
            'priority': priority,
            'equipment_id': equip['equipment_id'],
            'scheduled_date': today + timedelta(days=np.random.randint(-30, 60)),
            'duration_hours': round(np.random.uniform(1.0, 6.0), 1),
            'status': np.random.choice(statuses, p=[0.3, 0.2, 0.4, 0.1])
        })
    
    return pd.DataFrame(request_data)


def generate_equipment_usage(equipment_df: pd.DataFrame, n: int = 500) -> pd.DataFrame:
    """
    Generate equipment usage records with low/medium/high load levels.
    
    Patterns:
    - High usage correlates with more failures (tracked separately)
    - Load levels: low, medium, high
    """
    today = datetime.now().date()
    usage_data = []
    
    load_levels = ['low', 'medium', 'high']
    
    for i in range(1, n + 1):
        equip_id = np.random.choice(equipment_df['equipment_id'])
        
        # Random date in last 90 days
        days_ago = np.random.randint(0, 91)
        usage_date = today - timedelta(days=days_ago)
        
        # Load level and hours used
        load = np.random.choice(load_levels, p=[0.3, 0.4, 0.3])
        
        if load == 'low':
            hours = round(np.random.uniform(1.0, 4.0), 1)
        elif load == 'medium':
            hours = round(np.random.uniform(4.0, 8.0), 1)
        else:  # high
            hours = round(np.random.uniform(8.0, 16.0), 1)
        
        usage_data.append({
            'usage_id': i,
            'equipment_id': equip_id,
            'date': usage_date,
            'hours_used': hours,
            'load_level': load
        })
    
    return pd.DataFrame(usage_data)


# =============================================================================
# FEATURE ENGINEERING
# =============================================================================

def compute_features(
    equipment_df: pd.DataFrame,
    history_df: pd.DataFrame,
    usage_df: pd.DataFrame,
    reference_date: datetime = None
) -> pd.DataFrame:
    """
    Compute ML features for each equipment:
    - equipment_age_days: days since purchase
    - warranty_expired: 0/1 binary
    - breakdowns_last_30d: count from history
    - breakdowns_last_90d: count from history
    - avg_daily_usage_30d: average hours from usage
    - overdue_count: count of overdue maintenance
    - health_score: from equipment table
    """
    if reference_date is None:
        reference_date = datetime.now()
    
    ref_date = reference_date.date() if hasattr(reference_date, 'date') else reference_date
    
    features = []
    
    for _, equip in equipment_df.iterrows():
        equip_id = equip['equipment_id']
        
        # Equipment age in days
        purchase_date = equip['purchase_date']
        if isinstance(purchase_date, str):
            purchase_date = datetime.strptime(purchase_date, '%Y-%m-%d').date()
        equipment_age_days = (ref_date - purchase_date).days
        
        # Warranty expired (0/1)
        warranty_end = equip['warranty_end']
        if isinstance(warranty_end, str):
            warranty_end = datetime.strptime(warranty_end, '%Y-%m-%d').date()
        warranty_expired = 1 if warranty_end < ref_date else 0
        
        # Filter history for this equipment
        equip_history = history_df[history_df['equipment_id'] == equip_id].copy()
        
        # Convert maintenance_date to date for comparison
        if len(equip_history) > 0:
            equip_history['maint_date'] = pd.to_datetime(equip_history['maintenance_date']).dt.date
            
            # Breakdowns in last 30 days
            date_30d_ago = ref_date - timedelta(days=30)
            breakdowns_last_30d = len(equip_history[equip_history['maint_date'] >= date_30d_ago])
            
            # Breakdowns in last 90 days
            date_90d_ago = ref_date - timedelta(days=90)
            breakdowns_last_90d = len(equip_history[equip_history['maint_date'] >= date_90d_ago])
            
            # Overdue count
            overdue_count = equip_history['was_overdue'].sum()
        else:
            breakdowns_last_30d = 0
            breakdowns_last_90d = 0
            overdue_count = 0
        
        # Filter usage for this equipment in last 30 days
        equip_usage = usage_df[usage_df['equipment_id'] == equip_id].copy()
        
        if len(equip_usage) > 0:
            equip_usage['usage_date'] = pd.to_datetime(equip_usage['date']).dt.date
            date_30d_ago = ref_date - timedelta(days=30)
            recent_usage = equip_usage[equip_usage['usage_date'] >= date_30d_ago]
            
            if len(recent_usage) > 0:
                avg_daily_usage_30d = recent_usage['hours_used'].mean()
            else:
                avg_daily_usage_30d = 0.0
        else:
            avg_daily_usage_30d = 0.0
        
        features.append({
            'equipment_id': equip_id,
            'equipment_age_days': equipment_age_days,
            'warranty_expired': warranty_expired,
            'health_score': equip['health_score'],
            'breakdowns_last_30d': int(breakdowns_last_30d),
            'breakdowns_last_90d': int(breakdowns_last_90d),
            'avg_daily_usage_30d': round(avg_daily_usage_30d, 2),
            'overdue_count': int(overdue_count)
        })
    
    return pd.DataFrame(features)


# =============================================================================
# LABEL CREATION
# =============================================================================

def create_labels(features_df: pd.DataFrame) -> pd.DataFrame:
    """
    Create failure_risk and priority labels based on business rules.
    
    failure_risk = 1 if:
        - breakdowns_last_90d >= 2 OR
        - health_score < 60 OR
        - (warranty_expired = 1 AND avg_daily_usage_30d > 6)
    
    priority:
        - "High" if failure_risk = 1
        - "Medium" if breakdowns_last_30d = 1 AND failure_risk = 0
        - "Low" otherwise
    """
    df = features_df.copy()
    
    # Create failure_risk label
    df['failure_risk'] = 0
    
    # Rule 1: breakdowns_last_90d >= 2
    df.loc[df['breakdowns_last_90d'] >= 2, 'failure_risk'] = 1
    
    # Rule 2: health_score < 60
    df.loc[df['health_score'] < 60, 'failure_risk'] = 1
    
    # Rule 3: warranty_expired AND avg_daily_usage_30d > 6
    df.loc[(df['warranty_expired'] == 1) & (df['avg_daily_usage_30d'] > 6), 'failure_risk'] = 1
    
    # Create priority label
    df['priority'] = 'Low'
    
    # High priority if failure_risk = 1
    df.loc[df['failure_risk'] == 1, 'priority'] = 'High'
    
    # Medium priority if breakdowns_last_30d = 1 AND failure_risk = 0
    df.loc[(df['breakdowns_last_30d'] == 1) & (df['failure_risk'] == 0), 'priority'] = 'Medium'
    
    return df


# =============================================================================
# MODEL TRAINING
# =============================================================================

def train_models(
    features_df: pd.DataFrame,
    test_size: float = 0.2
) -> Tuple[RandomForestClassifier, RandomForestClassifier, LabelEncoder]:
    """
    Train failure_risk and priority models using RandomForestClassifier.
    
    Returns:
        (failure_model, priority_model, priority_encoder)
    """
    # Feature columns
    feature_cols = [
        'equipment_age_days', 'warranty_expired', 'health_score',
        'breakdowns_last_30d', 'breakdowns_last_90d', 'avg_daily_usage_30d', 'overdue_count'
    ]
    
    X = features_df[feature_cols]
    y_failure = features_df['failure_risk']
    y_priority = features_df['priority']
    
    # Encode priority labels
    priority_encoder = LabelEncoder()
    y_priority_encoded = priority_encoder.fit_transform(y_priority)
    
    # Split data 80/20
    X_train, X_test, y_fail_train, y_fail_test = train_test_split(
        X, y_failure, test_size=test_size, random_state=42
    )
    _, _, y_pri_train, y_pri_test = train_test_split(
        X, y_priority_encoded, test_size=test_size, random_state=42
    )
    
    # Train failure_risk model
    print("=" * 50)
    print("Training Failure Risk Model...")
    failure_model = RandomForestClassifier(n_estimators=100, random_state=42)
    failure_model.fit(X_train, y_fail_train)
    
    y_fail_pred = failure_model.predict(X_test)
    fail_accuracy = accuracy_score(y_fail_test, y_fail_pred)
    fail_cm = confusion_matrix(y_fail_test, y_fail_pred)
    
    print(f"Failure Risk Accuracy: {fail_accuracy:.4f}")
    print("Confusion Matrix:")
    print(fail_cm)
    
    # Train priority model
    print("\n" + "=" * 50)
    print("Training Priority Model...")
    priority_model = RandomForestClassifier(n_estimators=100, random_state=42)
    priority_model.fit(X_train, y_pri_train)
    
    y_pri_pred = priority_model.predict(X_test)
    pri_accuracy = accuracy_score(y_pri_test, y_pri_pred)
    pri_cm = confusion_matrix(y_pri_test, y_pri_pred)
    
    print(f"Priority Accuracy: {pri_accuracy:.4f}")
    print("Confusion Matrix:")
    print(pri_cm)
    print(f"Priority Classes: {list(priority_encoder.classes_)}")
    print("=" * 50)
    
    return failure_model, priority_model, priority_encoder


def save_models(
    failure_model: RandomForestClassifier,
    priority_model: RandomForestClassifier,
    priority_encoder: LabelEncoder,
    output_dir: str = "."
) -> None:
    """Save models as .pkl files."""
    failure_path = os.path.join(output_dir, 'failure_model.pkl')
    priority_path = os.path.join(output_dir, 'priority_model.pkl')
    encoder_path = os.path.join(output_dir, 'priority_encoder.pkl')
    
    with open(failure_path, 'wb') as f:
        pickle.dump(failure_model, f)
    print(f"Saved: {failure_path}")
    
    with open(priority_path, 'wb') as f:
        pickle.dump(priority_model, f)
    print(f"Saved: {priority_path}")
    
    with open(encoder_path, 'wb') as f:
        pickle.dump(priority_encoder, f)
    print(f"Saved: {encoder_path}")


def load_models(model_dir: str = ".") -> Tuple[RandomForestClassifier, RandomForestClassifier, LabelEncoder]:
    """Load models from .pkl files."""
    failure_path = os.path.join(model_dir, 'failure_model.pkl')
    priority_path = os.path.join(model_dir, 'priority_model.pkl')
    encoder_path = os.path.join(model_dir, 'priority_encoder.pkl')
    
    if not os.path.exists(failure_path):
        raise FileNotFoundError(f"Failure model not found: {failure_path}")
    if not os.path.exists(priority_path):
        raise FileNotFoundError(f"Priority model not found: {priority_path}")
    
    with open(failure_path, 'rb') as f:
        failure_model = pickle.load(f)
    
    with open(priority_path, 'rb') as f:
        priority_model = pickle.load(f)
    
    # Load encoder if exists, otherwise create default
    if os.path.exists(encoder_path):
        with open(encoder_path, 'rb') as f:
            priority_encoder = pickle.load(f)
    else:
        priority_encoder = LabelEncoder()
        priority_encoder.fit(['High', 'Low', 'Medium'])
    
    return failure_model, priority_model, priority_encoder


# =============================================================================
# PREDICTION INTERFACE
# =============================================================================

def map_probability_to_label(prob: float) -> str:
    """
    Map probability to risk/priority label.
    
    > 0.75 → "High"
    0.40-0.75 → "Medium"
    < 0.40 → "Low"
    """
    if prob > 0.75:
        return "High"
    elif prob >= 0.40:
        return "Medium"
    else:
        return "Low"


def predict(
    equipment_age_days: int,
    warranty_expired: int,
    health_score: int,
    breakdowns_30d: int,
    avg_daily_usage_30d: float,
    equipment_id: str = None,
    equipment_name: str = None,
    model_dir: str = "."
) -> dict:
    """
    Predict failure risk and priority for equipment.
    
    Args:
        equipment_age_days: Days since equipment purchase
        warranty_expired: 0 or 1
        health_score: 0-100
        breakdowns_30d: Number of breakdowns in last 30 days
        avg_daily_usage_30d: Average daily usage hours in last 30 days
        equipment_id: Optional equipment ID from master data
        equipment_name: Optional equipment name
        model_dir: Directory containing model files
    
    Returns:
        {
            "equipment_id": str or None,
            "equipment_name": str or None,
            "failure_risk": "Low" | "Medium" | "High",
            "priority": "Low" | "Medium" | "High",
            "confidence": float (0-1)
        }
    """
    # Validate inputs
    if equipment_age_days < 0:
        raise ValueError("equipment_age_days must be non-negative")
    if warranty_expired not in [0, 1]:
        raise ValueError("warranty_expired must be 0 or 1")
    if not 0 <= health_score <= 100:
        raise ValueError("health_score must be between 0 and 100")
    if breakdowns_30d < 0:
        raise ValueError("breakdowns_30d must be non-negative")
    if avg_daily_usage_30d < 0:
        raise ValueError("avg_daily_usage_30d must be non-negative")
    
    # Load models
    failure_model, priority_model, priority_encoder = load_models(model_dir)
    
    # Prepare input features (need all 7 features)
    # Estimate breakdowns_90d and overdue_count from available data
    breakdowns_90d = breakdowns_30d * 3  # Rough estimate
    overdue_count = max(0, breakdowns_30d - 1)  # Rough estimate
    
    feature_cols = [
        'equipment_age_days', 'warranty_expired', 'health_score',
        'breakdowns_last_30d', 'breakdowns_last_90d', 'avg_daily_usage_30d', 'overdue_count'
    ]
    
    features = pd.DataFrame([[
        equipment_age_days,
        warranty_expired,
        health_score,
        breakdowns_30d,
        breakdowns_90d,
        avg_daily_usage_30d,
        overdue_count
    ]], columns=feature_cols)
    
    # Get failure risk prediction and probability
    fail_prob = failure_model.predict_proba(features)[0]
    fail_risk_idx = failure_model.predict(features)[0]
    fail_confidence = fail_prob[fail_risk_idx]
    
    # Map failure probability to label
    # Use probability of class 1 (high risk)
    fail_prob_high = fail_prob[1] if len(fail_prob) > 1 else fail_prob[0]
    failure_risk_label = map_probability_to_label(fail_prob_high)
    
    # Get priority prediction and probability
    pri_prob = priority_model.predict_proba(features)[0]
    pri_idx = priority_model.predict(features)[0]
    pri_confidence = pri_prob[pri_idx]
    
    # Get the predicted priority class
    priority_label = priority_encoder.inverse_transform([pri_idx])[0]
    
    # Use max probability as confidence
    confidence = max(fail_confidence, pri_confidence)
    
    # Build result with equipment info
    result = {
        "equipment_id": equipment_id,
        "equipment_name": equipment_name,
        "failure_risk": failure_risk_label,
        "priority": priority_label,
        "confidence": round(float(confidence), 4)
    }
    
    # Add location if equipment_id is in master data
    if equipment_id and equipment_id.upper() in EQUIPMENT_MASTER:
        info = EQUIPMENT_MASTER[equipment_id.upper()]
        result["location"] = info["location"]
        result["department"] = info["department"]
        if not equipment_name:
            result["equipment_name"] = info["name"]
    
    return result


# =============================================================================
# MAIN EXECUTION
# =============================================================================

def main():
    """Main function to run the complete ML pipeline."""
    print("\n" + "=" * 60)
    print("GearGuard ML Module - Failure Risk & Priority Prediction")
    print("=" * 60 + "\n")
    
    # Step 1: Generate sample data
    print("Step 1: Generating sample data...")
    equipment_df = generate_equipment(n=50)
    print(f"  - Equipment records: {len(equipment_df)}")
    
    history_df = generate_maintenance_history(equipment_df, n=300)
    print(f"  - Maintenance history records: {len(history_df)}")
    
    request_df = generate_maintenance_request(equipment_df, n=200)
    print(f"  - Maintenance request records: {len(request_df)}")
    
    usage_df = generate_equipment_usage(equipment_df, n=500)
    print(f"  - Equipment usage records: {len(usage_df)}")
    
    # Step 2: Compute features
    print("\nStep 2: Computing features...")
    features_df = compute_features(equipment_df, history_df, usage_df)
    print(f"  - Feature records: {len(features_df)}")
    
    # Step 3: Create labels
    print("\nStep 3: Creating labels...")
    labeled_df = create_labels(features_df)
    print(f"  - Failure risk distribution:")
    print(f"    {labeled_df['failure_risk'].value_counts().to_dict()}")
    print(f"  - Priority distribution:")
    print(f"    {labeled_df['priority'].value_counts().to_dict()}")
    
    # Step 4: Train models
    print("\nStep 4: Training models...")
    failure_model, priority_model, priority_encoder = train_models(labeled_df)
    
    # Step 5: Save models
    print("\nStep 5: Saving models...")
    save_models(failure_model, priority_model, priority_encoder)
    
    # Step 6: Example prediction
    print("\nStep 6: Example prediction...")
    example_input = {
        "equipment_id": "EQ-PROD-004",
        "equipment_name": "Hydraulic Press",
        "equipment_age_days": 1500,
        "warranty_expired": 1,
        "health_score": 55,
        "breakdowns_30d": 2,
        "avg_daily_usage_30d": 7.5
    }
    print(f"  Input: {example_input}")
    
    result = predict(**example_input)
    print(f"  Output: {result}")
    
    print("\n" + "=" * 60)
    print("ML Pipeline Complete!")
    print("=" * 60 + "\n")
    
    return labeled_df


# =============================================================================
# INTERACTIVE TERMINAL INTERFACE
# =============================================================================

def interactive_predict():
    """
    Interactive terminal interface for testing predictions.
    Takes user input and displays prediction results with equipment info.
    """
    print("\n" + "=" * 60)
    print("GearGuard ML - Interactive Prediction Interface")
    print("=" * 60)
    print("Enter equipment details to get failure risk and priority prediction.")
    print("Type 'list' to see all equipment, 'quit' to exit.\n")
    
    while True:
        try:
            print("-" * 50)
            
            # Get equipment ID or name
            eq_input = input("Enter Equipment ID or Name (or 'list'/'quit'): ").strip()
            
            if eq_input.lower() in ['quit', 'exit', 'q']:
                print("\nExiting interactive mode. Goodbye!")
                break
            
            if eq_input.lower() == 'list':
                list_equipment()
                continue
            
            # Check if it's a valid equipment ID
            equipment_id = None
            equipment_name = None
            
            if eq_input.upper() in EQUIPMENT_MASTER:
                equipment_id = eq_input.upper()
                equipment_name = EQUIPMENT_MASTER[equipment_id]["name"]
                print(f"  Found: {equipment_name} ({equipment_id})")
            else:
                # Search by name
                found = False
                for eq_id, info in EQUIPMENT_MASTER.items():
                    if eq_input.lower() in info["name"].lower():
                        equipment_id = eq_id
                        equipment_name = info["name"]
                        print(f"  Found: {equipment_name} ({equipment_id})")
                        found = True
                        break
                
                if not found:
                    # Use as custom name
                    equipment_name = eq_input
                    print(f"  Using custom equipment: {equipment_name}")
            
            # Get other inputs
            age_input = input("Enter equipment_age_days: ").strip()
            equipment_age_days = int(age_input)
            
            warranty_input = input("Enter warranty_expired (0=No, 1=Yes): ").strip()
            warranty_expired = int(warranty_input)
            
            health_input = input("Enter health_score (0-100): ").strip()
            health_score = int(health_input)
            
            breakdowns_input = input("Enter breakdowns_30d (count): ").strip()
            breakdowns_30d = int(breakdowns_input)
            
            usage_input = input("Enter avg_daily_usage_30d (hours): ").strip()
            avg_daily_usage_30d = float(usage_input)
            
            # Make prediction
            print("\nProcessing...")
            result = predict(
                equipment_age_days=equipment_age_days,
                warranty_expired=warranty_expired,
                health_score=health_score,
                breakdowns_30d=breakdowns_30d,
                avg_daily_usage_30d=avg_daily_usage_30d,
                equipment_id=equipment_id,
                equipment_name=equipment_name
            )
            
            # Display results
            print("\n" + "=" * 50)
            print("PREDICTION RESULTS")
            print("=" * 50)
            print(f"  Equipment ID   : {result.get('equipment_id', 'N/A')}")
            print(f"  Equipment Name : {result.get('equipment_name', 'N/A')}")
            if 'location' in result:
                print(f"  Location       : {result['location']}")
            if 'department' in result:
                print(f"  Department     : {result['department']}")
            print("-" * 50)
            print(f"  Failure Risk   : {result['failure_risk']}")
            print(f"  Priority       : {result['priority']}")
            print(f"  Confidence     : {result['confidence']:.2%}")
            print("=" * 50)
            
            # Show JSON output for storage
            print("\nJSON Output (for storage):")
            import json
            print(json.dumps(result, indent=2))
            print()
            
        except ValueError as e:
            print(f"\n[ERROR] Invalid input: {e}")
            print("Please enter valid numeric values.\n")
        except FileNotFoundError as e:
            print(f"\n[ERROR] Model not found: {e}")
            print("Please run 'python ml_module.py' first to train models.\n")
            break
        except KeyboardInterrupt:
            print("\n\nExiting interactive mode. Goodbye!")
            break


if __name__ == "__main__":
    import sys
    
    if len(sys.argv) > 1 and sys.argv[1] == "--interactive":
        # Run interactive mode
        interactive_predict()
    else:
        # Run full pipeline
        main()
