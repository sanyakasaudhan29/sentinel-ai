
from difflib import SequenceMatcher


def find_possible_duplicate(title, description, existing_incidents):
    """
    Compare a new incident with existing incidents.
    Return the most similar incident if a possible match is found.
    """

    new_text = f"{title} {description}".lower()

    best_match = None
    highest_similarity = 0

    for incident in existing_incidents:

        old_text = f"{incident.title} {incident.description}".lower()

        similarity = SequenceMatcher(
            None,
            new_text,
            old_text
        ).ratio()

        if similarity > highest_similarity:
            highest_similarity = similarity
            best_match = incident

    # Consider reports above 35% similarity as possible duplicates
    if best_match and highest_similarity >= 0.35:
        return {
            "is_possible_duplicate": True,
            "similarity_score": round(highest_similarity * 100, 2),
            "duplicate_incident_id": best_match.id
        }

    return {
        "is_possible_duplicate": False,
        "similarity_score": round(highest_similarity * 100, 2),
        "duplicate_incident_id": None
    }
