
def analyze_incident(description: str):
    """
    Analyze an incident description and estimate
    its category, severity and priority score.
    """

    text = description.lower()

    # 1. Identify incident category
    categories = {
        "Flood": ["flood", "flooding", "waterlogging", "heavy rainfall", "water accumulation"],
        "Fire": ["fire", "flames", "burning", "smoke"],
        "Accident": ["accident", "collision", "crash", "vehicle hit"],
        "Medical Emergency": ["injured", "unconscious", "medical emergency", "ambulance"],
        "Infrastructure": ["bridge damage", "road damage", "building collapse", "power outage"]
    }

    category = "Other"

    for name, keywords in categories.items():
        if any(word in text for word in keywords):
            category = name
            break

    # 2. Estimate severity
    critical_words = [
        "deaths", "trapped", "collapsed", "life-threatening",
        "multiple injuries", "people missing"
    ]

    high_words = [
        "severe", "major", "dangerous", "injured",
        "rapidly rising", "vehicles stranded"
    ]

    low_words = [
        "minor", "small", "slight", "no injuries"
    ]

    if any(word in text for word in critical_words):
        severity = "Critical"
        score = 95

    elif any(word in text for word in high_words):
        severity = "High"
        score = 75

    elif any(word in text for word in low_words):
        severity = "Low"
        score = 25

    else:
        severity = "Medium"
        score = 50

    # 3. Add priority for urgent situations
    if any(word in text for word in ["urgent", "immediate help", "rescue needed"]):
        score = min(score + 10, 100)

    # 4. Explain the result
    reason = (
        f"Incident categorized as {category}. "
        f"Severity estimated as {severity}. "
        f"Priority score is {score}/100 based on keywords "
        f"found in the report."
    )

    return {
        "category": category,
        "severity": severity,
        "priority_score": score,
        "analysis": reason
    }
