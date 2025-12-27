# Design Document: Failure Risk and Priority Prediction

## Overview

This ML module predicts equipment failure risk and maintenance priority using historical data from the GearGuard maintenance management system. The system generates authentic training data, engineers features from raw tables, trains RandomForest classifiers, and provides a simple prediction interface.

## Architecture

```mermaid
flowchart TD
    subgraph Data Layer
        DG[Data Generator] --> CSV[CSV Files]
        CSV --> |equipment.csv| FE
        CSV --> |maintenance_history.csv| FE
        CSV --> |maintenance_request.csv| FE
        CSV --> |equipment_usage.csv| FE
    end
    
    subgraph ML Pipeline
        FE[Feature Engineering] --> DF[Training DataFrame]
        DF --> LC[Label Creation]
        LC --> TR[Model Training]
        TR --> FM[failure_model.pkl]
        TR --> PM[priority_model.pkl]
    end
    
    subgraph Prediction
        FM --> PI[Prediction Interface]
        PM --> PI
        PI --> OUT[JSON Output]
    end
```

## Components and Interfaces

### 1. Data Generator Module

Generates authentic sample data following database schema patterns.

```python
def generate_equipment(n: int = 50) -> pd.DataFrame:
    """Generate equipment records with varied age, warranty, health."""
    pass

def generate_maintenance_history(equipment_df: pd.DataFrame, n: int = 300) -> pd.DataFrame:
    """Generate maintenance history with realistic breakdown patterns."""
    pass

def generate_maintenance_request(equipment_df: pd.DataFrame, n: int = 200) -> pd.DataFrame:
    """Generate maintenance requests with varied types and priorities."""
    pass

def generate_equipment_usage(equipment_df: pd.DataFrame, n: int = 500) -> pd.DataFrame:
    """Generate usage records with low/medium/high load levels."""
    pass
```

### 2. Feature Engineering Module

Transforms raw data into ML-ready features.

```python
def compute_features(
    equipment_df: pd.DataFrame,
    history_df: pd.DataFrame,
    usage_df: pd.DataFrame,
    reference_date: datetime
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
    pass
```

### 3. Label Creation Module

Creates training labels from business rules.

```python
def create_labels(features_df: pd.DataFrame) -> pd.DataFrame:
    """
    Create failure_risk and priority labels:
    
    failure_risk = 1 if:
        - breakdowns_last_90d >= 2 OR
        - health_score < 60 OR
        - (warranty_expired = 1 AND avg_daily_usage_30d > 6)
    
    priority:
        - "High" if failure_risk = 1
        - "Medium" if breakdowns_last_30d = 1 AND failure_risk = 0
        - "Low" otherwise
    """
    pass
```

### 4. Model Training Module

Trains and evaluates RandomForest classifiers.

```python
def train_models(
    features_df: pd.DataFrame,
    test_size: float = 0.2
) -> Tuple[RandomForestClassifier, RandomForestClassifier]:
    """
    Train failure_risk and priority models.
    Returns (failure_model, priority_model).
    Prints accuracy and confusion matrix.
    """
    pass

def save_models(failure_model, priority_model, output_dir: str = "."):
    """Save models as failure_model.pkl and priority_model.pkl."""
    pass
```

### 5. Prediction Interface

Provides simple prediction API.

```python
def predict(
    equipment_age_days: int,
    warranty_expired: int,
    health_score: int,
    breakdowns_30d: int,
    avg_daily_usage_30d: float
) -> dict:
    """
    Predict failure risk and priority.
    
    Returns:
        {
            "failure_risk": "Low" | "Medium" | "High",
            "priority": "Low" | "Medium" | "High",
            "confidence": float
        }
    
    Probability mapping:
        > 0.75 → "High"
        0.40-0.75 → "Medium"
        < 0.40 → "Low"
    """
    pass
```

## Data Models

### Equipment Table
| Column | Type | Description |
|--------|------|-------------|
| equipment_id | int | Primary key |
| name | str | Equipment name |
| purchase_date | date | Date of purchase |
| warranty_end | date | Warranty expiration |
| health_score | int | 0-100 health rating |
| is_scrapped | bool | Whether scrapped |
| department_id | int | Department FK |
| team_id | int | Team FK |

### Maintenance History Table
| Column | Type | Description |
|--------|------|-------------|
| history_id | int | Primary key |
| equipment_id | int | Equipment FK |
| maintenance_date | timestamp | When maintenance occurred |
| duration_hours | float | Duration of maintenance |
| was_overdue | bool | Whether it was overdue |

