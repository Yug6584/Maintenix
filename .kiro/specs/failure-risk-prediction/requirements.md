# Requirements Document

## Introduction

This document defines the requirements for the GearGuard ML Module - a Failure Risk and Priority Prediction system that uses historical maintenance data to predict equipment failure risk and maintenance priority before breakdowns occur.

## Glossary

- **ML_Module**: The machine learning system that predicts failure risk and priority
- **Equipment**: Physical assets tracked in the maintenance management system
- **Failure_Risk**: A prediction indicating likelihood of equipment failure (Low/Medium/High)
- **Priority**: The urgency level for maintenance action (Low/Medium/High)
- **Feature_Engineering**: The process of creating ML input features from raw data
- **Data_Generator**: Component that creates authentic sample training data

## Requirements

### Requirement 1: Sample Data Generation

**User Story:** As a developer, I want to generate authentic sample data following the database schema, so that I can train ML models without requiring production data.

#### Acceptance Criteria

1. THE Data_Generator SHALL create 50 equipment records with varied age, warranty status, and health scores (0-100)
2. THE Data_Generator SHALL create 300 maintenance_history records with realistic breakdown patterns
3. THE Data_Generator SHALL create 200 maintenance_request records with varied types and priorities
4. THE Data_Generator SHALL create 500 equipment_usage records with low/medium/high load levels
5. WHEN generating data, THE Data_Generator SHALL ensure old equipment has more breakdowns
6. WHEN generating data, THE Data_Generator SHALL ensure low health_score correlates with high priority
7. WHEN generating data, THE Data_Generator SHALL ensure expired warranty correlates with higher failure chance
8. WHEN generating data, THE Data_Generator SHALL ensure high usage correlates with more failures

### Requirement 2: Feature Engineering

**User Story:** As a data scientist, I want to transform raw data into ML features, so that the models can learn meaningful patterns.

#### Acceptance Criteria

1. THE ML_Module SHALL compute equipment_age_days from purchase_date
2. THE ML_Module SHALL compute warranty_expired as binary (0/1) from warranty_end date
3. THE ML_Module SHALL compute breakdowns_last_30d from maintenance_history
4. THE ML_Module SHALL compute breakdowns_last_90d from maintenance_history
5. THE ML_Module SHALL compute avg_daily_usage_30d from equipment_usage
6. THE ML_Module SHALL compute overdue_count from maintenance_history was_overdue field
7. THE ML_Module SHALL include health_score directly from equipment table

### Requirement 3: Label Creation

**User Story:** As a data scientist, I want to create training labels from business rules, so that the model learns to predict meaningful outcomes.

#### Acceptance Criteria

1. THE ML_Module SHALL set failure_risk = 1 WHEN breakdowns_last_90d >= 2
2. THE ML_Module SHALL set failure_risk = 1 WHEN health_score < 60
3. THE ML_Module SHALL set failure_risk = 1 WHEN warranty_expired = 1 AND avg_daily_usage_30d > 6
4. THE ML_Module SHALL set failure_risk = 0 for all other cases
5. THE ML_Module SHALL set priority = "High" WHEN failure_risk = 1
6. THE ML_Module SHALL set priority = "Medium" WHEN breakdowns_last_30d = 1 AND failure_risk = 0
7. THE ML_Module SHALL set priority = "Low" for all other cases

### Requirement 4: Model Training

**User Story:** As a developer, I want to train ML models on the prepared data, so that the system can make predictions.

#### Acceptance Criteria

1. THE ML_Module SHALL use RandomForestClassifier for failure_risk prediction
2. THE ML_Module SHALL use RandomForestClassifier for priority prediction
3. THE ML_Module SHALL split data 80% training and 20% testing
4. THE ML_Module SHALL print accuracy score after training
5. THE ML_Module SHALL print confusion matrix after training

### Requirement 5: Model Persistence

**User Story:** As a developer, I want to save trained models to disk, so that they can be loaded for predictions without retraining.

#### Acceptance Criteria

1. THE ML_Module SHALL save the failure risk model as failure_model.pkl
2. THE ML_Module SHALL save the priority model as priority_model.pkl

### Requirement 6: Prediction Interface

**User Story:** As a system integrator, I want a simple prediction interface, so that I can get failure risk and priority predictions for equipment.

#### Acceptance Criteria

1. WHEN given equipment features (equipment_age_days, warranty_expired, health_score, breakdowns_30d, avg_daily_usage_30d), THE ML_Module SHALL return failure_risk prediction
2. WHEN given equipment features, THE ML_Module SHALL return priority prediction
3. WHEN given equipment features, THE ML_Module SHALL return confidence score
4. THE ML_Module SHALL map probability > 0.75 to "High" risk/priority
5. THE ML_Module SHALL map probability 0.40-0.75 to "Medium" risk/priority
6. THE ML_Module SHALL map probability < 0.40 to "Low" risk/priority
