"""
MailGuard - Preprocessing Module
Handles email text cleaning, normalization, tokenization, and feature extraction.
"""

import re
import html
import string
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize

# Ensure stopwords are available with fallback
try:
    STOP_WORDS = set(stopwords.words("english"))
except Exception:
    nltk.download("stopwords", quiet=True)
    STOP_WORDS = set(stopwords.words("english"))

# Important security/urgency keywords that should NOT be removed even if considered stopwords
PRESERVED_WORDS = {
    "no", "not", "off", "all", "now", "here", "why", "who", "whom", "will", "won",
    "can", "cannot", "free", "urgent", "immediately", "account", "security",
    "verify", "password", "bank", "alert", "update", "action", "required"
}
FILTERED_STOPWORDS = STOP_WORDS - PRESERVED_WORDS

# Compiled Regex Patterns for speed
URL_PATTERN = re.compile(
    r'(https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|'
    r'www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|'
    r'https?:\/\/(?:[0-9]{1,3}\.){3}[0-9]{1,3}(?::[0-9]{1,5})?(?:\/[^\s]*)?)',
    re.IGNORECASE
)
IP_PATTERN = re.compile(r'\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b')
EMAIL_PATTERN = re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,7}\b')
CURRENCY_PATTERN = re.compile(r'[\$€£₹¥]\s*[\d,]+(?:\.\d+)?|\b\d+\s*(?:dollars|usd|eur|gbp|inr)\b', re.IGNORECASE)
NUMBER_PATTERN = re.compile(r'\b\d+(?:[\.,]\d+)?\b')
HTML_TAG_PATTERN = re.compile(r'<[^>]+>')
MULTIPLE_SPACES = re.compile(r'\s+')


def clean_html(text: str) -> str:
    """Removes HTML tags and unescapes HTML entities."""
    if not text:
        return ""
    # Unescape HTML entities like &amp;, &lt;, etc.
    unescaped = html.unescape(text)
    # Remove HTML tags
    cleaned = HTML_TAG_PATTERN.sub(" ", unescaped)
    return cleaned


def normalize_tokens(text: str) -> str:
    """Replaces URLs, IP addresses, emails, and currencies with standard tokens."""
    if not text:
        return ""
    # Replace URLs
    text = URL_PATTERN.sub(" httpaddr ", text)
    # Replace IP addresses
    text = IP_PATTERN.sub(" ipaddr ", text)
    # Replace emails
    text = EMAIL_PATTERN.sub(" emailaddr ", text)
    # Replace currency mentions
    text = CURRENCY_PATTERN.sub(" moneynumber ", text)
    # Normalize excessive exclamation and question marks
    text = re.sub(r'!{2,}', ' multi_exclamation ', text)
    text = re.sub(r'\?{2,}', ' multi_question ', text)
    return text


def preprocess_text(text: str, remove_stopwords: bool = True) -> str:
    """
    Full text preprocessing pipeline for ML model inference and training.
    1. HTML cleaning
    2. Token normalization (URLs, emails, numbers)
    3. Lowercasing
    4. Punctuation removal
    5. Tokenization and stopword removal
    """
    if not text or not isinstance(text, str):
        return ""

    # Step 1: Clean HTML
    cleaned = clean_html(text)

    # Step 2: Normalize special patterns
    normalized = normalize_tokens(cleaned)

    # Step 3: Lowercase
    lowered = normalized.lower()

    # Step 4: Remove punctuation (keep alphanumeric and tokens)
    # Replace punctuation characters with space
    punct_translator = str.maketrans(string.punctuation, ' ' * len(string.punctuation))
    no_punct = lowered.translate(punct_translator)

    # Step 5: Word Tokenization & Stopwords
    try:
        tokens = word_tokenize(no_punct)
    except Exception:
        tokens = no_punct.split()

    if remove_stopwords:
        tokens = [t for t in tokens if t not in FILTERED_STOPWORDS and len(t) > 1]
    else:
        tokens = [t for t in tokens if len(t) > 1]

    processed_text = " ".join(tokens)
    return MULTIPLE_SPACES.sub(" ", processed_text).strip()


def extract_combined_text(subject: str = "", body: str = "", sender: str = "") -> str:
    """
    Combines subject, sender, and body into a structured representation
    giving appropriate weight to subject line and sender information.
    """
    subject_part = f"Subject: {subject} " if subject else ""
    sender_part = f"From: {sender} " if sender else ""
    # Repeat subject line twice to boost its feature weight as email subjects carry high signal
    combined = f"{subject_part} {subject_part} {sender_part} {body}".strip()
    return combined