### Maintenance Request Table
| Column | Type | Description |
|--------|------|-------------|
| request_id | int | Primary key |
| request_type | str | Type of request |
| priority | str | Priority level |
| equipment_id | int | Equipment FK |
| scheduled_date | date | Scheduled date |
| duration_hours | float | Expected duration |
| status | str | Request status |

### Equipment Usage Table
| Column | Type | Description |
|--------|------|-------------|
| usage_id | int | Primary key |
| equipment_id | int | Equipment FK |
| date | date | Usage date |
| hours_used | float | Hours of usage |
| load_level | str | low/medium/high |

### ML Feature DataFrame
| Column | Type | Description |
|--------|------|-------------|
| equipment_id | int | Equipment identifier |
| equipment_age_days | int | Days since purchase |
| warranty_expired | int | 0 or 1 |
| health_score | int | 0-100 |
| breakdowns_last_30d | int | Count |
| breakdowns_last_90d | int | Count |
| avg_daily_usage_30d | float | Average hours |
| overdue_count | int | Count of overdue |
| failure_risk | int | Label: 0 or 1 |
| priority | str | Label: Low/Medium/High |



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Equipment Data Validity
*For any* generated equipment record, the health_score must be in range [0, 100], purchase_date must be in the past, and equipment_id must be unique.
**Validates: Requirements 1.1**

### Property 2: Usage Load Level Validity
*For any* generated equipment_usage record, the load_level must be one of "low", "medium", or "high".
**Validates: Requirements 1.4**

### Property 3: Age-Breakdown Correlation
*For any* generated dataset, equipment older than median age should have a higher average breakdown count than equipment younger than median age.
**Validates: Requirements 1.5**

### Property 4: Equipment Age Computation
*For any* equipment with a known purchase_date and reference_date, equipment_age_days must equal (reference_date - purchase_date).days.
**Validates: Requirements 2.1**

### Property 5: Warranty Expiration Computation
*For any* equipment, warranty_expired must be 1 if warranty_end < reference_date, else 0.
**Validates: Requirements 2.2**

### Property 6: Breakdown Count Computation
*For any* equipment, breakdowns_last_30d must equal the count of maintenance_history records for that equipment within the last 30 days, and breakdowns_last_90d must equal the count within the last 90 days.
**Validates: Requirements 2.3, 2.4**

### Property 7: Failure Risk Label Correctness
*For any* feature row, failure_risk must be 1 if (breakdowns_last_90d >= 2) OR (health_score < 60) OR (warranty_expired = 1 AND avg_daily_usage_30d > 6), else failure_risk must be 0.
**Validates: Requirements 3.1, 3.2, 3.3, 3.4**

### Property 8: Priority Label Correctness
*For any* feature row, priority must be "High" if failure_risk = 1, "Medium" if (breakdowns_last_30d = 1 AND failure_risk = 0), and "Low" otherwise.
**Validates: Requirements 3.5, 3.6, 3.7**

### Property 9: Prediction Output Structure
*For any* valid prediction input, the output must contain keys "failure_risk", "priority", and "confidence", where failure_risk and priority are in ["Low", "Medium", "High"] and confidence is a float in [0, 1].
**Validates: Requirements 6.1, 6.2, 6.3**

### Property 10: Probability Mapping Correctness
*For any* probability value, the mapped label must be "High" if probability > 0.75, "Medium" if 0.40 <= probability <= 0.75, and "Low" if probability < 0.40.
**Validates: Requirements 6.4, 6.5, 6.6**

## Error Handling

1. **Invalid Input Features**: If prediction receives invalid inputs (negative age, health_score outside 0-100), raise ValueError with descriptive message.

2. **Missing Model Files**: If prediction is called before models are trained/loaded, raise FileNotFoundError indicating which model file is missing.

3. **Empty DataFrames**: If feature engineering receives empty dataframes, return empty feature dataframe with correct schema.

4. **Data Type Mismatches**: Validate input types and convert where possible (e.g., string dates to datetime).

## Testing Strategy

### Unit Tests
- Test data generation produces correct record counts
- Test feature computation with known inputs
- Test label creation with edge cases
- Test model save/load functionality
- Test prediction output format

### Property-Based Tests
Using `hypothesis` library for Python:

1. **Property 1**: Generate random equipment records, verify all constraints hold
2. **Property 4-6**: Generate random dates and history records, verify computations
3. **Property 7-8**: Generate random feature combinations, verify label logic
4. **Property 9-10**: Generate random inputs and probabilities, verify output structure and mapping

Configuration:
- Minimum 100 iterations per property test
- Tag format: **Feature: failure-risk-prediction, Property {N}: {description}**
