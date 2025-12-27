"""
Model Quality Check and Validation
===================================
Tests model quality with sample inputs covering all conditions.
"""

import pandas as pd
import json
from ml_module import predict, EQUIPMENT_MASTER

# Test cases covering all conditions
TEST_CASES = [
    # LOW RISK - LOW PRIORITY
    {
        "name": "New Equipment, Good Health, No Issues",
        "equipment_id": "EQ-OFF-001",
        "equipment_age_days": 100,
        "warranty_expired": 0,
        "health_score": 95,
        "breakdowns_30d": 0,
        "avg_daily_usage_30d": 2.0,
        "expected_risk": "Low",
        "expected_priority": "Low"
    },
    {
        "name": "Recent Equipment, Excellent Health",
        "equipment_id": "EQ-OFF-005",
        "equipment_age_days": 50,
        "warranty_expired": 0,
        "health_score": 98,
        "breakdowns_30d": 0,
        "avg_daily_usage_30d": 1.5,
        "expected_risk": "Low",
        "expected_priority": "Low"
    },
    
    # MEDIUM RISK - MEDIUM PRIORITY
    {
        "name": "Equipment with 1 Breakdown, Good Health",
        "equipment_id": "EQ-PROD-001",
        "equipment_age_days": 800,
        "warranty_expired": 0,
        "health_score": 75,
        "breakdowns_30d": 1,
        "avg_daily_usage_30d": 4.0,
        "expected_risk": "Low",
        "expected_priority": "Medium"
    },
    {
        "name": "Moderate Age, Moderate Health",
        "equipment_id": "EQ-PROD-003",
        "equipment_age_days": 600,
        "warranty_expired": 0,
        "health_score": 70,
        "breakdowns_30d": 0,
        "avg_daily_usage_30d": 3.0,
        "expected_risk": "Low",
        "expected_priority": "Low"
    },
    
    # HIGH RISK - HIGH PRIORITY (Condition 1: breakdowns_last_90d >= 2)
    {
        "name": "Multiple Breakdowns (2+) in 90 days",
        "equipment_id": "EQ-PROD-004",
        "equipment_age_days": 1500,
        "warranty_expired": 0,
        "health_score": 80,
        "breakdowns_30d": 2,
        "avg_daily_usage_30d": 5.0,
        "expected_risk": "High",
        "expected_priority": "High"
    },
    {
        "name": "Many Breakdowns (3+) in 90 days",
        "equipment_id": "EQ-PROD-006",
        "equipment_age_days": 2000,
        "warranty_expired": 0,
        "health_score": 85,
        "breakdowns_30d": 3,
        "avg_daily_usage_30d": 6.0,
        "expected_risk": "High",
        "expected_priority": "High"
    },
    
    # HIGH RISK - HIGH PRIORITY (Condition 2: health_score < 60)
    {
        "name": "Low Health Score (< 60)",
        "equipment_id": "EQ-PROD-002",
        "equipment_age_days": 1200,
        "warranty_expired": 0,
        "health_score": 45,
        "breakdowns_30d": 0,
        "avg_daily_usage_30d": 3.0,
        "expected_risk": "High",
        "expected_priority": "High"
    },
    {
        "name": "Very Low Health Score (< 60)",
        "equipment_id": "EQ-OFF-003",
        "equipment_age_days": 900,
        "warranty_expired": 0,
        "health_score": 30,
        "breakdowns_30d": 0,
        "avg_daily_usage_30d": 2.0,
        "expected_risk": "High",
        "expected_priority": "High"
    },
    
    # HIGH RISK - HIGH PRIORITY (Condition 3: warranty_expired AND high usage)
    {
        "name": "Expired Warranty + High Usage (> 6 hrs/day)",
        "equipment_id": "EQ-PROD-005",
        "equipment_age_days": 1800,
        "warranty_expired": 1,
        "health_score": 75,
        "breakdowns_30d": 0,
        "avg_daily_usage_30d": 8.0,
        "expected_risk": "High",
        "expected_priority": "High"
    },
    {
        "name": "Expired Warranty + Very High Usage (> 6 hrs/day)",
        "equipment_id": "EQ-PROD-007",
        "equipment_age_days": 2200,
        "warranty_expired": 1,
        "health_score": 80,
        "breakdowns_30d": 0,
        "avg_daily_usage_30d": 12.0,
        "expected_risk": "High",
        "expected_priority": "High"
    },
    
    # EDGE CASES
    {
        "name": "Expired Warranty + Low Usage (< 6 hrs/day)",
        "equipment_id": "EQ-OFF-002",
        "equipment_age_days": 1500,
        "warranty_expired": 1,
        "health_score": 85,
        "breakdowns_30d": 0,
        "avg_daily_usage_30d": 2.0,
        "expected_risk": "Low",
        "expected_priority": "Low"
    },
    {
        "name": "Boundary: Health Score = 60",
        "equipment_id": "EQ-OFF-004",
        "equipment_age_days": 1000,
        "warranty_expired": 0,
        "health_score": 60,
        "breakdowns_30d": 0,
        "avg_daily_usage_30d": 3.0,
        "expected_risk": "Low",
        "expected_priority": "Low"
    },
    {
        "name": "Boundary: Health Score = 59 (< 60)",
        "equipment_id": "EQ-OFF-006",
        "equipment_age_days": 1000,
        "warranty_expired": 0,
        "health_score": 59,
        "breakdowns_30d": 0,
        "avg_daily_usage_30d": 3.0,
        "expected_risk": "High",
        "expected_priority": "High"
    },
    {
        "name": "Boundary: Usage = 6.0 hrs/day (not > 6)",
        "equipment_id": "EQ-OFF-007",
        "equipment_age_days": 1500,
        "warranty_expired": 1,
        "health_score": 80,
        "breakdowns_30d": 0,
        "avg_daily_usage_30d": 6.0,
        "expected_risk": "Low",
        "expected_priority": "Low"
    },
    {
        "name": "Boundary: Usage = 6.1 hrs/day (> 6)",
        "equipment_id": "EQ-PROD-001",
        "equipment_age_days": 1500,
        "warranty_expired": 1,
        "health_score": 80,
        "breakdowns_30d": 0,
        "avg_daily_usage_30d": 6.1,
        "expected_risk": "High",
        "expected_priority": "High"
    },
    {
        "name": "Multiple Risk Factors Combined",
        "equipment_id": "EQ-PROD-002",
        "equipment_age_days": 2500,
        "warranty_expired": 1,
        "health_score": 40,
        "breakdowns_30d": 3,
        "avg_daily_usage_30d": 10.0,
        "expected_risk": "High",
        "expected_priority": "High"
    },
]


