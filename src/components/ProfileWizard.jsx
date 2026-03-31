import React, { useEffect, useMemo, useState } from 'react';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEFAULT_DATA = {
    account: {
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        mobile: ''
    },
    userType: '',
    student: {
        age: '',
        dateOfBirth: '',
        educationLevel: '',
        college: '',
        branch: '',
        yearSemester: '',
        cgpa: '',
        preferredDomain: '',
        skills: [],
        interests: [],
        goal: ''
    },
    professional: {
        jobTitle: '',
        company: '',
        experienceYears: '',
        industry: '',
        skills: [],
        certifications: [],
        highestEducation: '',
        specialization: '',
        resumeFileName: '',
        careerGoal: ''
    },
    preferences: {
        preferredRoles: [],
        preferredLocation: '',
        expectedSalaryRange: '',
        timeAvailablePerWeek: '',
        learningFormat: ''
    },
    assessment: {
        type: 'self-rating',
        score: '',
        notes: ''
    }
};

function mergeDefaults(base, incoming) {
    if (!incoming) return base;
    const merged = { ...base };
    Object.keys(base).forEach((key) => {
        if (typeof base[key] === 'object' && base[key] !== null && !Array.isArray(base[key])) {
            merged[key] = { ...base[key], ...(incoming[key] || {}) };
        } else {
            merged[key] = incoming[key] ?? base[key];
        }
    });
    return merged;
}

function TagInput({ label, values, onChange, placeholder }) {
    const [input, setInput] = useState('');

    const addTag = () => {
        const value = input.trim();
        if (!value) return;
        if (values.includes(value)) return;
        onChange([...values, value]);
        setInput('');
    };

    return (
        <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">{label}</label>
            <div className="flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            addTag();
                        }
                    }}
                    placeholder={placeholder}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-900"
                />
                <button type="button" onClick={addTag} className="px-3 py-2 rounded-lg bg-slate-900 text-white text-sm">
                    Add
                </button>
            </div>
            <div className="flex flex-wrap gap-2">
                {values.map((tag, idx) => (
                    <span key={idx} className="px-2 py-1 rounded-full bg-slate-100 text-xs text-slate-700">
                        {tag}
                        <button
                            type="button"
                            onClick={() => onChange(values.filter((v) => v !== tag))}
                            className="ml-2 text-slate-400 hover:text-slate-700"
                        >
                            ×
                        </button>
                    </span>
                ))}
            </div>
        </div>
    );
}

function SkillList({ label, values, onChange }) {
    const [name, setName] = useState('');
    const [level, setLevel] = useState('beginner');

    const addSkill = () => {
        const trimmed = name.trim();
        if (!trimmed) return;
        onChange([...values, { name: trimmed, level }]);
        setName('');
        setLevel('beginner');
    };

    return (
        <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">{label}</label>
            <div className="flex gap-2">
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Skill name"
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-900"
                />
                <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-900"
                >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                </select>
                <button type="button" onClick={addSkill} className="px-3 py-2 rounded-lg bg-slate-900 text-white text-sm">
                    Add
                </button>
            </div>
            <div className="flex flex-wrap gap-2">
                {values.map((skill, idx) => (
                    <span key={`${skill.name}-${idx}`} className="px-2 py-1 rounded-full bg-slate-100 text-xs text-slate-700">
                        {skill.name} ({skill.level})
                        <button
                            type="button"
                            onClick={() => onChange(values.filter((_, i) => i !== idx))}
                            className="ml-2 text-slate-400 hover:text-slate-700"
                        >
                            ×
                        </button>
                    </span>
                ))}
            </div>
        </div>
    );
}

