import os
import io
import json
import bcrypt
import requests
import logging
from datetime import datetime
from typing import List, Optional
from email.utils import parsedate_to_datetime
import xml.etree.ElementTree as ET
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pdfminer.high_level import extract_text
from dotenv import load_dotenv
from serpapi import GoogleSearch
from pydantic import BaseModel, EmailStr
from bson import ObjectId
from pymongo.errors import PyMongoError, ServerSelectionTimeoutError

# Assuming database.py manages your motor/mongodb connection
try:
    from . import engine, database
except ImportError:
    import engine
    import database

dotenv_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".env"))
load_dotenv(dotenv_path)

logger = logging.getLogger("nexusai")
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic model for Signup
class UserSignup(BaseModel):
    fullName: str
    age: Optional[int] = None
    email: EmailStr
    password: str
    role: str  # 'student' or 'professional'
    organization: Optional[str] = None
    metric: Optional[str] = None
    # Student / learner fields
    educationLevel: Optional[str] = None
    stream: Optional[str] = None
    institution: Optional[str] = None
    currentYear: Optional[str] = None
    technicalSkills: Optional[List[str]] = None
    nonTechnicalSkills: Optional[List[str]] = None
    skillLevel: Optional[str] = None
    interests: Optional[List[str]] = None
    learningStyle: Optional[str] = None
    targetRole: Optional[str] = None
    shortTermGoal: Optional[str] = None
    longTermGoal: Optional[str] = None
    availability: Optional[str] = None
    # Professional fields
    jobTitle: Optional[str] = None
    company: Optional[str] = None
    experienceYears: Optional[float] = None
    industry: Optional[str] = None
    tools: Optional[List[str]] = None
    certifications: Optional[List[str]] = None
    careerObjective: Optional[str] = None
    desiredRoles: Optional[List[str]] = None
    preferredIndustry: Optional[str] = None
    pastRoles: Optional[List[str]] = None
    responsibilities: Optional[List[str]] = None
    projects: Optional[List[str]] = None
    skillsToLearn: Optional[List[str]] = None
    skillsToImprove: Optional[List[str]] = None
    timeAvailable: Optional[str] = None
    relocate: Optional[bool] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class AccountInfo(BaseModel):
    fullName: str
    email: EmailStr
    password: Optional[str] = None
    mobile: Optional[str] = None

class StudentProfile(BaseModel):
    age: Optional[str] = None
    dateOfBirth: Optional[str] = None
    educationLevel: Optional[str] = None
    college: Optional[str] = None
    branch: Optional[str] = None
    yearSemester: Optional[str] = None
    cgpa: Optional[str] = None
    preferredDomain: Optional[str] = None
    skills: Optional[List[dict]] = None
    interests: Optional[List[str]] = None
    goal: Optional[str] = None

class ProfessionalProfile(BaseModel):
    jobTitle: Optional[str] = None
    company: Optional[str] = None
    experienceYears: Optional[float] = None
    industry: Optional[str] = None
    skills: Optional[List[dict]] = None
    certifications: Optional[List[dict]] = None
    highestEducation: Optional[str] = None
    specialization: Optional[str] = None
    resumeFileName: Optional[str] = None
    careerGoal: Optional[str] = None

class Preferences(BaseModel):
    preferredRoles: Optional[List[str]] = None
    preferredLocation: Optional[str] = None
    expectedSalaryRange: Optional[str] = None
    timeAvailablePerWeek: Optional[str] = None
    learningFormat: Optional[str] = None

class Assessment(BaseModel):
    type: Optional[str] = None
    score: Optional[str] = None
    notes: Optional[str] = None

class CertPlanPayload(BaseModel):
    user_id: str
    cert_id: str

class CertPlanStatusPayload(BaseModel):
    user_id: str
    cert_id: str
    status: str

class SignupPayload(BaseModel):
    account: AccountInfo
    userType: str
    student: Optional[StudentProfile] = None
    professional: Optional[ProfessionalProfile] = None
    preferences: Optional[Preferences] = None
    assessment: Optional[Assessment] = None

def fetch_market_jobs(resume_text, role="professional"):
    clean_words = engine.clean_text(resume_text).split()
    tech_stack = {'python', 'javascript', 'java', 'react', 'aws', 'data', 'cloud', 'security'}
    found = [w for w in clean_words if w in tech_stack]
    
    search_term = found[0] if found else "Software"
    
    # Dynamic Query Logic based on Role (with fallbacks)
    if role == "student":
        queries = [
            f"Junior {search_term} Developer Internship",
            f"{search_term} Internship",
            f"{search_term} Developer",
            "Software Engineer Internship"
        ]
    else:
        queries = [
            f"Senior {search_term} Engineer",
            f"{search_term} Engineer",
            f"{search_term} Developer",
            "Software Engineer"
        ]

    api_key = os.getenv("SERPAPI_KEY")

    try:
        if not api_key:
            return [], "SERPAPI_KEY not set in backend environment."

        last_error = None
        for query in queries:
            params = {
                "engine": "google_jobs",
                "q": query,
                "api_key": api_key,
                "hl": "en",
                "gl": "us"
            }
            search = GoogleSearch(params)
            results = search.get_dict()
            if results.get("error"):
                last_error = f"SerpAPI error: {results.get('error')}"
                continue
            jobs = results.get("jobs_results", [])
            if not jobs:
                last_error = "SerpAPI returned no job results."
                continue

            formatted = [
                {
                    "title": j.get("title"),
                    "company": j.get("company_name"),
                    "desc": j.get("description") or "",
                    "url": (j.get("apply_options") or [{}])[0].get("link", "#")
                }
                for j in jobs
            ]
            return formatted, None

        return [], last_error or "SerpAPI returned no job results."
    except Exception:
        logger.exception("SerpAPI request failed.")
        return [], "SerpAPI request failed."