def run_validation():
    """Run comprehensive model validation."""
    print("\n" + "=" * 100)
    print("MODEL QUALITY CHECK - COMPREHENSIVE VALIDATION")
    print("=" * 100)
    
    results = []
    correct_predictions = 0
    total_tests = len(TEST_CASES)
    
    for i, test_case in enumerate(TEST_CASES, 1):
        print(f"\n[Test {i}/{total_tests}] {test_case['name']}")
        print("-" * 100)
        
        # Extract inputs
        inputs = {
            "equipment_age_days": test_case["equipment_age_days"],
            "warranty_expired": test_case["warranty_expired"],
            "health_score": test_case["health_score"],
            "breakdowns_30d": test_case["breakdowns_30d"],
            "avg_daily_usage_30d": test_case["avg_daily_usage_30d"],
            "equipment_id": test_case["equipment_id"]
        }
        
        # Get prediction
        try:
            prediction = predict(**inputs)
            
            # Check if prediction matches expected
            risk_match = prediction["failure_risk"] == test_case["expected_risk"]
            priority_match = prediction["priority"] == test_case["expected_priority"]
            overall_match = risk_match and priority_match
            
            if overall_match:
                correct_predictions += 1
                status = "✓ PASS"
            else:
                status = "✗ FAIL"
            
            # Display input
            print(f"  INPUT:")
            print(f"    Equipment ID        : {inputs['equipment_id']}")
            print(f"    Equipment Name      : {prediction.get('equipment_name', 'N/A')}")
            print(f"    Location            : {prediction.get('location', 'N/A')}")
            print(f"    Age (days)          : {inputs['equipment_age_days']}")
            print(f"    Warranty Expired    : {inputs['warranty_expired']}")
            print(f"    Health Score        : {inputs['health_score']}")
            print(f"    Breakdowns (30d)    : {inputs['breakdowns_30d']}")
            print(f"    Avg Daily Usage     : {inputs['avg_daily_usage_30d']} hrs/day")
            
            # Display output
            print(f"\n  OUTPUT:")
            print(f"    Failure Risk        : {prediction['failure_risk']} (Expected: {test_case['expected_risk']}) {'✓' if risk_match else '✗'}")
            print(f"    Priority            : {prediction['priority']} (Expected: {test_case['expected_priority']}) {'✓' if priority_match else '✗'}")
            print(f"    Confidence          : {prediction['confidence']:.2%}")
            print(f"\n  {status}")
            
            results.append({
                "test_name": test_case["name"],
                "equipment_id": inputs["equipment_id"],
                "equipment_name": prediction.get("equipment_name"),
                "inputs": inputs,
                "prediction": prediction,
                "expected_risk": test_case["expected_risk"],
                "expected_priority": test_case["expected_priority"],
                "risk_match": risk_match,
                "priority_match": priority_match,
                "passed": overall_match
            })
            
        except Exception as e:
            print(f"  ERROR: {e}")
            results.append({
                "test_name": test_case["name"],
                "error": str(e),
                "passed": False
            })
    
    # Summary
    print("\n" + "=" * 100)
    print("VALIDATION SUMMARY")
    print("=" * 100)
    print(f"Total Tests       : {total_tests}")
    print(f"Passed            : {correct_predictions}")
    print(f"Failed            : {total_tests - correct_predictions}")
    print(f"Success Rate      : {(correct_predictions / total_tests * 100):.1f}%")
    print("=" * 100)
    
    # Detailed results table
    print("\nDETAILED RESULTS TABLE:")
    print("-" * 100)
    print(f"{'#':<3} {'Test Name':<40} {'Equipment':<15} {'Risk':<10} {'Priority':<10} {'Status':<8}")
    print("-" * 100)
    
    for i, result in enumerate(results, 1):
        if "error" not in result:
            status = "PASS" if result["passed"] else "FAIL"
            risk = result["prediction"]["failure_risk"]
            priority = result["prediction"]["priority"]
            eq_id = result["equipment_id"]
            test_name = result["test_name"][:37] + "..." if len(result["test_name"]) > 40 else result["test_name"]
            print(f"{i:<3} {test_name:<40} {eq_id:<15} {risk:<10} {priority:<10} {status:<8}")
        else:
            print(f"{i:<3} {result['test_name']:<40} {'ERROR':<15} {'-':<10} {'-':<10} {'FAIL':<8}")
    
    print("-" * 100)
    
    # Export results to JSON
    export_results(results)
    
    return results