function CertificationList({ values, onChange }) {
    const [name, setName] = useState('');
    const [platform, setPlatform] = useState('');
    const [year, setYear] = useState('');

    const addCert = () => {
        const trimmed = name.trim();
        if (!trimmed) return;
        onChange([...values, { name: trimmed, platform: platform.trim(), year: year.trim() }]);
        setName('');
        setPlatform('');
        setYear('');
    };

    return (
        <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">Certifications</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Certificate name"
                    className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-900"
                />
                <input
                    type="text"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    placeholder="Platform"
                    className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-900"
                />
                <input
                    type="text"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="Year"
                    className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-900"
                />
            </div>
            <button type="button" onClick={addCert} className="px-3 py-2 rounded-lg bg-slate-900 text-white text-sm">
                Add Certification
            </button>
            <div className="space-y-2">
                {values.map((cert, idx) => (
                    <div key={`${cert.name}-${idx}`} className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-lg text-sm text-slate-700">
                        <span>
                            {cert.name} {cert.platform ? `(${cert.platform})` : ''} {cert.year ? `- ${cert.year}` : ''}
                        </span>
                        <button
                            type="button"
                            onClick={() => onChange(values.filter((_, i) => i !== idx))}
                            className="text-slate-400 hover:text-slate-700"
                        >
                            Remove
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function ProfileWizard({ mode = 'signup', initialData, onSubmit, onCancel }) {
    const [step, setStep] = useState(1);
    const [data, setData] = useState(() => mergeDefaults(DEFAULT_DATA, initialData));
    const [error, setError] = useState('');

    useEffect(() => {
        if (mode !== 'signup') return;
        localStorage.removeItem('nexusai.signupDraft');
    }, [mode]);

    const updateField = (section, field, value) => {
        setData((prev) => ({
            ...prev,
            [section]: {
                ...prev[section],
                [field]: value
            }
        }));
    };

    const totalSteps = useMemo(() => 6, []);

    const validateStep = () => {
        if (step === 1) {
            if (!data.account.fullName.trim()) return 'Full name is required.';
            if (!EMAIL_RE.test(data.account.email)) return 'Valid email is required.';
            if (mode === 'signup') {
                if (!data.account.password || data.account.password.length < 8) {
                    return 'Password must be at least 8 characters.';
                }
                if (data.account.password !== data.account.confirmPassword) {
                    return 'Passwords do not match.';
                }
            }
        }
        if (step === 2 && !data.userType) {
            return 'Please choose a user type.';
        }
        return '';
    };

    const nextStep = () => {
        const validation = validateStep();
        if (validation) {
            setError(validation);
            return;
        }
        setError('');
        setStep((prev) => Math.min(prev + 1, totalSteps));
    };

    const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));

    const handleSubmit = async () => {
        setError('');
        try {
            await onSubmit?.(data);
            if (mode === 'signup') {
                localStorage.removeItem('nexusai.signupDraft');
            }
        } catch (err) {
            setError(err.message || 'Submission failed.');
        }
    };

    return (
        <div className="glass-premium p-8 rounded-3xl shadow-2xl w-full max-w-4xl relative z-10 text-slate-900">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-800">
                    {mode === 'signup' ? 'Create Your Account' : 'Edit Profile'}
                </h2>
                <span className="text-sm text-slate-500">Step {step} of {totalSteps}</span>
            </div>

            {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

            {step === 1 && (
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name</label>
                        <input
                            type="text"
                            value={data.account.fullName}
                            onChange={(e) => updateField('account', 'fullName', e.target.value)}
                            autoComplete="off"
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
                        <input
                            type="email"
                            value={data.account.email}
                            onChange={(e) => updateField('account', 'email', e.target.value)}
                            disabled={mode === 'edit'}
                            autoComplete="off"
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white disabled:bg-slate-100"
                        />
                    </div>
                    {mode === 'signup' && (
                        <>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Password</label>
                                <input
                                    type="password"
                                    value={data.account.password}
                                    onChange={(e) => updateField('account', 'password', e.target.value)}
                                    autoComplete="new-password"
                                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Confirm Password</label>
                                <input
                                    type="password"
                                    value={data.account.confirmPassword}
                                    onChange={(e) => updateField('account', 'confirmPassword', e.target.value)}
                                    autoComplete="new-password"
                                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                                />
                            </div>
                        </>
                    )}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Mobile (optional)</label>
                        <input
                            type="tel"
                            value={data.account.mobile}
                            onChange={(e) => updateField('account', 'mobile', e.target.value)}
                            autoComplete="off"
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                        />
                    </div>
                </div>
            )}

            {step === 2 && (
                <div className="space-y-4">
                    <label className="block text-sm font-semibold text-slate-700">Choose User Type</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {['student', 'professional'].map((type) => (
                            <button
                                key={type}
                                type="button"
                                onClick={() => {
                                    setData((prev) => ({ ...prev, userType: type }));
                                    setError('');
                                }}
                                className={`p-4 rounded-xl border text-left transition-all ${
                                    data.userType === type
                                        ? 'border-primary-turquoise bg-primary-turquoise/10'
                                        : 'border-slate-200 bg-white hover:border-primary-turquoise/40'
                                }`}
                            >
                                <p className="font-semibold capitalize">{type === 'student' ? 'Student/Learner' : 'Professional'}</p>
                                <p className="text-xs text-slate-500">Select this if you are a {type}.</p>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {step === 3 && data.userType === 'student' && (
                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Age / Date of Birth</label>
                            <input
                                type="text"
                                value={data.student.age || data.student.dateOfBirth}
                                onChange={(e) => {
                                    updateField('student', 'age', e.target.value);
                                    updateField('student', 'dateOfBirth', e.target.value);
                                }}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Education Level</label>
                            <select
                                value={data.student.educationLevel}
                                onChange={(e) => updateField('student', 'educationLevel', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                            >
                                <option value="">Select</option>
                                <option value="PUC">PUC</option>
                                <option value="Diploma">Diploma</option>
                                <option value="UG">UG</option>
                                <option value="PG">PG</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">College/University</label>
                            <input
                                type="text"
                                value={data.student.college}
                                onChange={(e) => updateField('student', 'college', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Branch/Specialization</label>
                            <input
                                type="text"
                                value={data.student.branch}
                                onChange={(e) => updateField('student', 'branch', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Year/Semester</label>
                            <input
                                type="text"
                                value={data.student.yearSemester}
                                onChange={(e) => updateField('student', 'yearSemester', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">CGPA/Percentage (optional)</label>
                            <input
                                type="text"
                                value={data.student.cgpa}
                                onChange={(e) => updateField('student', 'cgpa', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Preferred Career Domain</label>
                        <input
                            type="text"
                            value={data.student.preferredDomain}
                            onChange={(e) => updateField('student', 'preferredDomain', e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                        />
                    </div>
                    <SkillList
                        label="Skills (with proficiency)"
                        values={data.student.skills}
                        onChange={(values) => updateField('student', 'skills', values)}
                    />
                    <TagInput
                        label="Interests"
                        values={data.student.interests}
                        onChange={(values) => updateField('student', 'interests', values)}
                        placeholder="Add interest"
                    />
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Goal</label>
                        <select
                            value={data.student.goal}
                            onChange={(e) => updateField('student', 'goal', e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                        >
                            <option value="">Select</option>
                            <option value="internship">Internship</option>
                            <option value="job">Job</option>
                            <option value="higher-studies">Higher studies</option>
                        </select>
                    </div>
                </div>
            )}

            {step === 3 && data.userType === 'professional' && (
                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Current Job Title</label>
                            <input
                                type="text"
                                value={data.professional.jobTitle}
                                onChange={(e) => updateField('professional', 'jobTitle', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Company (optional)</label>
                            <input
                                type="text"
                                value={data.professional.company}
                                onChange={(e) => updateField('professional', 'company', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Total Experience (years)</label>
                            <input
                                type="number"
                                value={data.professional.experienceYears}
                                onChange={(e) => updateField('professional', 'experienceYears', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Domain/Industry</label>
                            <input
                                type="text"
                                value={data.professional.industry}
                                onChange={(e) => updateField('professional', 'industry', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                            />
                        </div>
                    </div>
                    <SkillList
                        label="Skills (with proficiency)"
                        values={data.professional.skills}
                        onChange={(values) => updateField('professional', 'skills', values)}
                    />
                    <CertificationList
                        values={data.professional.certifications}
                        onChange={(values) => updateField('professional', 'certifications', values)}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Highest Education</label>
                            <select
                                value={data.professional.highestEducation}
                                onChange={(e) => updateField('professional', 'highestEducation', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                            >
                                <option value="">Select</option>
                                <option value="UG">UG</option>
                                <option value="PG">PG</option>
                                <option value="PhD">PhD</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Specialization</label>
                            <input
                                type="text"
                                value={data.professional.specialization}
                                onChange={(e) => updateField('professional', 'specialization', e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Resume Upload (optional)</label>
                        <input
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={(e) => updateField('professional', 'resumeFileName', e.target.files?.[0]?.name || '')}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                        />
                        {data.professional.resumeFileName && (
                            <p className="text-xs text-slate-500 mt-1">Selected: {data.professional.resumeFileName}</p>
                        )}
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Career Goal</label>
                        <select
                            value={data.professional.careerGoal}
                            onChange={(e) => updateField('professional', 'careerGoal', e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                        >
                            <option value="">Select</option>
                            <option value="switch-role">Switch role</option>
                            <option value="promotion">Promotion</option>
                            <option value="new-domain">New domain</option>
                        </select>
                    </div>
                </div>
            )}

            {step === 4 && (
                <div className="space-y-4">
                    <TagInput
                        label="Preferred Roles"
                        values={data.preferences.preferredRoles}
                        onChange={(values) => updateField('preferences', 'preferredRoles', values)}
                        placeholder="Add preferred role"
                    />
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Preferred Location</label>
                        <input
                            type="text"
                            value={data.preferences.preferredLocation}
                            onChange={(e) => updateField('preferences', 'preferredLocation', e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Expected Salary Range (optional)</label>
                        <input
                            type="text"
                            value={data.preferences.expectedSalaryRange}
                            onChange={(e) => updateField('preferences', 'expectedSalaryRange', e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Time Available for Learning per Week</label>
                        <input
                            type="text"
                            value={data.preferences.timeAvailablePerWeek}
                            onChange={(e) => updateField('preferences', 'timeAvailablePerWeek', e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Preferred Learning Format</label>
                        <select
                            value={data.preferences.learningFormat}
                            onChange={(e) => updateField('preferences', 'learningFormat', e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                        >
                            <option value="">Select</option>
                            <option value="videos">Videos</option>
                            <option value="courses">Courses</option>
                            <option value="projects">Projects</option>
                        </select>
                    </div>
                </div>
            )}

            {step === 5 && (
                <div className="space-y-4">
                    <p className="text-sm text-slate-600">
                        Quick skill assessment helps us personalize recommendations. You can skip this step.
                    </p>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Self Rating (1-10)</label>
                        <input
                            type="number"
                            min="1"
                            max="10"
                            value={data.assessment.score}
                            onChange={(e) => updateField('assessment', 'score', e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Notes</label>
                        <textarea
                            rows="3"
                            value={data.assessment.notes}
                            onChange={(e) => updateField('assessment', 'notes', e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                        />
                    </div>
                </div>
            )}

            {step === 6 && (
                <div className="space-y-4">
                    <p className="text-sm text-slate-600">Review your information before submitting.</p>
                    <pre className="bg-slate-50 p-4 rounded-lg text-xs text-slate-700 overflow-x-auto">
                        {JSON.stringify(data, null, 2)}
                    </pre>
                </div>
            )}

            <div className="flex items-center justify-between mt-8">
                <div className="flex gap-2">
                    {step > 1 && (
                        <button type="button" onClick={prevStep} className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700">
                            Back
                        </button>
                    )}
                    {onCancel && (
                        <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700">
                            Cancel
                        </button>
                    )}
                </div>
                {step < totalSteps ? (
                    <button type="button" onClick={nextStep} className="px-4 py-2 rounded-lg bg-slate-900 text-white">
                        Next
                    </button>
                ) : (
                    <button type="button" onClick={handleSubmit} className="px-4 py-2 rounded-lg bg-primary-turquoise text-white">
                        {mode === 'signup' ? 'Submit & Create Account' : 'Save Changes'}
                    </button>
                )}
            </div>
        </div>
    );
}
