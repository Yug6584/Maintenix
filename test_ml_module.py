"""
Property-Based Tests for GearGuard ML Module
=============================================
Tests correctness properties using hypothesis library.
"""

import pytest
from hypothesis import given, strategies as st, settings
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

from ml_module import (
    generate_equipment,
    generate_equipment_usage,
    compute_features,
    create_labels,
    map_probability_to_label,
    predict
)


# =============================================================================
# PROPERTY 7: Failure Risk Label Correctness
# For any feature row, failure_risk must be 1 if:
#   (breakdowns_last_90d >= 2) OR (health_score < 60) OR
#   (warranty_expired = 1 AND avg_daily_usage_30d > 6)
# else failure_risk must be 0.
# **Validates: Requirements 3.1, 3.2, 3.3, 3.4**
# =============================================================================

@given(
    breakdowns_90d=st.integers(min_value=0, max_value=20),
    health_score=st.integers(min_value=0, max_value=100),
    warranty_expired=st.integers(min_value=0, max_value=1),
    avg_daily_usage=st.floats(min_value=0, max_value=24, allow_nan=False)
)
@settings(max_examples=100)
def test_property_7_failure_risk_label_correctness(
    breakdowns_90d, health_score, warranty_expired, avg_daily_usage
):
    """
    Feature: failure-risk-prediction, Property 7: Failure Risk Label Correctness
    
    For any feature row, failure_risk must follow the business rules exactly.
    """
    # Create a test feature row
    features_df = pd.DataFrame([{
        'equipment_id': 1,
        'equipment_age_days': 365,
        'warranty_expired': warranty_expired,
        'health_score': health_score,
        'breakdowns_last_30d': 0,
        'breakdowns_last_90d': breakdowns_90d,
        'avg_daily_usage_30d': avg_daily_usage,
        'overdue_count': 0
    }])
    
    # Apply label creation
    labeled_df = create_labels(features_df)
    actual_risk = labeled_df['failure_risk'].iloc[0]
    
    # Calculate expected risk based on business rules
    expected_risk = 0
    if breakdowns_90d >= 2:
        expected_risk = 1
    if health_score < 60:
        expected_risk = 1
    if warranty_expired == 1 and avg_daily_usage > 6:
        expected_risk = 1
    
    assert actual_risk == expected_risk, (
        f"failure_risk mismatch: got {actual_risk}, expected {expected_risk} "
        f"(breakdowns_90d={breakdowns_90d}, health={health_score}, "
        f"warranty_expired={warranty_expired}, usage={avg_daily_usage})"
    )


# =============================================================================
# PROPERTY 8: Priority Label Correctness
# For any feature row, priority must be:
#   "High" if failure_risk = 1
#   "Medium" if (breakdowns_last_30d = 1 AND failure_risk = 0)
#   "Low" otherwise
# **Validates: Requirements 3.5, 3.6, 3.7**
# =============================================================================

@given(
    breakdowns_30d=st.integers(min_value=0, max_value=10),
    breakdowns_90d=st.integers(min_value=0, max_value=20),
    health_score=st.integers(min_value=0, max_value=100),
    warranty_expired=st.integers(min_value=0, max_value=1),
    avg_daily_usage=st.floats(min_value=0, max_value=24, allow_nan=False)
)
@settings(max_examples=100)
def test_property_8_priority_label_correctness(
    breakdowns_30d, breakdowns_90d, health_score, warranty_expired, avg_daily_usage
):
    """
    Feature: failure-risk-prediction, Property 8: Priority Label Correctness
    
    For any feature row, priority must follow the business rules exactly.
    """
    # Create a test feature row
    features_df = pd.DataFrame([{
        'equipment_id': 1,
        'equipment_age_days': 365,
        'warranty_expired': warranty_expired,
        'health_score': health_score,
        'breakdowns_last_30d': breakdowns_30d,
        'breakdowns_last_90d': breakdowns_90d,
        'avg_daily_usage_30d': avg_daily_usage,
        'overdue_count': 0
    }])
    
    # Apply label creation
    labeled_df = create_labels(features_df)
    actual_priority = labeled_df['priority'].iloc[0]
    actual_risk = labeled_df['failure_risk'].iloc[0]
    
    # Calculate expected priority based on business rules
    # First determine failure_risk
    failure_risk = 0
    if breakdowns_90d >= 2:
        failure_risk = 1
    if health_score < 60:
        failure_risk = 1
    if warranty_expired == 1 and avg_daily_usage > 6:
        failure_risk = 1
    
    # Then determine priority
    if failure_risk == 1:
        expected_priority = "High"
    elif breakdowns_30d == 1 and failure_risk == 0:
        expected_priority = "Medium"
    else:
        expected_priority = "Low"
    
    assert actual_priority == expected_priority, (
        f"priority mismatch: got {actual_priority}, expected {expected_priority} "
        f"(failure_risk={actual_risk}, breakdowns_30d={breakdowns_30d})"
    )


# =============================================================================
# PROPERTY 9: Prediction Output Structure
# For any valid prediction input, the output must contain keys
# "failure_risk", "priority", and "confidence"
# **Validates: Requirements 6.1, 6.2, 6.3**
# =============================================================================

