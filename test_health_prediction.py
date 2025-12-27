"""
Tests for GearGuard Health Prediction Module
"""

import pytest
from hypothesis import given, strategies as st, settings
import numpy as np

from health_prediction import (
    predict_health, generate_health_training_data, prepare_features,
    EQUIPMENT_MASTER, CATEGORY_DEGRADATION, get_equipment_info, load_health_model
)


# =============================================================================
# PROPERTY-BASED TESTS
# =============================================================================

@given(
    age=st.integers(min_value=0, max_value=3650),
    warranty=st.integers(min_value=0, max_value=1),
    bd30=st.integers(min_value=0, max_value=10),
    bd90=st.integers(min_value=0, max_value=20),
    overdue=st.integers(min_value=0, max_value=10),
    maint_hrs=st.floats(min_value=0, max_value=100),
    usage=st.floats(min_value=0, max_value=24),
    load=st.floats(min_value=0, max_value=1)
)
@settings(max_examples=50)
def test_health_prediction_returns_valid_range(age, warranty, bd30, bd90, overdue, maint_hrs, usage, load):
    """Health prediction should always return 0-100."""
    result = predict_health(
        equipment_age_days=age, warranty_expired=warranty,
        breakdowns_30d=bd30, breakdowns_90d=bd90,
        overdue_count=overdue, total_maintenance_hours=maint_hrs,
        avg_daily_usage=usage, high_load_ratio=load
    )
    assert 0 <= result['predicted_health'] <= 100


@given(
    age=st.integers(min_value=0, max_value=3650),
    warranty=st.integers(min_value=0, max_value=1),
    bd30=st.integers(min_value=0, max_value=10),
    bd90=st.integers(min_value=0, max_value=20),
    overdue=st.integers(min_value=0, max_value=10),
    maint_hrs=st.floats(min_value=0, max_value=100),
    usage=st.floats(min_value=0, max_value=24),
    load=st.floats(min_value=0, max_value=1)
)
@settings(max_examples=50)
def test_health_prediction_has_required_fields(age, warranty, bd30, bd90, overdue, maint_hrs, usage, load):
    """Prediction result should have all required fields."""
    result = predict_health(
        equipment_age_days=age, warranty_expired=warranty,
        breakdowns_30d=bd30, breakdowns_90d=bd90,
        overdue_count=overdue, total_maintenance_hours=maint_hrs,
        avg_daily_usage=usage, high_load_ratio=load
    )
    assert 'predicted_health' in result
    assert 'health_status' in result
    assert 'confidence' in result


@given(
    age=st.integers(min_value=0, max_value=3650),
    warranty=st.integers(min_value=0, max_value=1),
    bd30=st.integers(min_value=0, max_value=10),
    bd90=st.integers(min_value=0, max_value=20),
    overdue=st.integers(min_value=0, max_value=10),
    maint_hrs=st.floats(min_value=0, max_value=100),
    usage=st.floats(min_value=0, max_value=24),
    load=st.floats(min_value=0, max_value=1)
)
@settings(max_examples=50)
def test_health_status_matches_score(age, warranty, bd30, bd90, overdue, maint_hrs, usage, load):
    """Health status should match the predicted score."""
    result = predict_health(
        equipment_age_days=age, warranty_expired=warranty,
        breakdowns_30d=bd30, breakdowns_90d=bd90,
        overdue_count=overdue, total_maintenance_hours=maint_hrs,
        avg_daily_usage=usage, high_load_ratio=load
    )
    health = result['predicted_health']
    status = result['health_status']
    
    if health >= 80:
        assert status == "Excellent"
    elif health >= 60:
        assert status == "Good"
    elif health >= 40:
        assert status == "Fair"
    elif health >= 20:
        assert status == "Poor"
    else:
        assert status == "Critical"


# =============================================================================
# UNIT TESTS
# =============================================================================

def test_new_equipment_high_health():
    """New equipment with no issues should have high health."""
    result = predict_health(
        equipment_age_days=30, warranty_expired=0,
        breakdowns_30d=0, breakdowns_90d=0,
        overdue_count=0, total_maintenance_hours=0,
        avg_daily_usage=4, high_load_ratio=0.2
    )
    assert result['predicted_health'] >= 70


