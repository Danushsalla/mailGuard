"""
MailGuard - Rule-Based Phishing & Suspicious Indicator Detector
Analyzes email content, links, sender information, and headers for known phishing signatures.
Distinguishes rule-based security signals from ML statistical predictions.
"""

import re
from urllib.parse import urlparse
from typing import Dict, List, Any

# Known URL shortener domains
URL_SHORTENERS = {
    "bit.ly", "tinyurl.com", "t.co", "is.gd", "ow.ly", "buff.ly",
    "cutt.ly", "rebrand.ly", "shorturl.at", "tiny.cc", "goo.gl",
    "shorte.st", "adf.ly", "bc.vc"
}

# Suspicious or high-abuse Top Level Domains
SUSPICIOUS_TLDS = {
    "xyz", "top", "click", "buzz", "work", "rest", "tk", "ml",
    "ga", "cf", "gq", "zip", "mov", "cam", "fit", "surf",
    "country", "stream", "gdn", "mom", "ninja"
}

# High-profile brands frequently impersonated
IMPERSONATED_BRANDS = [
    ("paypal", ["paypal.com"]),
    ("apple", ["apple.com", "icloud.com"]),
    ("microsoft", ["microsoft.com", "office.com", "live.com", "outlook.com"]),
    ("google", ["google.com", "gmail.com"]),
    ("amazon", ["amazon.com"]),
    ("netflix", ["netflix.com"]),
    ("chase", ["chase.com"]),
    ("bank of america", ["bankofamerica.com"]),
    ("wells fargo", ["wellsfargo.com"]),
    ("facebook", ["facebook.com", "meta.com"]),
    ("instagram", ["instagram.com"]),
    ("docusign", ["docusign.com"]),
    ("dropbox", ["dropbox.com"]),
]

# Free webmail providers
FREE_EMAIL_DOMAINS = {
    "gmail.com", "yahoo.com", "hotmail.com", "outlook.com",
    "aol.com", "mail.com", "protonmail.com", "zoho.com", "yandex.com"
}

# Regex patterns for rule detection
URL_REGEX = re.compile(
    r'(https?:\/\/[^\s<>"]+|www\.[^\s<>"]+)',
    re.IGNORECASE
)
ANCHOR_REGEX = re.compile(
    r'<a\s+(?:[^>]*?\s+)?href=["\']([^"\']*)["\'][^>]*>(.*?)<\/a>',
    re.IGNORECASE | re.DOTALL
)
IP_HOST_REGEX = re.compile(
    r'^https?:\/\/(?:[0-9]{1,3}\.){3}[0-9]{1,3}(?::[0-9]{1,5})?(?:\/.*)?$',
    re.IGNORECASE
)

# Phishing and urgency phrases with severity weighting
URGENT_PHRASES = [
    (r"\b(account (?:has been |is )?(?:suspended|locked|restricted|terminated|frozen))\b", "Critical",
     "Account Suspension Threat", "Claims account is locked or suspended to cause panic."),
    (r"\b(?:within|in|expires in)\s+(?:24|12|48|2|1)\s*(?:hours|hrs|mins|minutes)\b", "High",
     "Artificial Time Limit Pressure", "Uses tight deadlines to force rushed actions without verification."),
    (r"\b(verify your (?:identity|account|details|information|wallet)|confirm your identity)\b", "High",
     "Urgent Identity Verification Request", "Prompts immediate credential verification or identity confirmation."),
    (r"\b(unauthorized (?:access|activity|charges|transaction|login)|suspicious activity detected)\b", "High",
     "False Security Alarm", "Falsely claims unauthorized activity to induce urgent clicks."),
    (r"\b(failure to (?:respond|verify|update)|action required immediately|act now)\b", "High",
     "Coercive Action Demand", "Demands immediate action under threat of penalty or service termination."),
    (r"\b(final notice|last warning|immediate response requested)\b", "Medium",
     "Urgent Escalation Language", "Pressures the recipient with final warning phrasing."),
]