def _load_seed_certifications():
    seed_path = os.path.join(os.path.dirname(__file__), "data", "certifications_seed.json")
    if not os.path.exists(seed_path):
        return []
    with open(seed_path, "r", encoding="utf-8-sig") as f:
        return json.load(f)

async def _ensure_certifications_seeded():
    count = await database.certifications_collection.count_documents({})
    if count > 0:
        return
    seed_data = _load_seed_certifications()
    if seed_data:
        await database.certifications_collection.insert_many(seed_data)

async def _get_certifications_catalog():
    try:
        await _ensure_certifications_seeded()
        cursor = database.certifications_collection.find({})
        certs = await cursor.to_list(length=200)
        if certs:
            return certs, True
    except (ServerSelectionTimeoutError, PyMongoError, Exception):
        pass
    return _load_seed_certifications(), False

async def _get_profile_safe(user_id: str):
    try:
        profile = await database.profiles_collection.find_one({"user_id": user_id})
        return profile, True
    except (ServerSelectionTimeoutError, PyMongoError, Exception):
        return None, False

def _normalize_topic(value):
    if not value:
        return ""
    return " ".join(str(value).strip().split())

def _extract_skills(profile):
    skills = []
    student = (profile or {}).get("student") or {}
    professional = (profile or {}).get("professional") or {}

    sources = [
        student.get("skills") or [],
        student.get("interests") or [],
        professional.get("skills") or [],
        professional.get("certifications") or []
    ]

    for source in sources:
        for entry in source:
            if isinstance(entry, dict):
                value = entry.get("name") or entry.get("title")
            else:
                value = entry
            normalized = _normalize_topic(value)
            if normalized:
                skills.append(normalized)

    unique_skills = []
    seen = set()
    for skill in skills:
        key = skill.lower()
        if key in seen:
            continue
        seen.add(key)
        unique_skills.append(skill)
    return unique_skills

def _extract_missing_skills(profile, missing_skills_param):
    if missing_skills_param:
        return [s.strip() for s in missing_skills_param.split(",") if s.strip()]

    assessment = (profile or {}).get("assessment", {}) or {}
    notes = assessment.get("notes")
    if isinstance(notes, list):
        return [str(n).strip() for n in notes if str(n).strip()]
    if isinstance(notes, str) and notes.strip():
        return [s.strip() for s in notes.split(",") if s.strip()]

    return []

def _extract_target_role(profile):
    student = (profile or {}).get("student") or {}
    professional = (profile or {}).get("professional") or {}
    preferences = (profile or {}).get("preferences") or {}

    return (
        professional.get("jobTitle")
        or (preferences.get("preferredRoles") or [None])[0]
        or student.get("preferredDomain")
        or student.get("goal")
        or "Career"
    )

def _level_match(user_type, level):
    level = (level or "").lower()
    if user_type == "student":
        return level in ("beginner", "intermediate")
    if user_type == "professional":
        return level in ("intermediate", "advanced")
    return False

def _role_match(target_role, role_tags):
    target = (target_role or "").lower()
    for tag in role_tags or []:
        if target in str(tag).lower() or str(tag).lower() in target:
            return True
    return False

def _compute_cert_score(cert, target_role, user_type, user_skills, missing_skills):
    skills_covered = [s.lower() for s in cert.get("skills_covered", [])]
    missing_lower = [s.lower() for s in missing_skills]
    user_skills_lower = [s.lower() for s in user_skills]
    prerequisites = [p.lower() for p in cert.get("prerequisites", [])]

    coverage_score = sum(1 for s in missing_lower if s in skills_covered)
    role_score = 2 if _role_match(target_role, cert.get("role_tags", [])) else 0
    level_match = 1 if _level_match(user_type, cert.get("level")) else 0
    prereq_penalty = -2 if any(p for p in prerequisites if p not in user_skills_lower) else 0

    score = (coverage_score * 3) + role_score + level_match + prereq_penalty

    reasons = []
    if coverage_score > 0:
        covered = [s for s in missing_skills if s.lower() in skills_covered][:5]
        reasons.append(f"Covers your gaps: {', '.join(covered)}")
    if role_score:
        reasons.append(f"Matches your goal: {target_role}")
    if level_match:
        reasons.append(f"Recommended level for a {user_type}")
    if prereq_penalty < 0:
        reasons.append("Prerequisites not fully met yet")

    return score, reasons

def _normalize_topic(value):
    if not value:
        return ""
    return " ".join(str(value).strip().split())

