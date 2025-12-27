# Implementation Plan: Failure Risk and Priority Prediction

## Overview

This implementation creates a minimal ML module for predicting equipment failure risk and maintenance priority. The code will be contained in a single Python file (`ml_module.py`) plus a test file, following the principle of minimal files.

## Tasks

- [x] 1. Create ML module with data generation
  - [x] 1.1 Create ml_module.py with data generation functions
    - Implement generate_equipment(n=50) with varied age, warranty, health_score
    - Implement generate_maintenance_history(equipment_df, n=300) with realistic patterns
    - Implement generate_maintenance_request(equipment_df, n=200)
    - Implement generate_equipment_usage(equipment_df, n=500) with low/medium/high load
    - Ensure old equipment has more breakdowns, low health correlates with issues
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8_

- [x] 2. Add feature engineering and label creation
  - [x] 2.1 Implement compute_features function
    - Compute equipment_age_days from purchase_date
    - Compute warranty_expired (0/1) from warranty_end
    - Compute breakdowns_last_30d and breakdowns_last_90d from history
    - Compute avg_daily_usage_30d from usage data
    - Compute overdue_count from was_overdue field
    - Include health_score from equipment
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_

  - [x] 2.2 Implement create_labels function
    - Set failure_risk = 1 when breakdowns_last_90d >= 2 OR health_score < 60 OR (warranty_expired AND avg_daily_usage > 6)
    - Set priority = High/Medium/Low based on failure_risk and breakdowns_last_30d
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7_

  - [x] 2.3 Write property test for label creation
    - **Property 7: Failure Risk Label Correctness**
    - **Property 8: Priority Label Correctness**
    - **Validates: Requirements 3.1-3.7**

- [x] 3. Add model training and persistence
  - [x] 3.1 Implement train_models function
    - Use RandomForestClassifier for failure_risk
    - Use RandomForestClassifier for priority
    - Split 80/20 train/test
    - Print accuracy and confusion matrix
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [x] 3.2 Implement save_models and load_models functions
    - Save as failure_model.pkl and priority_model.pkl
    - _Requirements: 5.1, 5.2_

- [x] 4. Add prediction interface
  - [x] 4.1 Implement predict function
    - Accept equipment_age_days, warranty_expired, health_score, breakdowns_30d, avg_daily_usage_30d
    - Return dict with failure_risk, priority, confidence
    - Map probability > 0.75 to High, 0.40-0.75 to Medium, < 0.40 to Low
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

  - [x] 4.2 Write property test for prediction output
    - **Property 9: Prediction Output Structure**
    - **Property 10: Probability Mapping Correctness**
    - **Validates: Requirements 6.1-6.6**

- [x] 5. Add main execution block
  - [x] 5.1 Implement main() function
    - Generate all sample data
    - Compute features and labels
    - Train models and print metrics
    - Save models
    - Show example prediction
    - _Requirements: All_

- [x] 6. Checkpoint - Verify complete workflow
  - Run ml_module.py end-to-end
  - Verify models are saved
  - Verify example prediction works
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- All tasks are required including property tests
- All code in single ml_module.py file for simplicity
- Uses pandas, scikit-learn, numpy (standard ML stack)
- Property tests use hypothesis library