CREDENTIAL_HARVESTING_PHRASES = [
    (r"\b(?:enter|provide|update|confirm|send)\s+(?:your\s+)?(?:password|pin|passcode|passphrase)\b", "Critical",
     "Direct Password / PIN Solicitation", "Directly asks the user to provide or update account passwords."),
    (r"\b(?:social security number|ssn|tax id|national id)\b", "Critical",
     "Government Identification / SSN Request", "Requests sensitive national identification numbers."),
    (r"\b(?:credit card|debit card|cvv|security code|expiration date|card number)\b", "Critical",
     "Credit/Debit Card Data Harvesting", "Asks for financial card details or payment credentials."),
    (r"\b(?:bank account|routing number|wire transfer details|banking credentials)\b", "Critical",
     "Bank Account Details Solicitation", "Attempts to gather banking account or routing numbers."),
    (r"\b(?:seed phrase|recovery phrase|private key|crypto wallet)\b", "Critical",
     "Cryptocurrency Key Harvesting", "Requests crypto private keys or recovery seed phrases."),
]

SPAM_PROMO_PHRASES = [
    (r"\b(?:congratulations|you have won|winner|claim your prize|lottery|jackpot)\b", "Medium",
     "Fake Prize / Lottery Lure", "Claims recipient won a prize, lottery, or cash sweepstakes."),
    (r"\b(?:100% free|risk-free|guaranteed profit|exclusive deal|unbelievable discount)\b", "Low",
     "Exaggerated Marketing Cliché", "Uses promotional marketing buzzwords common in unsolicited spam."),
    (r"\b(?:make money fast|earn \$\d+ daily|passive income system|crypto investment guarantee)\b", "High",
     "Financial / Investment Get-Rich-Quick Scheme", "Promotes speculative get-rich-quick financial schemes."),
    (r"\b(?:weight loss miracle|cure|enlargement|viagra|cialis|pharmacy online)\b", "Medium",
     "Unsolicited Pharmaceutical / Health Spam", "Promotes unverified medical or dietary products."),
]


def parse_sender_header(sender_str: str):
    """Parses 'Display Name <email@domain.com>' or 'email@domain.com' into components."""
    sender_str = (sender_str or "").strip()
    match = re.search(r'<([a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,}))>', sender_str)
    if match:
        email_addr = match.group(1).lower()
        domain = match.group(2).lower()
        display_name = sender_str[:match.start()].strip().strip('"\'')
        return display_name, email_addr, domain

    match_bare = re.search(r'\b([a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,}))\b', sender_str)
    if match_bare:
        email_addr = match_bare.group(1).lower()
        domain = match_bare.group(2).lower()
        display_name = sender_str.replace(match_bare.group(0), "").strip().strip('"\'<>')
        return display_name, email_addr, domain

    return "", "", ""


def inspect_sender(sender: str) -> List[Dict[str, Any]]:
    """Analyzes the sender email address and display name for spoofing."""
    indicators = []
    if not sender:
        return indicators

    display_name, email_addr, domain = parse_sender_header(sender)
    if not email_addr or not domain:
        return indicators

    display_name_lower = display_name.lower()

    # Check for brand impersonation in display name vs actual domain
    for brand, legit_domains in IMPERSONATED_BRANDS:
        if brand in display_name_lower:
            is_legit = any(domain == legit or domain.endswith("." + legit) for legit in legit_domains)
            if not is_legit:
                if domain in FREE_EMAIL_DOMAINS:
                    indicators.append({
                        "category": "Sender Spoofing",
                        "title": f"Free Email Provider Impersonating {brand.title()}",
                        "severity": "Critical",
                        "description": f"Sender claims to be '{display_name.title()}' but sent from a free consumer email address ({email_addr}). Official organizations never use free public webmail.",
                        "evidence": sender
                    })
                else:
                    indicators.append({
                        "category": "Sender Spoofing",
                        "title": f"Mismatched Sender Domain for {brand.title()}",
                        "severity": "Critical",
                        "description": f"Sender display name implies '{brand.title()}' affiliation, but sender domain '{domain}' does not belong to authorized domains ({', '.join(legit_domains)}).",
                        "evidence": sender
                    })

    # Check for suspicious top level domains in sender
    tld = domain.split(".")[-1] if "." in domain else ""
    if tld in SUSPICIOUS_TLDS:
        indicators.append({
            "category": "Suspicious Sender",
            "title": f"Sender Domain Uses High-Risk TLD (.{tld})",
            "severity": "High",
            "description": f"Sender address '{email_addr}' comes from a high-abuse top-level domain '.{tld}'.",
            "evidence": email_addr
        })

    return indicators