def _extract_topics(profile):
    topics = []
    account = (profile or {}).get("account") or {}
    student = (profile or {}).get("student") or {}
    professional = (profile or {}).get("professional") or {}
    preferences = (profile or {}).get("preferences") or {}

    candidates = [
        professional.get("jobTitle"),
        professional.get("industry"),
        professional.get("highestEducation"),
        professional.get("specialization"),
        student.get("educationLevel"),
        student.get("branch"),
        student.get("preferredDomain"),
        student.get("goal"),
        preferences.get("preferredRoles"),
        preferences.get("learningFormat"),
        preferences.get("preferredLocation"),
        preferences.get("expectedSalaryRange")
    ]

    for value in candidates:
        if isinstance(value, list):
            for item in value:
                normalized = _normalize_topic(item)
                if normalized:
                    topics.append(normalized)
        else:
            normalized = _normalize_topic(value)
            if normalized:
                topics.append(normalized)

    skill_sources = [
        student.get("skills") or [],
        student.get("interests") or [],
        professional.get("skills") or [],
        professional.get("certifications") or [],
        professional.get("desiredRoles") or [],
        professional.get("pastRoles") or [],
        professional.get("skillsToLearn") or [],
        professional.get("skillsToImprove") or []
    ]

    for source in skill_sources:
        for entry in source:
            if isinstance(entry, dict):
                normalized = _normalize_topic(entry.get("name") or entry.get("title"))
            else:
                normalized = _normalize_topic(entry)
            if normalized:
                topics.append(normalized)

    unique_topics = []
    seen = set()
    for topic in topics:
        key = topic.lower()
        if key in seen:
            continue
        seen.add(key)
        unique_topics.append(topic)

    return unique_topics

def build_learning_query(profile):
    topics = _extract_topics(profile)
    if not topics:
        return "career development ai skills roadmap"

    head = topics[:6]
    query = " ".join(head)
    return f"{query} tutorial"

def _flatten_skill_entries(entries):
    flattened = []
    for entry in entries or []:
        if isinstance(entry, dict):
            value = entry.get("name") or entry.get("title")
        else:
            value = entry
        normalized = _normalize_topic(value)
        if normalized:
            flattened.append(normalized)
    return flattened

def _detect_student_track(student, preferences, goal_override=None):
    text = " ".join([
        _normalize_topic(goal_override),
        _normalize_topic(student.get("preferredDomain")),
        _normalize_topic(student.get("goal")),
        _normalize_topic(student.get("branch")),
        _normalize_topic(student.get("educationLevel")),
        " ".join(_flatten_skill_entries(student.get("skills"))),
        " ".join(student.get("interests") or []),
        " ".join(preferences.get("preferredRoles") or [])
    ]).lower()

    if any(keyword in text for keyword in ("mba", "management", "business", "pgdm")):
        return "Management & Business"
    if any(keyword in text for keyword in ("ias", "upsc", "civil services", "ips", "ifs")):
        return "Public Service"
    if any(keyword in text for keyword in ("higher studies", "masters", "master's", "ms ", "m.tech", "mtech", "phd", "doctorate")):
        return "Higher Studies"
    if any(keyword in text for keyword in ("data", "analytics", "machine learning", "ai", "ml")):
        return "Data & AI"
    if any(keyword in text for keyword in ("web", "frontend", "backend", "full stack", "full-stack")):
        return "Web Development"
    if any(keyword in text for keyword in ("cyber", "security", "infosec")):
        return "Cybersecurity"
    if any(keyword in text for keyword in ("cloud", "devops", "aws", "azure", "gcp")):
        return "Cloud & DevOps"
    if any(keyword in text for keyword in ("mobile", "android", "ios")):
        return "Mobile Development"
    return "Software Engineering"

def _estimate_progress(student, skills_count):
    year_value = str(student.get("yearSemester") or "").lower()
    year_score = 0
    for token, score in [("1", 15), ("2", 30), ("3", 50), ("4", 70), ("final", 80)]:
        if token in year_value:
            year_score = max(year_score, score)
    return min(100, max(year_score, 20) + skills_count * 4)

def _as_list(value):
    if not value:
        return []
    if isinstance(value, list):
        return [str(v).strip() for v in value if str(v).strip()]
    return [str(value).strip()]

