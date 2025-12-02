# sentiment.py - VADER-based sentiment analysis for mood detection in journal entries
"""
Mood Detection Module for Journal Entries

Uses VADER (Valence Aware Dictionary and sEntiment Reasoner) sentiment analysis
combined with keyword detection to accurately determine mood from journal text.

Mood Categories (matching UI):
- great: Very positive sentiment (compound > 0.5) or explicit positive keywords
- good: Moderately positive sentiment (0.1 < compound <= 0.5)
- okay: Neutral sentiment (-0.1 <= compound <= 0.1)
- bad: Negative sentiment (compound < -0.1) or explicit negative keywords

Special Emotion Keywords (override VADER score):
- anxious, worried, nervous, stressed → bad
- tired, exhausted, sleepy, drained → bad
- excited, thrilled, amazing → great
- energetic, motivated, inspired → great
- sad, depressed, lonely, upset → bad
- happy, joyful, wonderful → great
"""

from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
import re
from typing import Tuple, Optional

# Initialize VADER analyzer (singleton)
_analyzer: Optional[SentimentIntensityAnalyzer] = None

def get_analyzer() -> SentimentIntensityAnalyzer:
    """Get or create VADER analyzer instance."""
    global _analyzer
    if _analyzer is None:
        _analyzer = SentimentIntensityAnalyzer()
    return _analyzer


# Keyword mappings for emotion detection
# These override VADER scores when detected
MOOD_KEYWORDS = {
    "great": [
        "amazing", "wonderful", "fantastic", "excellent", "awesome", "incredible",
        "thrilled", "excited", "ecstatic", "overjoyed", "elated", "delighted",
        "energetic", "motivated", "inspired", "passionate", "enthusiastic",
        "proud", "accomplished", "successful", "blessed", "grateful", "thankful",
        "love", "loved", "loving", "happy", "joyful", "cheerful", "blissful"
    ],
    "good": [
        "fine", "nice", "pleasant", "content", "satisfied", "comfortable",
        "peaceful", "calm", "relaxed", "hopeful", "optimistic", "positive",
        "better", "improving", "productive", "focused", "okay", "alright"
    ],
    "okay": [
        "meh", "so-so", "neutral", "indifferent", "uncertain", "mixed",
        "average", "moderate", "neither", "undecided"
    ],
    "bad": [
        "sad", "upset", "unhappy", "depressed", "down", "low", "blue",
        "anxious", "worried", "nervous", "stressed", "overwhelmed", "panicked",
        "tired", "exhausted", "sleepy", "drained", "fatigued", "worn out",
        "angry", "frustrated", "annoyed", "irritated", "mad", "furious",
        "lonely", "isolated", "alone", "abandoned", "rejected",
        "scared", "afraid", "fearful", "terrified", "anxious",
        "disappointed", "let down", "heartbroken", "devastated", "hurt",
        "confused", "lost", "stuck", "hopeless", "helpless",
        "guilty", "ashamed", "embarrassed", "regretful",
        "couldn't", "failed", "failure", "terrible", "awful", "horrible",
        "worst", "bad day", "rough day", "hard day", "difficult"
    ]
}

# Negation words that flip sentiment
NEGATION_WORDS = ["not", "no", "never", "don't", "doesn't", "didn't", "won't", "wouldn't", "couldn't", "can't", "isn't", "aren't", "wasn't", "weren't"]