def extract_urls(text: str) -> List[str]:
    """Extracts unique URLs from text content."""
    if not text:
        return []
    matches = URL_REGEX.findall(text)
    cleaned_urls = []
    for match in matches:
        url = match.strip(".,;:()[]{}'\"")
        if url.startswith("www."):
            url = "http://" + url
        if url and url not in cleaned_urls:
            cleaned_urls.append(url)
    return cleaned_urls


def inspect_url(url: str) -> List[Dict[str, Any]]:
    """Analyzes a single URL for phishing indicators."""
    indicators = []
    try:
        parsed = urlparse(url)
        hostname = (parsed.hostname or "").lower()
        path = (parsed.path or "").lower()
        query = (parsed.query or "").lower()

        # 1. IP address in hostname
        if IP_HOST_REGEX.match(url) or re.match(r'^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$', hostname):
            indicators.append({
                "category": "Suspicious URL",
                "title": "IP Address in URL",
                "severity": "Critical",
                "description": f"The URL '{url}' uses a raw numerical IP address instead of a legitimate registered domain name. This is a common phishing evasion tactic.",
                "evidence": hostname
            })

        # 2. URL Shortener
        for shortener in URL_SHORTENERS:
            if hostname == shortener or hostname.endswith("." + shortener):
                indicators.append({
                    "category": "URL Shortener",
                    "title": "Obfuscated Shortened Link",
                    "severity": "Medium",
                    "description": f"Uses URL shortening service ({shortener}) to hide the actual final destination URL.",
                    "evidence": url
                })
                break

        # 3. Suspicious TLD
        tld = hostname.split(".")[-1] if "." in hostname else ""
        if tld in SUSPICIOUS_TLDS:
            indicators.append({
                "category": "Suspicious TLD",
                "title": f"High-Risk TLD (.{tld})",
                "severity": "High",
                "description": f"The domain uses the top-level domain '.{tld}', which has a statistically high rate of malicious abuse and cybercrime.",
                "evidence": hostname
            })

        # 4. Phishing keywords in path or query
        phish_keywords = ["login", "signin", "verify", "secure", "account", "banking", "update-info", "authenticate", "confirm"]
        found_keywords = [kw for kw in phish_keywords if kw in path or kw in query]
        if found_keywords and hostname not in ["google.com", "microsoft.com", "apple.com", "github.com"]:
            indicators.append({
                "category": "Credential Target",
                "title": "Authentication Keywords in URL Path",
                "severity": "High",
                "description": f"The link target contains sensitive authentication keywords ({', '.join(found_keywords)}) on non-standard domain.",
                "evidence": url
            })

        # 5. Excessive subdomains
        subdomain_parts = hostname.split(".")
        if len(subdomain_parts) > 4:
            indicators.append({
                "category": "Domain Obfuscation",
                "title": "Excessive Subdomains",
                "severity": "Medium",
                "description": "Domain contains excessive subdomains, often configured to mimic brand names and deceive victims.",
                "evidence": hostname
            })

        # 6. Non-standard ports
        if parsed.port and parsed.port not in [80, 443]:
            indicators.append({
                "category": "Non-Standard Port",
                "title": f"Unusual Web Port (:{parsed.port})",
                "severity": "High",
                "description": f"Link connects to an abnormal network port ({parsed.port}) rather than standard HTTP/HTTPS ports.",
                "evidence": f"{hostname}:{parsed.port}"
            })

    except Exception:
        pass

    return indicators