def _build_student_roadmap_tree(student, preferences, goal_override=None):
    education = _normalize_topic(student.get("educationLevel")) or "Current Education"
    stream = _normalize_topic(student.get("branch")) or _normalize_topic(student.get("preferredDomain")) or ""
    interests = _as_list(student.get("interests"))
    subjects = _as_list(student.get("subjects"))  # optional future field
    raw_goal = _normalize_topic(goal_override) or _normalize_topic(student.get("goal")) or "career"
    goal = raw_goal.lower()

    header = f"Current Education: {education}"
    if stream:
        header += f" | Stream: {stream}"
    if subjects:
        header += f" | Subjects: {', '.join(subjects[:6])}"
    if interests:
        header += f" | Interests: {', '.join(interests[:4])}"
    header += f" | Goal: {raw_goal}"

    def base_tree(goal_title, core_steps, branches, outcomes):
        tree = [header, "Immediate Next Steps"]
        tree.extend([f"{idx + 1}. {step}" for idx, step in enumerate(core_steps)])
        tree.append("Skill Tracks")
        for idx, branch in enumerate(branches, start=1):
            tree.append(f"{idx}. {branch['title']}")
            for sub_idx, item in enumerate(branch["items"], start=1):
                tree.append(f"{idx}.{sub_idx} {item}")
        tree.append("Final Outcomes")
        tree.extend([f"{idx + 1}. {item}" for idx, item in enumerate(outcomes)])
        return tree

    if any(token in goal for token in ("software engineer", "developer", "full stack", "backend", "frontend")):
        return base_tree(
            raw_goal,
            [
                "Strengthen programming fundamentals (DSA + OOP).",
                "Build 2-3 real projects aligned to your goal.",
                "Showcase work on GitHub + resume."
            ],
            [
                {"title": "Core Skills", "items": ["DSA in Python/Java", "Databases + SQL", "System basics"]},
                {"title": "Build Skills", "items": ["Web stack (HTML/CSS/JS)", "APIs + backend", "Deployment basics"]},
                {"title": "Career Prep", "items": ["Interview practice", "Networking + referrals", "Targeted applications"]}
            ],
            ["Internship/Entry Role offer", f"{raw_goal.title()} pathway"]
        )

    if any(token in goal for token in ("data analyst", "data scientist", "analytics", "data")):
        return base_tree(
            raw_goal,
            [
                "Learn statistics + Excel/SQL basics.",
                "Build 2 analytics projects with real datasets.",
                "Publish dashboards and case studies."
            ],
            [
                {"title": "Core Skills", "items": ["SQL + Excel", "Statistics basics", "Python for analysis"]},
                {"title": "Tools", "items": ["Power BI / Tableau", "Data cleaning", "Storytelling"]},
                {"title": "Career Prep", "items": ["Portfolio on GitHub", "Kaggle practice", "Interview prep"]}
            ],
            ["Data analyst internship/role", f"{raw_goal.title()} pathway"]
        )

    if "mba" in goal:
        return base_tree(
            raw_goal,
            [
                "Identify target programs and requirements.",
                "Build leadership + extracurricular profile.",
                "Prepare for CAT/GMAT."
            ],
            [
                {"title": "Academics", "items": ["Strong GPA", "Quant + verbal prep", "Mock tests"]},
                {"title": "Profile", "items": ["Leadership roles", "Internships", "Impact projects"]},
                {"title": "Applications", "items": ["SOP + essays", "Recommendations", "Interview prep"]}
            ],
            ["MBA admission", "Career pivot / leadership track"]
        )

    if "ias" in goal or "upsc" in goal:
        return base_tree(
            raw_goal,
            [
                "Understand UPSC syllabus + exam pattern.",
                "Build a consistent daily study plan.",
                "Start with NCERT + standard books."
            ],
            [
                {"title": "Prelims", "items": ["Polity, History, Geography", "Current affairs", "Mock tests"]},
                {"title": "Mains", "items": ["Answer writing", "Optional subject", "Essay practice"]},
                {"title": "Interview", "items": ["DAF prep", "Mock interviews", "Personality development"]}
            ],
            ["UPSC qualification", "IAS/IPS/IFS pathway"]
        )

    if goal in ("internship", "job", "placements"):
        return base_tree(
            raw_goal,
            [
                "Build core fundamentals for your stream.",
                "Choose a specialization based on interest.",
                "Start 1-2 guided projects."
            ],
            [
                {"title": "Software/Tech", "items": ["DSA", "Web Dev", "Git/GitHub"]},
                {"title": "Data/Analytics", "items": ["Statistics", "SQL", "BI tools"]},
                {"title": "Core Stream", "items": ["Domain tools", "Labs", "Capstone"]}
            ],
            ["Internship offer", "Entry-level job offer"]
        )

    if goal in ("higher studies", "masters", "phd"):
        return base_tree(
            raw_goal,
            [
                "Identify target programs and eligibility.",
                "Strengthen GPA and research/projects.",
                "Prepare for required exams."
            ],
            [
                {"title": "Masters (Tech)", "items": ["GATE/GRE prep", "Research projects", "SOP"]},
                {"title": "MBA", "items": ["CAT/GMAT prep", "Leadership + internships", "SOP"]},
                {"title": "PhD", "items": ["NET/GATE/GRE", "Publications", "Advisor fit"]}
            ],
            ["Masters admission", "PhD admission"]
        )

    return base_tree(
        raw_goal,
        [
            "Build fundamentals aligned to your stream.",
            "Choose a focus area.",
            "Complete 1 project and 1 certification."
        ],
        [
            {"title": "Industry Readiness", "items": ["Core skills + tools", "Internship prep", "Portfolio"]},
            {"title": "Higher Studies", "items": ["Exam prep", "Research/projects", "Applications"]},
            {"title": "Hybrid Path", "items": ["Industry + study balance", "Mentorship", "Career guidance"]}
        ],
        ["Job/Internship", "Higher studies admission"]
    )


