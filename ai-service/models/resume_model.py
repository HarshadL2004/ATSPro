
import fitz
import spacy
import re
from collections import Counter
import json
from fuzzywuzzy import fuzz
from fuzzywuzzy.process import extractOne
import math

# Load spaCy model
nlp = spacy.load("en_core_web_sm")

# Enhanced skill database with categories and variations
SKILL_CATEGORIES = {
    "programming": [
        "python", "java", "javascript", "c++", "c#", "php", "ruby", "go", "rust", "typescript",
        "scala", "kotlin", "swift", "r", "matlab", "perl", "lua", "dart", "objective-c",
        "visual basic", "cobol", "fortran", "assembly", "bash", "powershell", "groovy", "clojure",
        "elixir", "haskell", "lisp", "scheme", "prolog", "ada", "pascal", "verilog", "vhdl"
    ],
    "web": [
        "react", "angular", "vue", "node", "express", "django", "flask", "spring", "nextjs",
        "html", "css", "sass", "less", "bootstrap", "tailwind", "jquery", "ajax", "nuxt",
        "rest api", "graphql", "json", "xml", "http", "https", "websocket", "webpack", "vite"
    ],
    "database": [
        "mongodb", "mysql", "postgresql", "redis", "elasticsearch", "oracle",
        "sql server", "sqlite", "cassandra", "couchdb", "dynamodb", "firebase",
        "mariadb", "db2", "neo4j", "influxdb", "memcached", "cockroachdb", "etcd"
    ],
    "cloud": [
        "aws", "azure", "gcp", "docker", "kubernetes", "terraform", "jenkins",
        "github actions", "gitlab ci", "circleci", "travis ci", "heroku", "vercel",
        "netlify", "lambda", "ec2", "s3", "cloudformation", "ansible", "puppet", "helm",
        "openshift", "ecs", "eks", "appengine", "cloud functions"
    ],
    "data": [
        "pandas", "numpy", "scikit-learn", "tensorflow", "pytorch", "keras",
        "tableau", "power bi", "excel", "hadoop", "spark", "kafka", "airflow",
        "jupyter", "matplotlib", "seaborn", "plotly", "d3.js", "bigquery", "snowflake",
        "dbt", "sql analytics", "looker", "qlik", "microstrategy", "sas"
    ],
    "soft": [
        "leadership", "communication", "problem solving", "teamwork", "agile",
        "scrum", "kanban", "project management", "time management", "critical thinking",
        "analytical", "creative", "adaptable", "flexible", "organized", "detail-oriented",
        "mentoring", "collaboration", "negotiation", "decision making", "strategic planning"
    ]
}

# Enhanced industry keywords
INDUSTRY_KEYWORDS = {
    "tech": ["agile", "scrum", "ci/cd", "devops", "microservices", "api", "rest", "graphql"],
    "finance": ["financial analysis", "risk management", "regulatory compliance", "portfolio management"],
    "healthcare": ["hipaa", "patient care", "medical records", "clinical research", "ehr"],
    "marketing": ["seo", "sem", "social media", "content marketing", "analytics"],
    "education": ["curriculum development", "student assessment", "educational technology"],
    "consulting": ["business analysis", "requirements gathering", "stakeholder management"]
}

# ATS Criteria sections
ATS_CRITERIA = {
    "contact_info": [
        "email", "phone", "address", "linkedin", "contact", "telephone", "mobile",
        "location", "city", "state", "zip", "postal"
    ],
    "summary": [
        "professional summary", "objective", "profile", "about", "career summary",
        "personal statement", "executive summary", "career objective"
    ],
    "experience": [
        "work experience", "employment", "professional experience", "work history",
        "career history", "employment history", "job experience", "positions held"
    ],
    "education": [
        "education", "degree", "university", "college", "school", "academic",
        "bachelor", "master", "phd", "diploma", "certificate", "qualification"
    ],
    "skills": [
        "skills", "technical skills", "competencies", "abilities", "expertise",
        "proficiencies", "technologies", "tools", "languages", "frameworks"
    ],
    "certifications": [
        "certifications", "licenses", "awards", "achievements", "accreditations",
        "professional development", "training", "courses", "certificates"
    ]
}

