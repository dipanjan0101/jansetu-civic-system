import pytest
from services.ai_categorization import AICategorization

def test_ai_categorization():
    """Test AI categorization service"""
    ai_service = AICategorization()
    
    # Test pothole categorization
    category, confidence = ai_service.categorize(
        "Large pothole on main road",
        "There is a big pothole causing problems"
    )
    assert category == 'Pothole'
    assert confidence > 0.5
    
    # Test garbage categorization
    category, confidence = ai_service.categorize(
        "Garbage overflow",
        "Trash bins are overflowing"
    )
    assert category == 'Garbage'
    assert confidence > 0.5

def test_text_categorization():
    """Test text-based categorization"""
    ai_service = AICategorization()
    
    test_cases = [
        ("Broken streetlight", "Streetlight"),
        ("Water leakage from pipe", "Water Leakage"),
        ("Road damage", "Pothole"),
        ("Trash problem", "Garbage")
    ]
    
    for text, expected_category in test_cases:
        category, _ = ai_service._categorize_text(text, "")
        assert category == expected_category