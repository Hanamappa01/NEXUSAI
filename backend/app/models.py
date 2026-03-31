from typing import List, Optional
from pydantic import BaseModel, EmailStr

class UserBase(BaseModel):
    fullName: str
    age: Optional[int] = None
    email: EmailStr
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

class UserCreate(UserBase):
    password: str # This will be hashed before saving