def detect_keyword_mood(text: str) -> Tuple[Optional[str], dict]:
    """
    Detect mood based on keyword matching.
    Returns (mood, scores_dict) - mood if clear winner, None if mixed.
    
    Handles negation: "not happy" → bad, "not sad" → good
    """
    text_lower = text.lower()
    
    # Count keyword matches for each mood category
    mood_scores = {mood: 0 for mood in MOOD_KEYWORDS}
    
    for mood, keywords in MOOD_KEYWORDS.items():
        for keyword in keywords:
            # Check if keyword appears in text (as whole word)
            pattern = r'\b' + re.escape(keyword) + r'\b'
            matches = re.findall(pattern, text_lower)
            if matches:
                # Check for negation before the keyword
                neg_pattern = r'\b(?:' + '|'.join(NEGATION_WORDS) + r')\s+(?:\w+\s+){0,2}' + re.escape(keyword)
                if re.search(neg_pattern, text_lower):
                    # Negation detected, flip the mood
                    if mood == "great" or mood == "good":
                        mood_scores["bad"] += len(matches)
                    elif mood == "bad":
                        mood_scores["good"] += len(matches)
                else:
                    mood_scores[mood] += len(matches)
    
    # Calculate positive vs negative balance
    positive_score = mood_scores["great"] * 2 + mood_scores["good"]  # Weight "great" more
    negative_score = mood_scores["bad"] * 2 + mood_scores["okay"] * 0  # "okay" is neutral
    
    # Check for mixed sentiment (both positive AND negative keywords present)
    has_positive = positive_score > 0
    has_negative = negative_score > 0
    
    # If both positive and negative keywords are present, it's likely mixed
    if has_positive and has_negative:
        # Calculate ratio
        total = positive_score + negative_score
        pos_ratio = positive_score / total if total > 0 else 0.5
        
        # If fairly balanced (30-70% positive), return "okay" (mixed)
        if 0.3 <= pos_ratio <= 0.7:
            return "okay", mood_scores
        # If heavily positive
        elif pos_ratio > 0.7:
            return "good" if positive_score < 5 else "great", mood_scores
        # If heavily negative
        else:
            return "bad", mood_scores
    
    # Only positive keywords
    if has_positive and not has_negative:
        if mood_scores["great"] >= 2:
            return "great", mood_scores
        elif mood_scores["great"] >= 1 or mood_scores["good"] >= 2:
            return "good", mood_scores
        return None, mood_scores
    
    # Only negative keywords
    if has_negative and not has_positive:
        if mood_scores["bad"] >= 2:
            return "bad", mood_scores
        return None, mood_scores
    
    # No strong keywords found
    return None, mood_scores


def analyze_mood(text: str) -> Tuple[str, float, dict]:
    """
    Analyze text to determine mood using VADER + keyword detection.
    
    Args:
        text: The journal entry text to analyze
        
    Returns:
        Tuple of (mood, confidence, details):
        - mood: One of "great", "good", "okay", "bad"
        - confidence: Float 0-1 indicating confidence in the mood
        - details: Dict with VADER scores and keyword matches
    """
    if not text or not text.strip():
        return "okay", 0.5, {"reason": "empty text"}
    
    text_lower = text.lower()
    analyzer = get_analyzer()
    
    # Get VADER sentiment scores
    scores = analyzer.polarity_scores(text)
    compound = scores['compound']
    
    # Check for explicit "mixed" language patterns
    mixed_indicators = [
        "mix of", "mixed", "highs and lows", "ups and downs", 
        "both good and bad", "on one hand", "on the other hand",
        "some parts", "but also", "however", "although", "though",
        "balance", "learning", "growing", "tested me", "taught me",
        "wasn't perfect", "not perfect", "could be better", "could be worse"
    ]
    has_mixed_language = any(indicator in text_lower for indicator in mixed_indicators)
    
    # Check for reflective/growth language (suggests "okay" or "good" despite challenges)
    growth_indicators = [
        "learning", "growing", "resilience", "patience", "balance",
        "acknowledge", "choosing to", "in the end", "at least",
        "silver lining", "bright side", "grateful for", "thankful"
    ]
    has_growth_language = sum(1 for ind in growth_indicators if ind in text_lower)
    
    # Check for keyword-based mood
    keyword_mood, keyword_scores = detect_keyword_mood(text)
    
    # Determine mood from VADER compound score
    if compound > 0.5:
        vader_mood = "great"
    elif compound > 0.1:
        vader_mood = "good"
    elif compound >= -0.1:
        vader_mood = "okay"
    else:
        vader_mood = "bad"
    
    # Special case: Mixed language explicitly mentioned
    if has_mixed_language:
        # If user explicitly says it was mixed, trust that
        if has_growth_language >= 2:
            # Mixed but with growth/positive reflection = "okay" leaning good
            final_mood = "okay"
        else:
            final_mood = "okay"
        confidence = 0.8
    # If keyword analysis detected mixed sentiment
    elif keyword_mood == "okay" and keyword_scores.get("great", 0) + keyword_scores.get("good", 0) > 0 and keyword_scores.get("bad", 0) > 0:
        final_mood = "okay"
        confidence = 0.75
    # Strong keyword mood detected
    elif keyword_mood and keyword_mood != "okay":
        # If VADER strongly disagrees, be less confident
        if (keyword_mood in ["great", "good"] and compound < -0.3) or \
           (keyword_mood == "bad" and compound > 0.3):
            # Conflicting signals - likely mixed
            final_mood = "okay"
            confidence = 0.6
        else:
            final_mood = keyword_mood
            confidence = 0.8
    else:
        # Use VADER as primary signal
        final_mood = vader_mood
        confidence = min(abs(compound) + 0.5, 1.0)
    
    details = {
        "vader_compound": compound,
        "vader_positive": scores['pos'],
        "vader_negative": scores['neg'],
        "vader_neutral": scores['neu'],
        "vader_mood": vader_mood,
        "keyword_mood": keyword_mood,
        "keyword_scores": keyword_scores,
        "has_mixed_language": has_mixed_language,
        "growth_language_count": has_growth_language,
        "final_mood": final_mood
    }
    
    return final_mood, confidence, details