def _build_goal_tree_chart(student, track, goal_override=None):
    education = _normalize_topic(student.get("educationLevel")) or "Current Education"
    stream = _normalize_topic(student.get("branch")) or _normalize_topic(student.get("preferredDomain")) or ""
    year_sem = _normalize_topic(student.get("yearSemester"))
    raw_goal = _normalize_topic(goal_override) or _normalize_topic(student.get("goal")) or track or "Career Goal"
    goal = raw_goal
    goal_lower = goal.lower()

    root_parts = [f"Present Studies: {education}"]
    if stream:
        root_parts.append(f"Stream: {stream}")
    if year_sem:
        root_parts.append(f"Current Year/Sem: {year_sem}")
    root_text = " | ".join(root_parts)

    if "mca" in goal_lower:
        stages = [
            {
                "title": "Foundation Courses",
                "nodes": [
                    "Programming Fundamentals (C/Python)",
                    "Discrete Mathematics",
                    "Data Structures Basics"
                ]
            },
            {
                "title": "Entrance & Academic Readiness",
                "nodes": [
                    "NIMCET / MCA Entrance Preparation",
                    "OOP + DBMS + Operating Systems",
                    "Computer Networks + Aptitude"
                ]
            },
            {
                "title": "Profile Building",
                "nodes": [
                    "2-3 Academic/Industry Projects",
                    "Internship or Practical Training",
                    "Portfolio + Statement of Purpose"
                ]
            }
        ]
        return {"root": root_text, "goal": "MCA Admission", "stages": stages}

    if any(token in goal_lower for token in ("software engineer", "developer", "full stack", "backend", "frontend")):
        stages = [
            {
                "title": "Core Studies",
                "nodes": [
                    "Programming + OOP",
                    "Data Structures & Algorithms",
                    "DBMS + Operating Systems"
                ]
            },
            {
                "title": "Specialization Courses",
                "nodes": [
                    "Frontend/Backend Development",
                    "APIs + System Design Basics",
                    "Testing + Version Control"
                ]
            },
            {
                "title": "Career Readiness",
                "nodes": [
                    "Real-world Projects",
                    "Internship / Open Source",
                    "Interview Preparation"
                ]
            }
        ]
        return {"root": root_text, "goal": goal.title(), "stages": stages}

    if any(token in goal_lower for token in ("data analyst", "data scientist", "analytics", "data")):
        stages = [
            {
                "title": "Core Studies",
                "nodes": [
                    "Statistics + Probability",
                    "SQL + Data Modeling",
                    "Python for Data Analysis"
                ]
            },
            {
                "title": "Tooling & Applied Learning",
                "nodes": [
                    "Power BI / Tableau",
                    "Pandas + Visualization",
                    "Machine Learning Foundations"
                ]
            },
            {
                "title": "Career Readiness",
                "nodes": [
                    "Case-study Projects",
                    "Dashboard Portfolio",
                    "Interview + Business Communication"
                ]
            }
        ]
        return {"root": root_text, "goal": goal.title(), "stages": stages}

    if any(token in goal_lower for token in ("mba", "management", "business")):
        stages = [
            {
                "title": "Academic Base",
                "nodes": [
                    "Quantitative Aptitude",
                    "Verbal Ability",
                    "Business Awareness"
                ]
            },
            {
                "title": "Exam & Application Prep",
                "nodes": [
                    "CAT / GMAT Preparation",
                    "SOP + Recommendation Letters",
                    "College Shortlisting"
                ]
            },
            {
                "title": "Profile Building",
                "nodes": [
                    "Leadership Activities",
                    "Internships / Projects",
                    "Mock Interviews"
                ]
            }
        ]
        return {"root": root_text, "goal": goal.upper(), "stages": stages}

    if any(token in goal_lower for token in ("ias", "upsc", "civil services", "ips", "ifs")):
        stages = [
            {
                "title": "Foundation Studies",
                "nodes": [
                    "NCERT Coverage",
                    "Polity + History + Geography",
                    "Current Affairs Notes"
                ]
            },
            {
                "title": "Exam Preparation",
                "nodes": [
                    "Prelims MCQ Practice",
                    "Mains Answer Writing",
                    "Optional Subject Mastery"
                ]
            },
            {
                "title": "Final Readiness",
                "nodes": [
                    "Revision Strategy",
                    "Mock Tests + Analysis",
                    "Interview Preparation"
                ]
            }
        ]
        return {"root": root_text, "goal": "UPSC Civil Services", "stages": stages}

    stages = [
        {
            "title": "Core Learning",
            "nodes": [
                "Subject Fundamentals",
                "Problem Solving Practice",
                "Communication Skills"
            ]
        },
        {
            "title": "Applied Learning",
            "nodes": [
                "Domain-specific Courses",
                "Mini Projects",
                "Certification Path"
            ]
        },
        {
            "title": "Transition to Goal",
            "nodes": [
                "Portfolio / Research Work",
                "Internship or Practical Exposure",
                "Interview / Admission Preparation"
            ]
        }
    ]
    return {"root": root_text, "goal": goal.title(), "stages": stages}


NEWS_FEEDS = [
    {
        "url": "https://news.google.com/rss/search?q=technology+innovation+when:1d&hl=en-US&gl=US&ceid=US:en",
        "topic": "Technology",
        "source_type": "news"
    },
    {
        "url": "https://news.google.com/rss/search?q=scientific+discovery+technology+when:1d&hl=en-US&gl=US&ceid=US:en",
        "topic": "Discovery",
        "source_type": "news"
    },
    {
        "url": "https://news.google.com/rss/search?q=technology+jobs+hiring+when:1d&hl=en-US&gl=US&ceid=US:en",
        "topic": "Jobs",
        "source_type": "news"
    },
    {
        "url": "https://www.wired.com/feed/rss",
        "topic": "Technology",
        "source_type": "magazine"
    },
    {
        "url": "https://www.technologyreview.com/feed/",
        "topic": "Discovery",
        "source_type": "magazine"
    },
    {
        "url": "https://news.ycombinator.com/rss",
        "topic": "Technology",
        "source_type": "magazine"
    }
]

RSS_REQUEST_HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; NexusAI-NewsFetcher/1.0; +https://nexusai.local)",
    "Accept": "application/rss+xml, application/xml;q=0.9, text/xml;q=0.8, */*;q=0.5"
}


def _parse_rss_datetime(value):
    if not value:
        return None
    try:
        return parsedate_to_datetime(value)
    except Exception:
        try:
            return datetime.fromisoformat(str(value).replace("Z", "+00:00"))
        except Exception:
            return None