def extract_text(path):
    """Extract text from PDF with improved cleaning"""
    try:
        doc = fitz.open(path)
        text = ""
        for page in doc:
            page_text = page.get_text()
            text += page_text + " "
        doc.close()

        # Clean up text
        text = text.strip()
        text = re.sub(r'\n+', ' ', text)
        text = re.sub(r'\s+', ' ', text)

        return text.lower()
    except Exception as e:
        raise ValueError(f"Could not extract text from PDF: {str(e)}")

def preprocess_text(text):
    """Preprocess text for analysis"""
    doc = nlp(text)
    tokens = []
    for token in doc:
        if not token.is_stop and not token.is_punct and len(token.text) > 2:
            tokens.append(token.lemma_.lower())
    return tokens, doc

def find_skills_with_fuzzy_matching(text_tokens, skill_list, threshold=80):
    """Find skills using fuzzy string matching"""
    found_skills = []
    text_str = ' '.join(text_tokens)

    for skill in skill_list:
        if skill in text_str:
            found_skills.append(skill)
            continue

        for token in text_tokens:
            if fuzz.ratio(skill, token) >= threshold:
                found_skills.append(skill)
                break

        if ' ' in skill:
            skill_words = skill.split()
            if len(skill_words) <= len(text_tokens):
                for i in range(len(text_tokens) - len(skill_words) + 1):
                    window = text_tokens[i:i+len(skill_words)]
                    window_str = ' '.join(window)
                    if fuzz.ratio(skill, window_str) >= threshold:
                        found_skills.append(skill)
                        break

    return list(set(found_skills))

def analyze_skills(text):
    """Analyze skills with fuzzy matching"""
    skills_found = {}
    total_skills = 0

    text_tokens, doc = preprocess_text(text)

    for category, skills in SKILL_CATEGORIES.items():
        found = find_skills_with_fuzzy_matching(text_tokens, skills)
        validated_skills = []
        
        for skill in found:
            skill_context = r'\b' + re.escape(skill) + r'\b'
            if re.search(skill_context, text, re.IGNORECASE):
                validated_skills.append(skill)

        skills_found[category] = validated_skills
        total_skills += len(validated_skills)

    return skills_found, total_skills

def calculate_keyword_density(text):
    """Calculate keyword density"""
    words = re.findall(r'\b\w+\b', text)
    word_count = len(words)
    if word_count == 0:
        return {}

    word_freq = Counter(words)
    important_words = []
    for category in SKILL_CATEGORIES.values():
        important_words.extend(category)

    density = {}
    for word in important_words:
        if word in word_freq:
            density[word] = (word_freq[word] / word_count) * 100

    return density

def check_ats_completeness(text):
    """Check ATS completeness"""
    completeness = {}
    total_score = 0

    for section, keywords in ATS_CRITERIA.items():
        found = False
        for keyword in keywords:
            if re.search(r'\b' + keyword + r'\b', text, re.IGNORECASE):
                found = True
                break

        completeness[section] = found
        if found:
            total_score += 1

    completeness_score = (total_score / len(ATS_CRITERIA)) * 100
    return completeness, completeness_score

def analyze_content_quality(text, doc):
    """Analyze content quality metrics"""
    scores = {}
    
    # Word count
    word_count = len([token for token in doc if not token.is_punct and not token.is_space])
    scores['word_count'] = word_count
    
    # Sentence structure
    sentences = list(doc.sents)
    if sentences:
        avg_sentence_length = sum(len(sent) for sent in sentences) / len(sentences)
        scores['avg_sentence_length'] = round(avg_sentence_length, 2)
        scores['sentence_count'] = len(sentences)
    
    # POS diversity
    pos_counts = Counter(token.pos_ for token in doc if not token.is_stop and not token.is_punct)
    total_meaningful = sum(pos_counts.values())
    if total_meaningful > 0:
        scores['noun_ratio'] = round(pos_counts.get('NOUN', 0) / total_meaningful, 3)
        scores['verb_ratio'] = round(pos_counts.get('VERB', 0) / total_meaningful, 3)
        scores['adj_ratio'] = round(pos_counts.get('ADJ', 0) / total_meaningful, 3)
    
    # Readability
    scores['readability_score'] = calculate_readability(text)
    
    return scores