def test_old_equipment_with_issues_low_health():
    """Old equipment with many issues should have low health."""
    result = predict_health(
        equipment_age_days=3000, warranty_expired=1,
        breakdowns_30d=5, breakdowns_90d=15,
        overdue_count=5, total_maintenance_hours=80,
        avg_daily_usage=12, high_load_ratio=0.8
    )
    assert result['predicted_health'] <= 40


def test_equipment_id_adds_info():
    """Valid equipment ID should add name, location, department."""
    result = predict_health(
        equipment_age_days=500, warranty_expired=0,
        breakdowns_30d=1, breakdowns_90d=2,
        overdue_count=0, total_maintenance_hours=10,
        avg_daily_usage=6, high_load_ratio=0.3,
        equipment_id="EQ-PROD-004"
    )
    assert result['equipment_name'] == "Hydraulic Press"
    assert result['location'] == "Press Section"
    assert result['department'] == "Production"


def test_invalid_equipment_id_no_extra_info():
    """Invalid equipment ID should not add extra info."""
    result = predict_health(
        equipment_age_days=500, warranty_expired=0,
        breakdowns_30d=1, breakdowns_90d=2,
        overdue_count=0, total_maintenance_hours=10,
        avg_daily_usage=6, high_load_ratio=0.3,
        equipment_id="INVALID-ID"
    )
    assert 'equipment_name' not in result
    assert 'location' not in result


def test_confidence_in_valid_range():
    """Confidence should be between 0 and 1."""
    result = predict_health(
        equipment_age_days=500, warranty_expired=0,
        breakdowns_30d=1, breakdowns_90d=2,
        overdue_count=0, total_maintenance_hours=10,
        avg_daily_usage=6, high_load_ratio=0.3
    )
    assert 0 <= result['confidence'] <= 1


# =============================================================================
# VALIDATION TESTS
# =============================================================================

def test_negative_age_raises_error():
    """Negative age should raise ValueError."""
    with pytest.raises(ValueError):
        predict_health(
            equipment_age_days=-100, warranty_expired=0,
            breakdowns_30d=0, breakdowns_90d=0,
            overdue_count=0, total_maintenance_hours=0,
            avg_daily_usage=4, high_load_ratio=0.2
        )


def test_invalid_warranty_raises_error():
    """Invalid warranty value should raise ValueError."""
    with pytest.raises(ValueError):
        predict_health(
            equipment_age_days=100, warranty_expired=2,
            breakdowns_30d=0, breakdowns_90d=0,
            overdue_count=0, total_maintenance_hours=0,
            avg_daily_usage=4, high_load_ratio=0.2
        )


def test_invalid_load_ratio_raises_error():
    """Load ratio > 1 should raise ValueError."""
    with pytest.raises(ValueError):
        predict_health(
            equipment_age_days=100, warranty_expired=0,
            breakdowns_30d=0, breakdowns_90d=0,
            overdue_count=0, total_maintenance_hours=0,
            avg_daily_usage=4, high_load_ratio=1.5
        )


# =============================================================================
# DATA GENERATION TESTS
# =============================================================================

def test_generate_training_data_correct_size():
    """Generated data should have correct number of samples."""
    df = generate_health_training_data(n_samples=100)
    assert len(df) == 100


def test_generate_training_data_has_required_columns():
    """Generated data should have all required columns."""
    df = generate_health_training_data(n_samples=10)
    required = ['equipment_age_days', 'warranty_expired', 'breakdowns_30d',
                'breakdowns_90d', 'overdue_count', 'total_maintenance_hours',
                'avg_daily_usage', 'high_load_ratio', 'health_score']
    for col in required:
        assert col in df.columns


def test_health_scores_in_valid_range():
    """All generated health scores should be 0-100."""
    df = generate_health_training_data(n_samples=100)
    assert df['health_score'].min() >= 0
    assert df['health_score'].max() <= 100


# =============================================================================
# EQUIPMENT MASTER TESTS
# =============================================================================

def test_equipment_master_has_14_items():
    """Equipment master should have 14 items."""
    assert len(EQUIPMENT_MASTER) == 14


def test_get_equipment_info_valid():
    """get_equipment_info should return correct info."""
    info = get_equipment_info("EQ-PROD-001")
    assert info['name'] == "CNC Machine"
    assert info['department'] == "Production"


def test_get_equipment_info_invalid():
    """get_equipment_info should return None for invalid ID."""
    info = get_equipment_info("INVALID")
    assert info is None


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