def _parse_rss_items(xml_text, topic, source_type, limit=12):
    try:
        root = ET.fromstring(xml_text)
    except ET.ParseError:
        return []

    items = []
    channel = root.find("channel")
    if channel is not None:
        for item in channel.findall("item"):
            title = (item.findtext("title") or "").strip()
            link = (item.findtext("link") or "").strip()
            pub_date_raw = (item.findtext("pubDate") or "").strip()
            source = item.find("source")
            source_name = (source.text or "").strip() if source is not None and source.text else ""
            published_at = _parse_rss_datetime(pub_date_raw)

            if not title or not link:
                continue

            items.append({
                "title": title,
                "url": link,
                "topic": topic,
                "source_type": source_type,
                "source": source_name or "Unknown",
                "published_at": published_at.isoformat() if published_at else None
            })

            if len(items) >= limit:
                break

    if items:
        return items

    # Fallback for Atom feeds (used by some magazine sources).
    atom_ns = {"atom": "http://www.w3.org/2005/Atom"}
    for entry in root.findall("atom:entry", atom_ns):
        title = (entry.findtext("atom:title", default="", namespaces=atom_ns) or "").strip()
        link_node = entry.find("atom:link[@rel='alternate']", atom_ns) or entry.find("atom:link", atom_ns)
        link = (link_node.get("href") or "").strip() if link_node is not None else ""
        pub_date_raw = (
            entry.findtext("atom:updated", default="", namespaces=atom_ns)
            or entry.findtext("atom:published", default="", namespaces=atom_ns)
            or ""
        ).strip()
        source_name = (entry.findtext("atom:source/atom:title", default="", namespaces=atom_ns) or "").strip()
        published_at = _parse_rss_datetime(pub_date_raw)

        if not title or not link:
            continue

        items.append({
            "title": title,
            "url": link,
            "topic": topic,
            "source_type": source_type,
            "source": source_name or "Unknown",
            "published_at": published_at.isoformat() if published_at else None
        })

        if len(items) >= limit:
            break

    return items


def _collect_daily_news(max_items=12):
    collected = []
    per_feed_limit = max(8, min(max_items, 15))
    for feed in NEWS_FEEDS:
        try:
            response = requests.get(feed["url"], headers=RSS_REQUEST_HEADERS, timeout=10)
            if response.status_code != 200:
                continue
            collected.extend(
                _parse_rss_items(
                    response.text,
                    feed["topic"],
                    feed["source_type"],
                    limit=per_feed_limit
                )
            )
        except requests.RequestException:
            continue

    if not collected:
        return []

    deduped = []
    seen = set()
    for item in collected:
        key = f"{item['title'].lower()}|{item['url'].lower()}"
        if key in seen:
            continue
        seen.add(key)
        deduped.append(item)

    def item_sort_key(item):
        raw = item.get("published_at")
        if not raw:
            return datetime.min
        try:
            return datetime.fromisoformat(raw.replace("Z", "+00:00"))
        except ValueError:
            return datetime.min

    deduped.sort(key=item_sort_key, reverse=True)

    today_utc = datetime.utcnow().date()
    today_items = []
    for item in deduped:
        raw = item.get("published_at")
        if not raw:
            continue
        try:
            dt = datetime.fromisoformat(raw.replace("Z", "+00:00"))
        except ValueError:
            continue
        if dt.date() == today_utc:
            today_items.append(item)

    selected = today_items[:max_items]
    if len(selected) < max_items:
        for item in deduped:
            if item in selected:
                continue
            selected.append(item)
            if len(selected) >= max_items:
                break

    return selected[:max_items]