def calculate_readability(text):
    """Calculate Flesch-Kincaid readability score"""
    sentences = re.split(r'[.!?]+', text)
    sentences = [s.strip() for s in sentences if s.strip()]
    
    words = text.split()
    syllables = sum(count_syllables(word) for word in words)
    
    if len(sentences) == 0 or len(words) == 0:
        return 0
    
    # Flesch-Kincaid Grade Level
    score = 0.39 * (len(words) / len(sentences)) + 11.8 * (syllables / len(words)) - 15.59
    return max(0, round(score, 2))

def count_syllables(word):
    """Count syllables in a word"""
    word = word.lower()
    vowels = 'aeiouy'
    syllable_count = 0
    previous_was_vowel = False
    
    for char in word:
        is_vowel = char in vowels
        if is_vowel and not previous_was_vowel:
            syllable_count += 1
        previous_was_vowel = is_vowel
    
    if word.endswith('e'):
        syllable_count -= 1
    if word.endswith('le') and len(word) > 2 and word[-3] not in vowels:
        syllable_count += 1
    
    return max(1, syllable_count)

def generate_improved_suggestions(skills_found, completeness, keyword_density, metrics):
    """Generate actionable improvement suggestions"""
    suggestions = []
    
    # Skill gaps
    missing_categories = [cat.replace('_', ' ').title() for cat, skills in skills_found.items() if not skills]
    if missing_categories:
        suggestions.append(f"Expand technical skills: Add expertise from {', '.join(missing_categories[:2])}")
    
    # Completeness issues
    missing_sections = [section.replace('_', ' ').title() for section, present in completeness.items() if not present]
    if missing_sections:
        suggestions.append(f"Complete resume sections: Add {', '.join(missing_sections[:2])}")
    
    # Content length
    word_count = metrics.get('word_count', 0)
    if word_count < 300:
        suggestions.append("Expand content: Aim for 300-800 words for better ATS visibility")
    elif word_count > 1000:
        suggestions.append("Reduce verbosity: Condense to 800-1000 words for clarity")
    
    # Keyword optimization
    if keyword_density:
        high_density_words = [w for w, d in list(keyword_density.items())[:5] if d > 5]
        if high_density_words:
            suggestions.append(f"Reduce keyword repetition: Use {high_density_words[0]} less frequently")
    
    # Readability
    readability = metrics.get('readability_score', 0)
    if readability > 18:
        suggestions.append("Improve readability: Use shorter sentences and simpler language")
    
    return suggestions[:4]  # Return top 4 suggestions