def validate_and_correct_mood(ai_mood: Optional[str], text: str) -> str:
    """
    Validate AI-suggested mood and correct if necessary.
    
    This function is called after AI generates a journal action to ensure
    the mood accurately reflects the text content.
    
    Args:
        ai_mood: The mood suggested by the AI (may be None or invalid)
        text: The journal content text
        
    Returns:
        Corrected mood value
    """
    valid_moods = ["great", "good", "okay", "bad"]
    
    # Normalize AI mood
    if ai_mood:
        ai_mood_lower = ai_mood.lower().strip()
        # Map old mood values to new ones
        mood_mapping = {
            "happy": "great",
            "excited": "great",
            "energetic": "great",
            "neutral": "okay",
            "tired": "bad",
            "sad": "bad",
            "anxious": "bad"
        }
        if ai_mood_lower in mood_mapping:
            ai_mood = mood_mapping[ai_mood_lower]
        elif ai_mood_lower in valid_moods:
            ai_mood = ai_mood_lower
        else:
            ai_mood = None
    
    # Always analyze the text for sentiment
    detected_mood, confidence, details = analyze_mood(text)
    
    # If AI mood is valid and confidence is low, trust AI
    if ai_mood and confidence < 0.6:
        return ai_mood
    
    # If AI mood matches detected mood, use it
    if ai_mood == detected_mood:
        return detected_mood
    
    # If confidence is high, override AI mood
    if confidence >= 0.7:
        return detected_mood
    
    # If AI provided a mood and confidence is medium, blend
    if ai_mood:
        # Trust AI for ambiguous cases
        return ai_mood
    
    # Default to detected mood
    return detected_mood


# Quick test function
if __name__ == "__main__":
    test_texts = [
        "I am sad for some incident. I couldn't finish in time.",
        "Today was amazing! I got an A on my exam!",
        "Just a regular day, nothing special happened.",
        "I'm so stressed about the upcoming finals.",
        "Feeling tired and exhausted after studying all night.",
        "I'm not happy about my grades this semester.",
        "Had a wonderful time with friends today!",
        "Feeling anxious about the job interview tomorrow.",
        "I'm grateful for my supportive family.",
        "A bad day. Everything went wrong."
    ]
    
    print("Sentiment Analysis Test Results:")
    print("=" * 60)
    for text in test_texts:
        mood, conf, details = analyze_mood(text)
        print(f"\nText: {text[:50]}...")
        print(f"Mood: {mood} (confidence: {conf:.2f})")
        print(f"VADER compound: {details['vader_compound']:.3f}")
        print(f"Keyword mood: {details['keyword_mood']}")
