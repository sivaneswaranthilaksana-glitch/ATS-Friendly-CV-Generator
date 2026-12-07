"""NLP text cleaning, keyword extraction, normalisation, and CV-to-Job matching."""

from __future__ import annotations

import re
from typing import Iterable

from sklearn.feature_extraction.text import TfidfVectorizer

from .synonyms import CANONICAL_SYNONYMS, KNOWN_ICT_TERMS, STOPWORDS

try:
    from nltk.stem import WordNetLemmatizer
    _lemmatizer = WordNetLemmatizer()
except Exception:  # pragma: no cover - fallback if nltk wordnet data is absent
    _lemmatizer = None


MULTIWORD_PATTERNS = sorted(
    [k for k in CANONICAL_SYNONYMS.keys() if " " in k or "/" in k or "." in k],
    key=len,
    reverse=True,
)


def clean_text(raw_text: str) -> str:
    """Strip HTML tags, URLs, emails, and excess punctuation while keeping tech tokens."""
    if not raw_text:
        return ""
    text = re.sub(r"<[^>]+>", " ", raw_text)
    text = re.sub(r"https?://\S+|www\.\S+", " ", text)
    text = re.sub(r"\S+@\S+", " ", text)
    text = text.lower()
    # Preserve c#, c++, .net, node.js, react.js, ci/cd, ui/ux
    text = re.sub(r"[^a-z0-9+#./\-\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def normalize_token(token: str) -> str:
    """Normalise a token or phrase to its canonical ICT form."""
    t = token.strip().lower().strip(".,-/")
    if not t:
        return ""
    if t in CANONICAL_SYNONYMS:
        return CANONICAL_SYNONYMS[t]
    if _lemmatizer is not None and len(t) > 3 and t.isalpha():
        try:
            lemma = _lemmatizer.lemmatize(t)
            if lemma in CANONICAL_SYNONYMS:
                return CANONICAL_SYNONYMS[lemma]
            return lemma
        except LookupError:
            pass
    return t


def extract_canonical_terms(raw_text: str, extra_tokens: Iterable[str] = ()) -> list[str]:
    """Extract normalized technical keywords and relevant domain terms from text."""
    cleaned = clean_text(raw_text)
    found: list[str] = []
    seen: set[str] = set()

    def add_term(term: str) -> None:
        norm = normalize_token(term)
        if not norm or norm in STOPWORDS or len(norm) < 2:
            return
        if norm.isdigit():
            return
        if norm not in seen:
            seen.add(norm)
            found.append(norm)

    # 1. Explicit tokens (e.g. CV skills array)
    for item in extra_tokens:
        for part in re.split(r"[,;|/]+", item or ""):
            if part.strip():
                add_term(part.strip())

    # 2. Multi-word & dotted/slashed ICT patterns first
    working_text = f" {cleaned} "
    for pattern in MULTIWORD_PATTERNS:
        escaped = re.escape(pattern)
        if re.search(rf"(?<!\w){escaped}(?!\w)", working_text):
            add_term(CANONICAL_SYNONYMS[pattern])

    # 3. Single tokens matching known ICT dictionary
    raw_tokens = re.findall(r"[a-z0-9+#.]+", cleaned)
    for tok in raw_tokens:
        norm = normalize_token(tok)
        if norm in KNOWN_ICT_TERMS or tok in CANONICAL_SYNONYMS:
            add_term(norm)

    return found


def extract_job_keywords(job_description: str, max_keywords: int = 25) -> list[str]:
    """Extract relevant job keywords from a pasted job advertisement."""
    canonical_hits = extract_canonical_terms(job_description)
    selected: list[str] = list(canonical_hits)
    seen: set[str] = set(selected)

    # Supplement with high-signal TF-IDF terms from the job ad if fewer than max_keywords
    cleaned = clean_text(job_description)
    tokens = [
        normalize_token(t)
        for t in re.findall(r"[a-z][a-z0-9+#.-]{1,}", cleaned)
    ]
    filtered_tokens = [
        t for t in tokens if t and t not in STOPWORDS and len(t) >= 3 and not t.isdigit()
    ]

    if filtered_tokens and len(selected) < max_keywords:
        try:
            doc = " ".join(filtered_tokens)
            vectorizer = TfidfVectorizer(ngram_range=(1, 1), token_pattern=r"(?u)\b\w[\w+#.-]*\b")
            matrix = vectorizer.fit_transform([doc])
            names = vectorizer.get_feature_names_out()
            scores = matrix.toarray()[0]
            ranked = sorted(zip(names, scores), key=lambda x: x[1], reverse=True)
            for term, _score in ranked:
                norm = normalize_token(term)
                if norm and norm not in seen and norm not in STOPWORDS and len(norm) >= 3:
                    seen.add(norm)
                    selected.append(norm)
                if len(selected) >= max_keywords:
                    break
        except ValueError:
            pass

    return selected[:max_keywords]


def compare_cv_to_job(cv_text: str, cv_skills: list[str], job_description: str) -> dict:
    """Compare CV keywords against job advertisement keywords using the proposal formula."""
    job_keywords = extract_job_keywords(job_description)
    cv_terms = set(extract_canonical_terms(cv_text, extra_tokens=cv_skills))

    # Also include normalized general words from CV so non-ICT domain terms match accurately
    for raw_tok in re.findall(r"[a-z][a-z0-9+#.-]{1,}", clean_text(cv_text)):
        norm = normalize_token(raw_tok)
        if norm and norm not in STOPWORDS:
            cv_terms.add(norm)

    matched = [kw for kw in job_keywords if kw in cv_terms]
    missing = [kw for kw in job_keywords if kw not in cv_terms]

    total = len(job_keywords)
    matched_count = len(matched)
    match_percentage = round((matched_count / total) * 100) if total > 0 else 0

    # Prioritise canonical ICT missing terms as relevant suggestions
    ict_missing = [kw for kw in missing if kw in KNOWN_ICT_TERMS]
    other_missing = [kw for kw in missing if kw not in KNOWN_ICT_TERMS]
    suggested_terms = (ict_missing + other_missing)[:8]

    return {
        "match_percentage": match_percentage,
        "matched_count": matched_count,
        "total_keywords": total,
        "matched_keywords": matched,
        "missing_keywords": missing,
        "suggested_terms": suggested_terms,
    }