def analyze_resume(path):
    """Comprehensive resume analysis with accurate ATS scoring"""
    try:
        text = extract_text(path)
        
        if len(text.strip()) < 100:
            return {
                "score": 15,
                "grade": "F",
                "feedback": "Resume appears to be too short or unreadable.",
                "skills_found": {},
                "completeness": {},
                "keyword_density": {},
                "suggestions": ["Upload a complete resume PDF with substantial content"],
                "metrics": {}
            }

        doc = nlp(text)

        # Analyze all aspects
        skills_found, total_skills = analyze_skills(text)
        keyword_density = calculate_keyword_density(text)
        completeness, completeness_score = check_ats_completeness(text)
        content_quality = analyze_content_quality(text, doc)

        # IMPROVED SCORING SYSTEM (100 points total)
        
        # 1. Skills Score (0-25 points)
        skill_score = 0
        if total_skills > 0:
            base_skill_score = min(total_skills * 1.5, 12)
            categories_with_skills = sum(1 for skills in skills_found.values() if skills)
            diversity_bonus = min(categories_with_skills * 2, 10)
            depth_bonus = min(sum(max(0, len(skills) - 2) for skills in skills_found.values()), 3)
            skill_score = base_skill_score + diversity_bonus + depth_bonus
            skill_score = min(skill_score, 25)

        # 2. Completeness Score (0-20 points)
        completeness_percentage = min(completeness_score / 100 * 20, 20)

        # 3. Content Quality Score (0-25 points)
        content_score = 0
        word_count = content_quality.get('word_count', 0)
        
        # Length scoring
        if 300 <= word_count <= 800:
            content_score += 10
        elif 200 <= word_count <= 1000:
            content_score += 7
        elif word_count >= 150:
            content_score += 4
        
        # POS diversity
        noun_ratio = content_quality.get('noun_ratio', 0)
        verb_ratio = content_quality.get('verb_ratio', 0)
        
        if 0.25 <= noun_ratio <= 0.65 and 0.08 <= verb_ratio <= 0.35:
            content_score += 8
        elif noun_ratio > 0.15 and verb_ratio > 0.03:
            content_score += 5
        
        # Sentence structure
        avg_sentence_len = content_quality.get('avg_sentence_length', 0)
        if 10 <= avg_sentence_len <= 25:
            content_score += 7
        elif 5 <= avg_sentence_len <= 35:
            content_score += 4
        
        content_score = min(content_score, 25)

        # 4. Keyword Optimization Score (0-20 points)
        keyword_score = 0
        if keyword_density:
            keyword_count = len(keyword_density)
            keyword_score += min(keyword_count * 0.8, 8)
            
            densities = list(keyword_density.values())
            if densities:
                avg_density = sum(densities) / len(densities)
                max_density = max(densities)
                
                if max_density <= 5:
                    keyword_score += 6
                elif max_density <= 8:
                    keyword_score += 4
                else:
                    keyword_score += 2
                
                if 0.5 <= avg_density <= 3:
                    keyword_score += 6
                elif 0.2 <= avg_density <= 5:
                    keyword_score += 4
        
        keyword_score = min(keyword_score, 20)

        # 5. Readability Score (0-10 points)
        readability_score = 0
        readability = content_quality.get('readability_score', 0)
        
        if readability <= 12:  # Optimal readability
            readability_score = 10
        elif readability <= 15:
            readability_score = 8
        elif readability <= 18:
            readability_score = 5
        else:
            readability_score = 2

        # Calculate final score
        total_score = skill_score + completeness_percentage + content_score + keyword_score + readability_score
        total_score = max(0, min(int(round(total_score)), 100))

        # Grading system
        if total_score >= 90:
            grade = "A+"
        elif total_score >= 80:
            grade = "A"
        elif total_score >= 70:
            grade = "B+"
        elif total_score >= 60:
            grade = "B"
        elif total_score >= 50:
            grade = "C+"
        elif total_score >= 40:
            grade = "C"
        elif total_score >= 30:
            grade = "D"
        else:
            grade = "F"

        # Generate suggestions
        suggestions = generate_improved_suggestions(skills_found, completeness, keyword_density, content_quality)

        # Feedback
        feedback_parts = [f"ATS Score: {total_score}/100 ({grade})"]
        
        if total_skills > 0:
            skill_categories = sum(1 for skills in skills_found.values() if skills)
            feedback_parts.append(f"Skills: {total_skills} found in {skill_categories} categories")
        else:
            feedback_parts.append("Skills: No technical skills detected - consider adding")

        feedback_parts.append(f"Completeness: {completeness_score:.1f}% ({sum(completeness.values())}/{len(completeness)} sections)")
        feedback_parts.append(f"Content Quality: {word_count} words, {content_quality.get('sentence_count', 0)} sentences")

        if suggestions:
            feedback_parts.append(f"Top improvement: {suggestions[0]}")

        feedback = ". ".join(feedback_parts)

        return {
            "score": total_score,
            "grade": grade,
            "feedback": feedback,
            "skills_found": skills_found,
            "completeness": completeness,
            "keyword_density": dict(list(keyword_density.items())[:10]),
            "suggestions": suggestions,
            "metrics": {
                "total_skills": total_skills,
                "skill_categories": sum(1 for skills in skills_found.values() if skills),
                "completeness_percentage": round(completeness_score, 1),
                "word_count": word_count,
                "sentence_count": content_quality.get('sentence_count', 0),
                "avg_sentence_length": content_quality.get('avg_sentence_length', 0),
                "readability_score": content_quality.get('readability_score', 0),
                "skill_score": round(skill_score, 1),
                "content_score": round(content_score, 1),
                "keyword_score": round(keyword_score, 1),
                "readability_score_points": round(readability_score, 1)
            }
        }

    except Exception as e:
        return {
            "score": 0,
            "grade": "Error",
            "feedback": f"Analysis failed: {str(e)}",
            "skills_found": {},
            "completeness": {},
            "keyword_density": {},
            "suggestions": ["Ensure file is valid PDF"],
            "metrics": {}
        }
