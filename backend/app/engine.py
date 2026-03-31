from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import re
import numpy as np

def clean_text(text):
    if not text: return ""
    # Maintain tech-specific characters like # and +
    text = re.sub(r'[^a-zA-Z0-9\s#+.]', ' ', text.lower())
    return " ".join(text.split())

def boost_score(raw_score):
    """Lifts TF-IDF scores into professional 80% ranges."""
    if raw_score <= 0: return 0.0
    # Add a 50% floor and logarithmic lift to meet the 80% requirement
    lifted = 50 + (np.log1p(raw_score) * 10)
    return round(min(98.0, lifted), 2)

def analyze_professional_pillars(resume_text, jd_text):
    resume_clean = clean_text(resume_text)
    jd_clean = clean_text(jd_text)
    
    pillars = {
        "Technical Skills": ['python', 'react', 'node', 'sql', 'aws', 'docker', 'kubernetes', 'java', 'javascript', 'typescript', 'cloud', 'devops', 'system design', 'mongodb', 'nosql'],
        "Education": ['btech', 'mtech', 'mba', 'phd', 'degree', 'master', 'bachelor', 'graduate', 'mca', 'bca', 'engineering'],
        "Leadership & Experience": ['manager', 'lead', 'director', 'internship', 'worked', 'managed', 'strategic', 'senior', 'agile', 'scrum', 'junior'],
        "Certifications": ['certified', 'certification', 'pmp', 'azure', 'aws certified', 'coursera', 'google']
    }
    
    scores = {}
    gaps = {}
    matches = {} 
    
    for category, keywords in pillars.items():
        jd_words = {w for w in jd_clean.split() if w in keywords}
        resume_words = {w for w in resume_clean.split() if w in keywords}
        
        if not jd_words:
            scores[category] = 100.0
            gaps[category] = []
            matches[category] = []
        else:
            found_words = jd_words.intersection(resume_words)
            match_count = len(found_words)
            
            # 70% floor if any match found within the pillar
            if match_count > 0:
                base = 70.0 
                extra = (match_count / len(jd_words)) * 28.0
                scores[category] = round(base + extra, 2)
            else:
                scores[category] = 0.0
                
            gaps[category] = list(jd_words - resume_words)
            matches[category] = list(found_words)
            
    return {
        "category_scores": scores, 
        "category_gaps": gaps, 
        "category_matches": matches,
        "jd_raw": jd_text # Passed to frontend for formatting
    }

def get_recommendations_v3(resume_text, job_list):
    resume_clean = clean_text(resume_text)
    job_descs = [clean_text(job.get('desc', '')) for job in job_list]
    corpus = [resume_clean] + job_descs
    vec = TfidfVectorizer(stop_words='english', ngram_range=(1, 2))
    matrix = vec.fit_transform(corpus)
    raw_similarities = cosine_similarity(matrix[0:1], matrix[1:])[0]
    
    ranked = []
    for i, score in enumerate(raw_similarities):
        # Apply the power boost logic here
        final_score = boost_score(score * 100)
        ranked.append({
            "title": job_list[i].get('title'),
            "company": job_list[i].get('company'),
            "score": final_score,
            "url": job_list[i].get('url'),
            "description": job_list[i].get('desc')
        })
    return sorted(ranked, key=lambda x: x['score'], reverse=True)