def export_results(results):
    """Export validation results to JSON file."""
    export_data = {
        "validation_timestamp": pd.Timestamp.now().isoformat(),
        "total_tests": len(results),
        "passed": sum(1 for r in results if r.get("passed", False)),
        "failed": sum(1 for r in results if not r.get("passed", False)),
        "success_rate": f"{sum(1 for r in results if r.get('passed', False)) / len(results) * 100:.1f}%",
        "test_results": results
    }
    
    with open("model_validation_results.json", "w") as f:
        json.dump(export_data, f, indent=2, default=str)
    
    print(f"\nValidation results exported to: model_validation_results.json")


def print_model_metrics():
    """Print model training metrics."""
    print("\n" + "=" * 100)
    print("MODEL TRAINING METRICS")
    print("=" * 100)
    
    from ml_module import generate_equipment, generate_maintenance_history, generate_maintenance_request
    from ml_module import generate_equipment_usage, compute_features, create_labels, train_models
    
    print("\nGenerating fresh training data...")
    equipment_df = generate_equipment(n=50)
    history_df = generate_maintenance_history(equipment_df, n=300)
    request_df = generate_maintenance_request(equipment_df, n=200)
    usage_df = generate_equipment_usage(equipment_df, n=500)
    
    print("Computing features...")
    features_df = compute_features(equipment_df, history_df, usage_df)
    
    print("Creating labels...")
    labeled_df = create_labels(features_df)
    
    print("\nLabel Distribution:")
    print(f"  Failure Risk:")
    print(f"    High Risk (1)  : {(labeled_df['failure_risk'] == 1).sum()} ({(labeled_df['failure_risk'] == 1).sum() / len(labeled_df) * 100:.1f}%)")
    print(f"    Low Risk (0)   : {(labeled_df['failure_risk'] == 0).sum()} ({(labeled_df['failure_risk'] == 0).sum() / len(labeled_df) * 100:.1f}%)")
    
    print(f"\n  Priority:")
    for priority in labeled_df['priority'].unique():
        count = (labeled_df['priority'] == priority).sum()
        pct = count / len(labeled_df) * 100
        print(f"    {priority:<10}: {count} ({pct:.1f}%)")
    
    print("\n" + "=" * 100)


if __name__ == "__main__":
    print_model_metrics()
    run_validation()
