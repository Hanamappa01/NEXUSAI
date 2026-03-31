import React, { useEffect, useMemo, useState } from 'react';
import {
    Briefcase,
    BookOpen,
    LogOut,
    Award,
    FileText,
    PlayCircle,
    Rocket
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { apiUrl } from '../api/config';
import ProfileEditor from './ProfileEditor';
import ThemeToggle from './ThemeToggle';
import CertificationsPage from './CertificationsPage';
import NewsFeedPanel from './NewsFeedPanel';

const DEFAULT_VIDEOS = [
    { title: 'Advanced Python Tutorials', query: 'advanced python tutorials' },
    { title: 'Power BI for Beginners', query: 'power bi for beginners' },
    { title: 'Cloud Computing Essentials', query: 'cloud computing essentials' }
];

const DESCRIPTION_LABELS = [
    'Title:',
    'Location:',
    'Relocation:',
    'Clearance:',
    'Job Description:',
    'Required Education/Experience:',
    'Required Skills:',
    'Technical Skills:',
    'Qualifications:',
    'Responsibilities:',
    'Preferred Qualifications:'
];

const DESCRIPTION_LABEL_REGEX = new RegExp(`(${DESCRIPTION_LABELS.map((label) => label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');

const formatJobDescription = (rawDescription) => {
    if (!rawDescription || typeof rawDescription !== 'string') return [];

    let normalized = rawDescription
        .replace(/\r?\n+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    normalized = normalized.replace(/\bJob Description\b(?!:)/gi, 'Job Description:');
    normalized = normalized.replace(/\s+(?=(Title:|Location:|Relocation:|Clearance:|Job Description:|Required Education\/Experience:|Required Skills:|Technical Skills:|Qualifications:|Responsibilities:|Preferred Qualifications:))/g, '\n');
    normalized = normalized.replace(/\s+[oO]\s+(?=[A-Z])/g, '\n• ');
    normalized = normalized.replace(/\s+[-*]\s+(?=[A-Z])/g, '\n• ');

    const lines = normalized
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

    return lines.map((line) => {
        if (line.startsWith('• ')) {
            return { type: 'bullet', content: line.slice(2).trim() };
        }

        const firstLabelMatch = line.match(DESCRIPTION_LABEL_REGEX);
        if (firstLabelMatch) {
            const label = firstLabelMatch[0];
            const content = line.replace(label, '').trim();
            return { type: 'label', label, content };
        }

        return { type: 'text', content: line };
    });
};

function JobAnalysis({ onMatches }) {
    const [file, setFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState('');

    const handleUpload = async () => {
        if (!file) return;
        setError('');
        setIsUploading(true);

        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch(apiUrl('/api/auto-match?role=professional'), {
                method: 'POST',
                body: formData
            });

            const data = await response.json();
            if (!response.ok || data?.error) throw new Error(data?.detail || data?.error || 'Upload failed');

            onMatches?.(data.matches || []);
        } catch (err) {
            setError(err.message || 'Upload failed');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
                <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="text-sm text-muted"
                />
                <button
                    type="button"
                    onClick={handleUpload}
                    disabled={!file || isUploading}
                    className="btn-primary text-sm disabled:opacity-60"
                >
                    {isUploading ? 'Analyzing...' : 'Upload Resume'}
                </button>
                <button
                    type="button"
                    onClick={handleUpload}
                    disabled={!file || isUploading}
                    className="btn-ghost text-sm disabled:opacity-60"
                >
                    Find Jobs
                </button>
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
    );
}

const ProfessionalDashboard = ({ onLogout, theme, onToggleTheme }) => {
    const [profile, setProfile] = useState(null);
    const [matches, setMatches] = useState([]);
    const [profileError, setProfileError] = useState('');
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [activePage, setActivePage] = useState('dashboard');
    const [selectedJob, setSelectedJob] = useState(null);
    const [learningVideos, setLearningVideos] = useState([]);
    const [learningQuery, setLearningQuery] = useState('');
    const [learningQueryType, setLearningQueryType] = useState('recommended');
    const [youtubeSearchQuery, setYoutubeSearchQuery] = useState('');
    const [learningError, setLearningError] = useState('');
    const [isLoadingLearning, setIsLoadingLearning] = useState(false);
    const [newsItems, setNewsItems] = useState([]);
    const [newsError, setNewsError] = useState('');
    const [isLoadingNews, setIsLoadingNews] = useState(false);
    const [newsUpdatedAt, setNewsUpdatedAt] = useState('');
    const userId = localStorage.getItem('nexusai.userId');

    useEffect(() => {
        if (!userId) return;

        apiFetch(`/api/profile/${userId}`, { timeoutMs: 15000 })
            .then((data) => {
                setProfile(data);
                setProfileError('');
            })
            .catch(() => setProfileError('Could not load profile details.'));

    }, []);

    const loadRecommendedVideos = () => {
        if (!userId) return;
        setIsLoadingLearning(true);
        setLearningError('');
        apiFetch(`/api/youtube/recommendations/${userId}`)
            .then((data) => {
                setLearningVideos(data?.videos || []);
                setLearningQuery(data?.query || '');
                setLearningQueryType('recommended');
            })
            .catch((err) => {
                setLearningError(err.message || 'Could not load learning resources.');
            })
            .finally(() => setIsLoadingLearning(false));
    };

    useEffect(() => {
        if (activePage !== 'learning') return;
        if (!userId) return;
        loadRecommendedVideos();
    }, [activePage]);

    const loadNews = () => {
        setIsLoadingNews(true);
        setNewsError('');
        apiFetch('/api/news/daily?max_items=20', { timeoutMs: 15000 })
            .then((data) => {
                setNewsItems(data?.items || []);
                setNewsUpdatedAt(data?.generated_at || '');
                setNewsError('');
            })
            .catch((err) => setNewsError(err.message || 'Could not load daily news.'))
            .finally(() => setIsLoadingNews(false));
    };

    useEffect(() => {
        if (activePage !== 'dashboard') return;
        loadNews();
    }, [activePage]);

    const displayName = profile?.account?.fullName || localStorage.getItem('nexusai.fullName') || 'Professional';
    const currentRole = profile?.professional?.jobTitle || 'Software Engineer';
    const matchScore = matches[0]?.match_score ? Math.round(matches[0].match_score) : 85;

    const buildApplyLink = (title, company, link) => {
        if (link && link !== '#') return link;
        const query = `apply ${title || ''} ${company || ''}`.trim();
        return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    };

    const jobCards = useMemo(() => {
        return matches.map((job) => ({
            title: job.job_title || 'Role',
            company: job.company || 'Company',
            match: Math.round(job.match_score ?? 0),
            applyLink: buildApplyLink(job.job_title, job.company, job.apply_link),
            description: job.description || job.desc || job.details?.jd_raw || '',
            details: job.details || null
        }));
    }, [matches]);

    const formattedSelectedJobDescription = useMemo(
        () => formatJobDescription(selectedJob?.description || ''),
        [selectedJob?.description]
    );

    const handleProfileSaved = (updatedProfile) => {
        setProfile(updatedProfile);
        setIsEditingProfile(false);
        if (updatedProfile?.account?.fullName) {
            localStorage.setItem('nexusai.fullName', updatedProfile.account.fullName);
        }
    };

    const handleYoutubeSearch = async (event) => {
        event.preventDefault();
        const query = youtubeSearchQuery.trim() || learningQuery.trim();
        if (!query) return;

        setIsLoadingLearning(true);
        setLearningError('');
        try {
            const data = await apiFetch(`/api/youtube/search?query=${encodeURIComponent(query)}&max_items=24`);
            setLearningVideos(data?.videos || []);
            setLearningQuery(data?.query || query);
            setLearningQueryType('search');
        } catch (err) {
            setLearningError(err.message || 'Could not search YouTube videos.');
        } finally {
            setIsLoadingLearning(false);
        }
    };

    const navItemClass = 'w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors';
    const pageTitle = {
        dashboard: 'Professional Dashboard',
        certifications: 'Upskilling & Certifications',
        resume: 'Resume & Job Match',
        learning: 'Learning Resources',
        jobDetail: 'Job Match Details'
    }[activePage] || 'Professional Dashboard';

    const pageDescription = {
        certifications: 'Track certifications aligned to your career goals.',
        resume: 'Upload your resume and view AI-ranked opportunities.',
        learning: 'Curated resources to grow your skill stack.',
        jobDetail: 'Review the job description and match insights.'
    }[activePage];

    return (
        <div className="app-shell min-h-screen">
            <div className="flex">
                <aside className="hidden lg:flex lg:flex-col w-72 min-h-screen glass-surface border-card">
                    <div className="p-6">
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-primary rounded-xl blur-md opacity-50"></div>
                                <div className="relative bg-gradient-primary p-2 rounded-xl">
                                    <Rocket className="w-6 h-6 text-white" />
                                </div>
                            </div>
                            <h2 className="text-lg font-semibold">NEXUSAI</h2>
                        </div>
                    </div>
                    <nav className="flex-1 px-4 space-y-2 text-sm">
                        <button
                            onClick={() => setActivePage('dashboard')}
                            className={`${navItemClass} ${activePage === 'dashboard' ? 'nav-active' : 'nav-item'}`}
                        >
                            <Briefcase size={18} /> Dashboard
                        </button>
                        <button
                            onClick={() => setActivePage('certifications')}
                            className={`${navItemClass} ${activePage === 'certifications' ? 'nav-active' : 'nav-item'}`}
                        >
                            <Award size={18} /> Upskilling & Certifications
                        </button>
                        <button
                            onClick={() => setActivePage('resume')}
                            className={`${navItemClass} ${activePage === 'resume' ? 'nav-active' : 'nav-item'}`}
                        >
                            <FileText size={18} /> Resume & Job Match
                        </button>
                        <button
                            onClick={() => setActivePage('learning')}
                            className={`${navItemClass} ${activePage === 'learning' ? 'nav-active' : 'nav-item'}`}
                        >
                            <PlayCircle size={18} /> Learning Resources
                        </button>
                        <button onClick={onLogout} className={`${navItemClass} nav-item`}>
                            <LogOut size={18} /> Logout
                        </button>
                    </nav>
                </aside>

                <main className="flex-1 px-6 py-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
                        <div className="glass-surface rounded-full px-6 py-4 flex items-center gap-3 shadow-glow">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-primary rounded-xl blur-md opacity-50"></div>
                                <div className="relative bg-gradient-primary p-2 rounded-xl">
                                    <Rocket className="w-6 h-6 text-white" />
                                </div>
                            </div>
                            <div>
                                <p className="text-xs text-muted">{pageTitle}</p>
                                <h1 className="text-xl font-semibold">
                                    {activePage === 'dashboard' ? `Welcome, ${displayName}!` : pageTitle}
                                </h1>
                                {pageDescription && <p className="text-xs text-muted mt-1">{pageDescription}</p>}
                            </div>
                        </div>
                        <div className="flex items-center gap-3 flex-wrap">
                            <ThemeToggle theme={theme} onToggle={onToggleTheme} align="right" />
                        </div>
                    </div>

                    {profileError && !profile && <p className="text-sm text-red-500 mb-4">{profileError}</p>}

                    {activePage === 'dashboard' && (
                        <div className="max-w-4xl space-y-6">
                            {isEditingProfile ? (
                                <ProfileEditor
                                    profile={profile}
                                    onSaved={handleProfileSaved}
                                    onCancel={() => setIsEditingProfile(false)}
                                />
                            ) : (
                                <div className="card-surface p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <h2 className="text-lg font-semibold">Profile Information</h2>
                                        <button
                                            className="text-sm text-ui-primary"
                                            onClick={() => setIsEditingProfile(true)}
                                        >
                                            Edit
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="text-muted">Full Name</p>
                                            <p>{profile?.account?.fullName || displayName}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted">Email</p>
                                            <p>{profile?.account?.email || '-'}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted">Mobile</p>
                                            <p>{profile?.account?.mobile || '-'}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted">Current Role</p>
                                            <p>{currentRole}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted">Industry</p>
                                            <p>{profile?.professional?.industry || '-'}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted">Resume Match Score</p>
                                            <p className="text-ui-primary font-semibold">{matchScore}%</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                            <NewsFeedPanel
                                items={newsItems}
                                isLoading={isLoadingNews}
                                error={newsError}
                                onRefresh={loadNews}
                                generatedAt={newsUpdatedAt}
                            />
                        </div>
                    )}

                    {activePage === 'certifications' && (
                        <div className="max-w-5xl">
                            <CertificationsPage userId={userId} />
                        </div>
                    )}

                    {activePage === 'learning' && (
                        <div className="max-w-5xl">
                            <div className="card-surface p-6">
                                <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
                                    <BookOpen size={18} /> Learning Resources
                                </h2>
                                <form className="flex flex-col md:flex-row gap-3 mb-4" onSubmit={handleYoutubeSearch}>
                                    <input
                                        type="text"
                                        value={youtubeSearchQuery}
                                        onChange={(e) => setYoutubeSearchQuery(e.target.value)}
                                        placeholder="Search YouTube for any topic"
                                        className="flex-1 input-field px-4 py-2 rounded-lg text-sm"
                                    />
                                    <button type="submit" className="btn-primary text-sm">
                                        Search YouTube
                                    </button>
                                    {learningQueryType === 'search' && (
                                        <button
                                            type="button"
                                            className="btn-ghost text-sm"
                                            onClick={loadRecommendedVideos}
                                        >
                                            Show Recommended
                                        </button>
                                    )}
                                </form>
                                {learningQuery && (
                                    <p className="text-xs text-muted mb-4">
                                        {learningQueryType === 'search' ? 'Showing results for' : 'Recommended based on'}: {learningQuery}
                                    </p>
                                )}
                                {learningError && (
                                    <p className="text-sm text-red-500 mb-4">{learningError}</p>
                                )}
                                {isLoadingLearning && (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {[1, 2, 3].map((item) => (
                                            <div key={item} className="surface-panel p-3 space-y-3">
                                                <div className="h-28 rounded-lg bg-ui-primary-soft shimmer"></div>
                                                <div className="h-4 bg-ui-primary-soft rounded shimmer"></div>
                                                <div className="h-3 bg-ui-primary-soft rounded shimmer"></div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {!isLoadingLearning && learningVideos.length > 0 && (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {learningVideos.map((video) => (
                                            <div key={video.id} className="surface-panel p-3 space-y-3">
                                                <div className="h-28 rounded-lg overflow-hidden bg-ui-primary-soft">
                                                    {video.thumbnail && (
                                                        <img
                                                            src={video.thumbnail}
                                                            alt={video.title}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold line-clamp-2">{video.title}</p>
                                                    <p className="text-xs text-muted mt-1">{video.channel}</p>
                                                </div>
                                                <a
                                                    href={video.url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-2 text-sm text-ui-primary"
                                                >
                                                    Watch on YouTube
                                                </a>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {!isLoadingLearning && learningVideos.length === 0 && !learningError && (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {DEFAULT_VIDEOS.map((video) => (
                                            <div key={video.title} className="surface-panel p-3 space-y-3">
                                                <div className="h-28 rounded-lg bg-ui-primary-soft"></div>
                                                <p className="text-sm font-semibold">{video.title}</p>
                                                <a
                                                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(video.query)}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-2 text-sm text-ui-primary"
                                                >
                                                    Search on YouTube
                                                </a>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activePage === 'resume' && (
                        <div className="max-w-5xl space-y-6">
                            <div className="glass-surface p-6">
                                <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
                                    <FileText size={18} /> Resume & Job Match
                                </h2>
                                <p className="text-sm text-muted mb-4">Upload your resume to find best job matches</p>
                                <JobAnalysis onMatches={setMatches} />
                            </div>

                            <div className="card-surface p-6">
                                <h3 className="text-base font-semibold mb-3">Top Matches</h3>
                                <div className="space-y-3">
                                    {jobCards.slice(0, 6).map((job, idx) => (
                                        <button
                                            key={`${job.title}-${idx}`}
                                            type="button"
                                            onClick={() => {
                                                setSelectedJob(job);
                                                setActivePage('jobDetail');
                                            }}
                                            className="surface-panel p-3 w-full text-left hover:shadow-glow transition-shadow"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-sm font-semibold">{job.title}</p>
                                                    <p className="text-xs text-muted">{job.company}</p>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <span className="chip">{job.match}% match</span>
                                                    <button
                                                        className="text-xs text-ui-primary"
                                                        onClick={(event) => {
                                                            event.stopPropagation();
                                                            if (job.applyLink && job.applyLink !== '#') {
                                                                window.open(job.applyLink, '_blank', 'noreferrer');
                                                            }
                                                        }}
                                                    >
                                                        Apply
                                                    </button>
                                                </div>
                                            </div>
                                            {job.description && (
                                                <p className="text-xs text-muted mt-2 line-clamp-2">{job.description}</p>
                                            )}
                                        </button>
                                    ))}
                                    {jobCards.length === 0 && (
                                        <p className="text-sm text-muted">Upload a resume to see matches.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {activePage === 'jobDetail' && (
                        <div className="max-w-4xl space-y-6">
                            <div className="card-surface p-6">
                                <button
                                    type="button"
                                    className="text-sm text-ui-primary mb-4"
                                    onClick={() => setActivePage('resume')}
                                >
                                    Back to Resume Matches
                                </button>
                                {!selectedJob && (
                                    <p className="text-sm text-muted">Select a job match to view details.</p>
                                )}
                                {selectedJob && (
                                    <div className="space-y-4">
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <div>
                                                <h2 className="text-xl font-semibold">{selectedJob.title}</h2>
                                                <p className="text-sm text-muted">{selectedJob.company}</p>
                                            </div>
                                            <span className="chip">{selectedJob.match}% match</span>
                                        </div>
                                        <div className="surface-panel p-4">
                                            <h3 className="text-sm font-semibold mb-2">Job Description</h3>
                                            {selectedJob.description ? (
                                                <div className="space-y-2">
                                                    {formattedSelectedJobDescription.map((block, index) => (
                                                        <div key={`${block.type}-${index}`} className="text-sm text-muted leading-relaxed">
                                                            {block.type === 'label' ? (
                                                                <>
                                                                    <span className="font-semibold text-slate-800">{block.label}</span>{' '}
                                                                    <span>{block.content}</span>
                                                                </>
                                                            ) : block.type === 'bullet' ? (
                                                                <p className="pl-4 -indent-4">• {block.content}</p>
                                                            ) : (
                                                                <p>{block.content}</p>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-sm text-muted">No description available for this job.</p>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <button
                                                className="btn-primary text-sm"
                                                onClick={() => {
                                                    if (selectedJob.applyLink && selectedJob.applyLink !== '#') {
                                                        window.open(selectedJob.applyLink, '_blank', 'noreferrer');
                                                    }
                                                }}
                                            >
                                                Apply Now
                                            </button>
                                            <button
                                                className="btn-ghost text-sm"
                                                onClick={() => setActivePage('resume')}
                                            >
                                                Back to Matches
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default ProfessionalDashboard;