def inspect_mismatched_anchors(html_content: str) -> List[Dict[str, Any]]:
    """Detects deceptive links where link anchor text is a URL differing from actual href."""
    indicators = []
    if not html_content:
        return indicators

    anchors = ANCHOR_REGEX.findall(html_content)
    for href, anchor_text in anchors:
        clean_text = anchor_text.strip()
        if re.match(r'^https?:\/\/|^www\.', clean_text, re.IGNORECASE):
            try:
                href_host = urlparse(href).hostname or ""
                text_host = urlparse(clean_text if clean_text.startswith("http") else "http://" + clean_text).hostname or ""

                if href_host and text_host and href_host.lower() != text_host.lower():
                    indicators.append({
                        "category": "Deceptive Hyperlink",
                        "title": "Mismatched Anchor Text & Target URL",
                        "severity": "Critical",
                        "description": f"Link text visually displays '{text_host}', but secretly redirects to '{href_host}'. This is a definitive phishing tactic.",
                        "evidence": f"Text: {clean_text} -> Href: {href}"
                    })
            except Exception:
                pass

    return indicators


def detect_indicators(subject: str = "", body: str = "", sender: str = "") -> Dict[str, Any]:
    """
    Main rule-based suspicious indicator detection engine.
    Scans email subject, sender, and body against comprehensive threat signatures.
    """
    all_indicators: List[Dict[str, Any]] = []
    full_text = f"{subject} {body}"

    # 1. Sender Analysis
    sender_indicators = inspect_sender(sender) or []
    all_indicators.extend(sender_indicators)

    # 2. HTML Deceptive Anchor Links
    anchor_indicators = inspect_mismatched_anchors(body) or []
    all_indicators.extend(anchor_indicators)

    # 3. URL Inspections
    urls = extract_urls(full_text)
    for u in urls[:10]:
        url_indicators = inspect_url(u) or []
        all_indicators.extend(url_indicators)

    # 4. Urgency & Coercive Language
    for pattern, severity, title, desc in URGENT_PHRASES:
        match = re.search(pattern, full_text, re.IGNORECASE)
        if match:
            all_indicators.append({
                "category": "Urgent Language",
                "title": title,
                "severity": severity,
                "description": desc,
                "evidence": match.group(0)
            })

    # 5. Credential & Financial Harvesting Demands
    for pattern, severity, title, desc in CREDENTIAL_HARVESTING_PHRASES:
        match = re.search(pattern, full_text, re.IGNORECASE)
        if match:
            all_indicators.append({
                "category": "Credential Harvesting",
                "title": title,
                "severity": severity,
                "description": desc,
                "evidence": match.group(0)
            })

    # 6. Spam Marketing Signals
    for pattern, severity, title, desc in SPAM_PROMO_PHRASES:
        match = re.search(pattern, full_text, re.IGNORECASE)
        if match:
            all_indicators.append({
                "category": "Spam Pattern",
                "title": title,
                "severity": severity,
                "description": desc,
                "evidence": match.group(0)
            })

    # Deduplicate indicators by title & evidence
    unique_indicators = []
    seen = set()
    for ind in all_indicators:
        key = (ind["title"], ind.get("evidence", ""))
        if key not in seen:
            seen.add(key)
            unique_indicators.append(ind)

    # Calculate Heuristic Risk Score (0 - 100)
    severity_weights = {
        "Critical": 35,
        "High": 20,
        "Medium": 10,
        "Low": 5
    }

    raw_score = sum(severity_weights.get(ind["severity"], 5) for ind in unique_indicators)
    risk_score = min(100, raw_score)

    if risk_score >= 70 or any(ind["severity"] == "Critical" for ind in unique_indicators):
        risk_level = "Critical"
    elif risk_score >= 45:
        risk_level = "High"
    elif risk_score >= 25:
        risk_level = "Medium"
    elif risk_score > 5:
        risk_level = "Low"
    else:
        risk_level = "Safe"

    return {
        "indicators": unique_indicators,
        "indicator_count": len(unique_indicators),
        "heuristic_risk_score": risk_score,
        "rule_risk_level": risk_level,
        "extracted_urls": urls
    }
