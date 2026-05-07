#!/usr/bin/env python3
"""
End-to-end test suite for EduRisk API predictions.
Tests the 3-feature model with good and weak student scenarios.
"""

import requests
import json
import time

BASE_URL = "http://localhost:8000"

# Test cases
GOOD_STUDENT = {
    "message": "I complete assignments regularly and enjoy learning",
    "submission_count": 500,
    "avg_score": 85,
    "total_clicks": 3000,
}

WEAK_STUDENT = {
    "message": "I haven't logged in for weeks",
    "submission_count": 20,
    "avg_score": 35,
    "total_clicks": 100,
}

AVERAGE_STUDENT = {
    "message": "Things are okay. I attend most lectures and submit assignments on time.",
    "submission_count": 130,
    "avg_score": 65,
    "total_clicks": 750,
}


def test_prediction(test_name, payload, expected_risk_range=None):
    """Test a single prediction."""
    print(f"\n{'='*60}")
    print(f"🧪 TEST: {test_name}")
    print(f"{'='*60}")
    print(f"Request: {json.dumps(payload, indent=2)}")

    try:
        response = requests.post(f"{BASE_URL}/predict", json=payload, timeout=60)
        response.raise_for_status()
        result = response.json()

        print(f"\n✅ Response: {json.dumps(result, indent=2)}")

        # Validate response structure
        required_keys = {
            "dropout_risk",
            "dropout_probability",
            "engagement",
            "feedback",
        }
        actual_keys = set(result.keys())
        if required_keys != actual_keys:
            print(f"❌ FAIL: Missing or extra keys. Expected {required_keys}, got {actual_keys}")
            return False

        # Validate risk level
        valid_risks = {"LOW", "MEDIUM", "HIGH"}
        if result["dropout_risk"] not in valid_risks:
            print(
                f"❌ FAIL: Invalid risk level '{result['dropout_risk']}'. "
                f"Expected one of {valid_risks}"
            )
            return False

        # Validate engagement
        valid_engagements = {"Engaged", "Confused", "Disengaged"}
        if result["engagement"] not in valid_engagements:
            print(
                f"❌ FAIL: Invalid engagement '{result['engagement']}'. "
                f"Expected one of {valid_engagements}"
            )
            return False

        # Validate probability
        prob = result["dropout_probability"]
        if not (0 <= prob <= 1):
            print(
                f"❌ FAIL: Probability out of range: {prob}. Expected [0, 1]"
            )
            return False

        # Validate expected risk range if provided
        if expected_risk_range:
            if result["dropout_risk"] not in expected_risk_range:
                print(
                    f"⚠️  WARNING: Expected risk in {expected_risk_range}, "
                    f"got {result['dropout_risk']}"
                )
            else:
                print(f"✓ Risk level matches expectation")

        # Validate feedback exists
        if not result["feedback"] or len(result["feedback"]) < 10:
            print(f"❌ FAIL: Invalid feedback: '{result['feedback']}'")
            return False

        print(f"✅ PASS: All validations passed")
        return True

    except requests.exceptions.ConnectionError:
        print(f"❌ FAIL: Could not connect to {BASE_URL}")
        print("   Is the backend running? Run: uvicorn main:app --reload")
        return False
    except Exception as e:
        print(f"❌ FAIL: {type(e).__name__}: {e}")
        return False


def main():
    """Run all tests."""
    print("\n" + "=" * 60)
    print("🚀 EduRisk API - End-to-End Test Suite")
    print("=" * 60)
    print("Testing 3-feature model without forumng")
    print("Risk levels: LOW (prob < 0.35), MEDIUM (0.35 <= prob < 0.6), HIGH (prob >= 0.6)")

    results = {}

    # Test 1: Good student (expected LOW risk)
    results["good_student"] = test_prediction(
        "Good Student - Expected LOW Risk",
        GOOD_STUDENT,
        expected_risk_range={"LOW"},
    )
    time.sleep(2)  # Avoid rate limiting

    # Test 2: Weak student (expected HIGH risk)
    results["weak_student"] = test_prediction(
        "Weak Student - Expected HIGH Risk",
        WEAK_STUDENT,
        expected_risk_range={"HIGH"},
    )
    time.sleep(2)

    # Test 3: Average student (expected MEDIUM or LOW risk)
    results["average_student"] = test_prediction(
        "Average Student - Expected MEDIUM or LOW Risk",
        AVERAGE_STUDENT,
        expected_risk_range={"LOW", "MEDIUM"},
    )

    # Summary
    print(f"\n\n{'='*60}")
    print("📊 TEST SUMMARY")
    print(f"{'='*60}")
    passed = sum(1 for v in results.values() if v)
    total = len(results)
    print(f"Passed: {passed}/{total}")
    for test_name, passed in results.items():
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"  {status} - {test_name}")

    if passed == total:
        print("\n🎉 All tests passed!")
        return 0
    else:
        print(f"\n⚠️  {total - passed} test(s) failed")
        return 1


if __name__ == "__main__":
    exit(main())