@app.post("/api/signup")
async def signup(user: UserSignup):
    # Check if user already exists
    existing = await database.users_collection.find_one({"email": user.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    # Secure password hashing
    hashed_pw = bcrypt.hashpw(user.password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    user_data = user.dict()
    user_data["password"] = hashed_pw
    
    result = await database.users_collection.insert_one(user_data)
    return {"status": "success", "role": user.role, "id": str(result.inserted_id)}

@app.post("/api/signup-full")
async def signup_full(payload: SignupPayload):
    if payload.userType not in ("student", "professional"):
        raise HTTPException(status_code=400, detail="Invalid user type")

    if not payload.account.password:
        raise HTTPException(status_code=400, detail="Password is required")

    if payload.userType == "student" and payload.student is None:
        raise HTTPException(status_code=400, detail="Student details required")

    if payload.userType == "professional" and payload.professional is None:
        raise HTTPException(status_code=400, detail="Professional details required")

    existing = await database.users_collection.find_one({"email": payload.account.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_pw = bcrypt.hashpw(payload.account.password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

    user_doc = {
        "fullName": payload.account.fullName,
        "email": payload.account.email,
        "password": hashed_pw,
        "role": payload.userType,
        "mobile": payload.account.mobile,
        "created_at": datetime.utcnow().isoformat()
    }

    user_result = await database.users_collection.insert_one(user_doc)
    user_id = str(user_result.inserted_id)

    profile_doc = payload.dict()
    if "password" in profile_doc.get("account", {}):
        profile_doc["account"].pop("password", None)
    profile_doc["user_id"] = user_id
    profile_doc["created_at"] = datetime.utcnow().isoformat()

    await database.profiles_collection.insert_one(profile_doc)

    return {"status": "success", "role": payload.userType, "id": user_id}

@app.post("/api/login")
async def login(user: UserLogin):
    try:
        existing = await database.users_collection.find_one({"email": user.email})
    except (ServerSelectionTimeoutError, PyMongoError):
        raise HTTPException(status_code=503, detail="Database unavailable.")
    if not existing:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    stored_pw = existing.get("password", "")
    if not stored_pw:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    if not bcrypt.checkpw(user.password.encode('utf-8'), stored_pw.encode('utf-8')):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    return {
        "status": "success",
        "role": existing.get("role"),
        "id": str(existing.get("_id")),
        "fullName": existing.get("fullName"),
        "email": existing.get("email"),
    }

@app.get("/api/profile/{user_id}")
async def get_profile(user_id: str):
    profile = await database.profiles_collection.find_one({"user_id": user_id})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    profile["_id"] = str(profile["_id"])
    return profile

@app.put("/api/profile/{user_id}")
async def update_profile(user_id: str, payload: SignupPayload):
    if payload.userType not in ("student", "professional"):
        raise HTTPException(status_code=400, detail="Invalid user type")

    profile_doc = payload.dict()
    if "password" in profile_doc.get("account", {}):
        profile_doc["account"].pop("password", None)
    profile_doc["user_id"] = user_id
    profile_doc["updated_at"] = datetime.utcnow().isoformat()

    await database.profiles_collection.update_one(
        {"user_id": user_id},
        {"$set": profile_doc},
        upsert=True
    )

    if payload.account and payload.account.fullName:
        try:
            await database.users_collection.update_one(
                {"_id": ObjectId(user_id)},
                {"$set": {"fullName": payload.account.fullName, "mobile": payload.account.mobile}}
            )
        except Exception:
            pass

    return {"status": "success"}

@app.get("/api/certifications/recommendations")
async def get_cert_recommendations(user_id: str, missing_skills: Optional[str] = None):
    profile, db_ok = await _get_profile_safe(user_id)
    if db_ok and not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    user_type = (profile or {}).get("userType", "professional")
    target_role = _extract_target_role(profile or {})
    user_skills = _extract_skills(profile or {})
    missing = _extract_missing_skills(profile, missing_skills)

    certifications, _ = await _get_certifications_catalog()
    if not certifications:
        raise HTTPException(status_code=500, detail="Certifications dataset is empty.")

    scored = []
    for cert in certifications:
        score, reasons = _compute_cert_score(cert, target_role, user_type, user_skills, missing)
        scored.append({
            "cert": cert,
            "score": score,
            "reasons": reasons
        })

    scored.sort(key=lambda x: x["score"], reverse=True)
    top = scored[:10]

    response_items = []
    for item in top:
        cert = item["cert"]
        cert["_id"] = str(cert.get("_id", ""))
        response_items.append({
            "certification": cert,
            "score": item["score"],
            "reasons": item["reasons"]
        })

    return {
        "status": "success",
        "target_role": target_role,
        "user_type": user_type,
        "missing_skills": missing,
        "recommendations": response_items
    }

@app.post("/api/certifications/plan")
async def add_cert_to_plan(payload: CertPlanPayload):
    try:
        await _ensure_certifications_seeded()
    except Exception:
        raise HTTPException(status_code=503, detail="Database unavailable. Certification plans require MongoDB.")
    cert = await database.certifications_collection.find_one({"cert_id": payload.cert_id})
    if not cert:
        raise HTTPException(status_code=404, detail="Certification not found")

    existing = await database.cert_plans_collection.find_one({
        "user_id": payload.user_id,
        "cert_id": payload.cert_id
    })
    if existing:
        return {"status": "exists"}

    await database.cert_plans_collection.insert_one({
        "user_id": payload.user_id,
        "cert_id": payload.cert_id,
        "status": "not_started",
        "added_at": datetime.utcnow().isoformat(),
        "completed_at": None,
        "notes": ""
    })
    return {"status": "success"}

@app.patch("/api/certifications/plan/status")
async def update_cert_plan_status(payload: CertPlanStatusPayload):
    try:
        await database.cert_plans_collection.find_one({"_id": {"$exists": True}}, {"_id": 1})
    except Exception:
        raise HTTPException(status_code=503, detail="Database unavailable. Certification plans require MongoDB.")
    status = payload.status
    if status not in ("not_started", "in_progress", "completed"):
        raise HTTPException(status_code=400, detail="Invalid status")

    update_doc = {"status": status}
    if status == "completed":
        update_doc["completed_at"] = datetime.utcnow().isoformat()
    else:
        update_doc["completed_at"] = None

    await database.cert_plans_collection.update_one(
        {"user_id": payload.user_id, "cert_id": payload.cert_id},
        {"$set": update_doc},
        upsert=True
    )
    return {"status": "success"}

@app.get("/api/certifications/plan")
async def get_cert_plan(user_id: str):
    try:
        await _ensure_certifications_seeded()
    except Exception:
        # Allow UI to render without breaking when DB is offline.
        return {"status": "success", "plan": []}

    plan_items = await database.cert_plans_collection.find({"user_id": user_id}).to_list(length=200)
    cert_ids = [item["cert_id"] for item in plan_items]

    certs = await database.certifications_collection.find({"cert_id": {"$in": cert_ids}}).to_list(length=200)
    cert_map = {c["cert_id"]: c for c in certs}

    response = []
    for item in plan_items:
        cert = cert_map.get(item["cert_id"])
        if cert:
            cert["_id"] = str(cert.get("_id", ""))
        response.append({
            "certification": cert,
            "status": item.get("status"),
            "added_at": item.get("added_at"),
            "completed_at": item.get("completed_at"),
            "notes": item.get("notes")
        })

    return {"status": "success", "plan": response}

@app.get("/api/youtube/recommendations/{user_id}")
async def youtube_recommendations(user_id: str):
    api_key = os.getenv("YOUTUBE_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="YouTube API key is not configured.")

    profile, db_ok = await _get_profile_safe(user_id)
    if db_ok and not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    query = build_learning_query(profile or {})
    videos = _search_youtube_videos(query=query, api_key=api_key, max_results=24)

    return {"status": "success", "query": query, "videos": videos}


def _search_youtube_videos(query: str, api_key: str, max_results: int = 24):
    params = {
        "part": "snippet",
        "q": query,
        "type": "video",
        "maxResults": max(1, min(max_results, 50)),
        "key": api_key
    }

    try:
        response = requests.get("https://www.googleapis.com/youtube/v3/search", params=params, timeout=15)
        data = response.json() if response.headers.get("content-type", "").startswith("application/json") else {}
    except requests.RequestException:
        raise HTTPException(status_code=502, detail="YouTube service unavailable.")

    if response.status_code != 200:
        message = (
            (data.get("error") or {}).get("message")
            or data.get("message")
            or "YouTube service unavailable."
        )
        raise HTTPException(status_code=502, detail=message)

    videos = []
    for item in data.get("items", []):
        snippet = item.get("snippet", {})
        video_id = item.get("id", {}).get("videoId")
        if not video_id:
            continue
        videos.append({
            "id": video_id,
            "title": snippet.get("title"),
            "channel": snippet.get("channelTitle"),
            "description": snippet.get("description"),
            "thumbnail": snippet.get("thumbnails", {}).get("high", {}).get("url"),
            "url": f"https://www.youtube.com/watch?v={video_id}"
        })

    return videos


@app.get("/api/youtube/search")
async def youtube_search(query: str, max_items: int = 24):
    api_key = os.getenv("YOUTUBE_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="YouTube API key is not configured.")

    normalized_query = (query or "").strip()
    if not normalized_query:
        raise HTTPException(status_code=400, detail="Query is required.")

    videos = _search_youtube_videos(query=normalized_query, api_key=api_key, max_results=max_items)
    return {"status": "success", "query": normalized_query, "videos": videos}

@app.get("/api/roadmap/{user_id}")
async def get_student_roadmap(user_id: str, goal: Optional[str] = None):
    profile, db_ok = await _get_profile_safe(user_id)
    if db_ok and not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    student = (profile or {}).get("student") or {}
    preferences = (profile or {}).get("preferences") or {}
    if goal:
        student = {**student, "goal": goal}
    skills = _flatten_skill_entries(student.get("skills"))
    interests = student.get("interests") or []
    requested_goal = _normalize_topic(goal) or _normalize_topic(student.get("goal"))
    track = _detect_student_track(student, preferences, goal_override=requested_goal)
    progress = _estimate_progress(student, len(skills))

    focus_areas = []
    if track == "Data & AI":
        focus_areas = ["Python", "Statistics", "ML Fundamentals", "Data Visualization"]
    elif track == "Web Development":
        focus_areas = ["HTML/CSS", "JavaScript", "React", "APIs"]
    elif track == "Cybersecurity":
        focus_areas = ["Networking", "Linux", "Security Basics", "CTFs"]
    elif track == "Cloud & DevOps":
        focus_areas = ["Linux", "Cloud Basics", "CI/CD", "Containers"]
    elif track == "Mobile Development":
        focus_areas = ["App Basics", "UI Design", "APIs", "Testing"]
    elif track == "Management & Business":
        focus_areas = ["Aptitude & Quant", "Communication", "Leadership", "Business Fundamentals"]
    elif track == "Public Service":
        focus_areas = ["NCERT Foundation", "Current Affairs", "Answer Writing", "Mock Tests"]
    elif track == "Higher Studies":
        focus_areas = ["Exam Strategy", "Research Profile", "SOP/LOR", "Application Planning"]
    else:
        focus_areas = ["Programming", "Data Structures", "Projects", "Interview Prep"]

    summary = (
        f"Based on your profile, this roadmap is tailored for {requested_goal}."
        if requested_goal
        else "Based on your profile, this roadmap is tailored to your current interests."
    )

    return {
        "status": "success",
        "track": track,
        "summary": summary,
        "progress": progress,
        "focus_areas": focus_areas,
        "skills_detected": skills[:10],
        "interests": interests[:6],
        "tree": _build_student_roadmap_tree(student, preferences, goal_override=goal),
        "goal_tree": _build_goal_tree_chart(student, track, goal_override=goal)
    }


@app.get("/api/news/daily")
async def get_daily_news(max_items: int = 12):
    max_items = max(4, min(max_items, 30))
    items = _collect_daily_news(max_items=max_items)

    if not items:
        raise HTTPException(status_code=503, detail="News service is currently unavailable.")

    return {
        "status": "success",
        "generated_at": datetime.utcnow().isoformat() + "Z",
        "items": items
    }

@app.post("/api/auto-match")
async def auto_match(file: UploadFile = File(...), role: str = "professional"):
    content = await file.read()
    resume_raw = extract_text(io.BytesIO(content))
    
    # Fetch jobs based on the user's role
    live_jobs, market_error = fetch_market_jobs(resume_raw, role)

    if not live_jobs:
        raise HTTPException(status_code=503, detail=market_error or "Market data unavailable.")

    ranked = engine.get_recommendations_v3(resume_raw, live_jobs)
    processed_matches = []
    
    for job in ranked[:10]:
        analysis = engine.analyze_professional_pillars(resume_raw, job['description'])
        processed_matches.append({
            "match_score": job['score'], 
            "job_title": job['title'],
            "company": job['company'],
            "apply_link": job['url'],
            "description": job.get("description") or job.get("desc") or "",
            "details": analysis
        })

    return {"status": "success", "matches": processed_matches}