@given(
    age_days=st.integers(min_value=0, max_value=3650),
    warranty_expired=st.integers(min_value=0, max_value=1),
    health_score=st.integers(min_value=0, max_value=100),
    breakdowns_30d=st.integers(min_value=0, max_value=10),
    avg_usage=st.floats(min_value=0, max_value=24, allow_nan=False)
)
@settings(max_examples=100)
def test_property_9_prediction_output_structure(
    age_days, warranty_expired, health_score, breakdowns_30d, avg_usage
):
    """
    Feature: failure-risk-prediction, Property 9: Prediction Output Structure
    
    For any valid input, output must have correct structure.
    """
    try:
        result = predict(
            equipment_age_days=age_days,
            warranty_expired=warranty_expired,
            health_score=health_score,
            breakdowns_30d=breakdowns_30d,
            avg_daily_usage_30d=avg_usage
        )
        
        # Check required keys exist
        assert "failure_risk" in result, "Missing 'failure_risk' key"
        assert "priority" in result, "Missing 'priority' key"
        assert "confidence" in result, "Missing 'confidence' key"
        
        # Check value constraints
        assert result["failure_risk"] in ["Low", "Medium", "High"], \
            f"Invalid failure_risk: {result['failure_risk']}"
        assert result["priority"] in ["Low", "Medium", "High"], \
            f"Invalid priority: {result['priority']}"
        assert 0 <= result["confidence"] <= 1, \
            f"Confidence out of range: {result['confidence']}"
            
    except FileNotFoundError:
        # Models not trained yet - skip this test case
        pytest.skip("Models not trained yet")


# =============================================================================
# PROPERTY 10: Probability Mapping Correctness
# For any probability value:
#   > 0.75 → "High"
#   0.40-0.75 → "Medium"
#   < 0.40 → "Low"
# **Validates: Requirements 6.4, 6.5, 6.6**
# =============================================================================

@given(prob=st.floats(min_value=0, max_value=1, allow_nan=False))
@settings(max_examples=100)
def test_property_10_probability_mapping_correctness(prob):
    """
    Feature: failure-risk-prediction, Property 10: Probability Mapping Correctness
    
    For any probability value, the mapped label must follow the rules.
    """
    result = map_probability_to_label(prob)
    
    if prob > 0.75:
        expected = "High"
    elif prob >= 0.40:
        expected = "Medium"
    else:
        expected = "Low"
    
    assert result == expected, (
        f"Mapping mismatch: prob={prob}, got {result}, expected {expected}"
    )


# =============================================================================
# UNIT TESTS - Data Generation
# =============================================================================

def test_generate_equipment_count():
    """Test that generate_equipment produces correct number of records."""
    df = generate_equipment(n=50)
    assert len(df) == 50, f"Expected 50 equipment, got {len(df)}"


def test_generate_equipment_health_range():
    """Test that health_score is in valid range [0, 100]."""
    df = generate_equipment(n=50)
    assert df['health_score'].min() >= 0, "health_score below 0"
    assert df['health_score'].max() <= 100, "health_score above 100"


def test_generate_equipment_unique_ids():
    """Test that equipment_id values are unique."""
    df = generate_equipment(n=50)
    assert df['equipment_id'].nunique() == 50, "equipment_id not unique"


def test_generate_usage_load_levels():
    """Test that load_level values are valid."""
    equipment_df = generate_equipment(n=10)
    usage_df = generate_equipment_usage(equipment_df, n=100)
    
    valid_levels = {'low', 'medium', 'high'}
    actual_levels = set(usage_df['load_level'].unique())
    
    assert actual_levels.issubset(valid_levels), \
        f"Invalid load levels: {actual_levels - valid_levels}"


# =============================================================================
# UNIT TESTS - Feature Engineering
# =============================================================================

def test_compute_features_age_calculation():
    """Test that equipment_age_days is calculated correctly."""
    today = datetime.now().date()
    purchase_date = today - timedelta(days=100)
    
    equipment_df = pd.DataFrame([{
        'equipment_id': 1,
        'name': 'Test',
        'purchase_date': purchase_date,
        'warranty_end': today + timedelta(days=365),
        'health_score': 80,
        'is_scrapped': False,
        'department_id': 1,
        'team_id': 1
    }])
    
    history_df = pd.DataFrame(columns=[
        'history_id', 'equipment_id', 'maintenance_date', 'duration_hours', 'was_overdue'
    ])
    
    usage_df = pd.DataFrame(columns=[
        'usage_id', 'equipment_id', 'date', 'hours_used', 'load_level'
    ])
    
    features = compute_features(equipment_df, history_df, usage_df, datetime.now())
    
    assert features['equipment_age_days'].iloc[0] == 100, \
        f"Expected age 100, got {features['equipment_age_days'].iloc[0]}"


def test_compute_features_warranty_expired():
    """Test that warranty_expired is calculated correctly."""
    today = datetime.now().date()
    
    # Equipment with expired warranty
    equipment_df = pd.DataFrame([{
        'equipment_id': 1,
        'name': 'Test',
        'purchase_date': today - timedelta(days=1000),
        'warranty_end': today - timedelta(days=100),  # Expired
        'health_score': 80,
        'is_scrapped': False,
        'department_id': 1,
        'team_id': 1
    }])
    
    history_df = pd.DataFrame(columns=[
        'history_id', 'equipment_id', 'maintenance_date', 'duration_hours', 'was_overdue'
    ])
    
    usage_df = pd.DataFrame(columns=[
        'usage_id', 'equipment_id', 'date', 'hours_used', 'load_level'
    ])
    
    features = compute_features(equipment_df, history_df, usage_df, datetime.now())
    
    assert features['warranty_expired'].iloc[0] == 1, \
        "Expected warranty_expired=1 for expired warranty"


# =============================================================================
# RUN TESTS
# =============================================================================

if __name__ == "__main__":
    pytest.main([__file__, "-v"])
