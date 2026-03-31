import React, { useEffect, useMemo, useState } from 'react';
import {
    Award,
    BookOpen,
    GraduationCap,
    LogOut,
    Map,
    PlayCircle,
    Rocket,
    Sparkles
} from 'lucide-react';
import { apiFetch } from '../api/client';
import ProfileEditor from './ProfileEditor';
import ThemeToggle from './ThemeToggle';
import CertificationsPage from './CertificationsPage';
import NewsFeedPanel from './NewsFeedPanel';

const DEFAULT_VIDEOS = [
    { title: 'Study Skills for College', query: 'effective study skills for college students' },
    { title: 'Project Based Learning', query: 'how to build student projects portfolio' },
    { title: 'Career Readiness Basics', query: 'career readiness for students' }
];
const StudentDashboard = ({ onLogout, theme, onToggleTheme }) => {
    const [profile, setProfile] = useState(null);
    const [profileError, setProfileError] = useState('');
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [activePage, setActivePage] = useState('dashboard');
    const [learningVideos, setLearningVideos] = useState([]);
    const [learningQuery, setLearningQuery] = useState('');
    const [learningQueryType, setLearningQueryType] = useState('recommended');
    const [youtubeSearchQuery, setYoutubeSearchQuery] = useState('');
    const [learningError, setLearningError] = useState('');
    const [isLoadingLearning, setIsLoadingLearning] = useState(false);
    const [roadmap, setRoadmap] = useState(null);
    const [roadmapError, setRoadmapError] = useState('');
    const [isLoadingRoadmap, setIsLoadingRoadmap] = useState(false);
    const [goalInput, setGoalInput] = useState('');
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
                const savedGoal = data?.student?.goal;
                if (savedGoal) {
                    setGoalInput(savedGoal);
                }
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

    const loadRoadmap = () => {
        if (!userId) return;
        setIsLoadingRoadmap(true);
        setRoadmapError('');
        const query = goalInput.trim()
            ? `?goal=${encodeURIComponent(goalInput.trim())}`
            : '';
        apiFetch(`/api/roadmap/${userId}${query}`)
            .then((data) => setRoadmap(data))
            .catch((err) => setRoadmapError(err.message || 'Could not load roadmap.'))
            .finally(() => setIsLoadingRoadmap(false));
    };

    useEffect(() => {
        if (activePage !== 'roadmap') return;
        if (!userId) return;
        loadRoadmap();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activePage]);

    const displayName = profile?.account?.fullName || localStorage.getItem('nexusai.fullName') || 'Student';
    const studentInfo = profile?.student || {};
    const skillCount = Array.isArray(studentInfo.skills) ? studentInfo.skills.length : 0;
    const educationLevel = studentInfo.educationLevel || 'Not set';
    const preferredDomain = studentInfo.preferredDomain || studentInfo.goal || 'Not set';

    const navItemClass = 'w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors';
    const pageTitle = {
        dashboard: 'Student Dashboard',
        certifications: 'Upskilling & Certifications',
        roadmap: 'Roadmap Provider',
        learning: 'Learning Resources'
    }[activePage] || 'Student Dashboard';

    const pageDescription = {
        certifications: 'Track certifications aligned to your goals.',
        roadmap: 'A personalized roadmap built from your academic profile.',
        learning: 'Curated resources to grow your skill stack.'
    }[activePage];

    const handleProfileSaved = (updatedProfile) => {
        setProfile(updatedProfile);
        setIsEditingProfile(false);
        if (updatedProfile?.account?.fullName) {
            localStorage.setItem('nexusai.fullName', updatedProfile.account.fullName);
        }
    };

    const formatRoadmapLine = (line) => {
        const headingSet = new Set([
            'Immediate Next Steps',
            'Skill Tracks',
            'Final Outcomes'
        ]);
        const match = line.match(/^(\d+(?:\.\d+)*)\s/);
        const level = match ? match[1].split('.').length : 0;
        const isHeading = headingSet.has(line);
        return { level, isHeading };
    };

    const buildChartColumns = (tree) => {
        if (!Array.isArray(tree)) return { columns: [], maxLevel: 0 };
        const columns = [];
        let maxLevel = 0;

        tree.forEach((line) => {
            const { level, isHeading } = formatRoadmapLine(line);
            const clean = isHeading ? line : line.replace(/^(\d+(?:\.\d+)*)\s+/, '');
            const col = isHeading ? 0 : level;
            if (!columns[col]) columns[col] = [];
            columns[col].push({
                label: clean,
                isHeading
            });
            maxLevel = Math.max(maxLevel, col);
        });

        return { columns, maxLevel };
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
                            <GraduationCap size={18} /> Dashboard
                        </button>
                        <button
                            onClick={() => setActivePage('certifications')}
                            className={`${navItemClass} ${activePage === 'certifications' ? 'nav-active' : 'nav-item'}`}
                        >
                            <Award size={18} /> Upskilling & Certifications
                        </button>
                        <button
                            onClick={() => setActivePage('roadmap')}
                            className={`${navItemClass} ${activePage === 'roadmap' ? 'nav-active' : 'nav-item'}`}
                        >
                            <Map size={18} /> Roadmap Provider
                        </button>
                        <button
                            onClick={() => setActivePage('learning')}
                            className={`${navItemClass} ${activePage === 'learning' ? 'nav-active' : 'nav-item'}`}
                        >
                            <PlayCircle size={18} /> Learning Resources
                        </button>
                        <button onClick={() => onLogout?.()} className={`${navItemClass} nav-item`}>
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
                            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-ui-primary-soft text-ui-primary text-xs font-semibold uppercase tracking-wide">
                                <Sparkles size={12} /> Academic Mode Ready
                            </div>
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
                                        <h2 className="text-lg font-semibold">Profile Snapshot</h2>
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
                                            <p>{displayName}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted">Email</p>
                                            <p>{profile?.account?.email || '-'}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted">Education Level</p>
                                            <p>{educationLevel}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted">Preferred Domain</p>
                                            <p>{preferredDomain}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted">Current Semester/Year</p>
                                            <p>{studentInfo.yearSemester || '-'}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted">Skills Added</p>
                                            <p>{skillCount}</p>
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

                    {activePage === 'roadmap' && (
                        <div className="max-w-5xl">
                            <div className="card-surface p-6 space-y-6">
                                <div className="flex items-start justify-between gap-4 flex-wrap">
                                    <div>
                                        <h2 className="text-lg font-semibold flex items-center gap-2">
                                            <Map size={18} /> Roadmap Provider
                                        </h2>
                                        <p className="text-sm text-muted mt-1">
                                            Personalized milestones based on your academic profile and skills.
                                        </p>
                                    </div>
                                    {roadmap?.track && (
                                        <span className="chip">Track: {roadmap.track}</span>
                                    )}
                                </div>

                                <form
                                    className="flex flex-col md:flex-row gap-3"
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        loadRoadmap();
                                    }}
                                >
                                    <input
                                        type="text"
                                        value={goalInput}
                                        onChange={(e) => setGoalInput(e.target.value)}
                                        placeholder="Enter your goal (e.g., software engineer, data analyst, MBA, IAS)"
                                        className="flex-1 input-field px-4 py-2 rounded-lg text-sm"
                                    />
                                    <button
                                        type="submit"
                                        className="btn-primary text-sm"
                                    >
                                        Build Roadmap
                                    </button>
                                </form>

                                {roadmapError && <p className="text-sm text-red-500">{roadmapError}</p>}

                                {isLoadingRoadmap && (
                                    <div className="space-y-3">
                                        {[1, 2, 3].map((item) => (
                                            <div key={item} className="surface-panel p-4 space-y-3">
                                                <div className="h-4 bg-ui-primary-soft rounded shimmer"></div>
                                                <div className="h-3 bg-ui-primary-soft rounded shimmer"></div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {!isLoadingRoadmap && roadmap && (
                                    <>
                                        <div className="surface-panel p-4">
                                            <p className="text-sm font-semibold mb-2">Summary</p>
                                            <p className="text-sm text-muted">{roadmap.summary}</p>
                                        </div>

                                        {Array.isArray(roadmap.focus_areas) && roadmap.focus_areas.length > 0 && (
                                            <div>
                                                <p className="text-sm font-semibold mb-2">Focus Areas</p>
                                                <div className="flex flex-wrap gap-2">
                                                    {roadmap.focus_areas.map((area) => (
                                                        <span key={area} className="chip">{area}</span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {roadmap?.goal_tree && (
                                            <div className="surface-panel p-4">
                                                <p className="text-sm font-semibold mb-3">Roadmap Tree</p>
                                                <div className="space-y-4">
                                                    <div className="flex justify-center">
                                                        <div className="px-4 py-2 rounded-xl bg-ui-primary-soft text-ui-primary text-sm font-semibold text-center max-w-3xl">
                                                            {roadmap.goal_tree.root}
                                                        </div>
                                                    </div>

                                                    {Array.isArray(roadmap.goal_tree.stages) && roadmap.goal_tree.stages.map((stage, idx) => (
                                                        <div key={`${stage.title}-${idx}`} className="space-y-2">
                                                            <div className="flex justify-center text-ui-primary text-lg">↓</div>
                                                            <p className="text-xs text-muted uppercase tracking-wide text-center">{stage.title}</p>
                                                            <div className="flex flex-wrap gap-2 justify-center">
                                                                {(stage.nodes || []).map((node) => (
                                                                    <span key={`${stage.title}-${node}`} className="chip">{node}</span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    ))}

                                                    <div className="flex justify-center text-ui-primary text-lg">↓</div>
                                                    <div className="flex justify-center">
                                                        <div className="px-4 py-2 rounded-xl bg-gradient-primary text-white text-sm font-semibold text-center">
                                                            Goal: {roadmap.goal_tree.goal}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {!roadmap?.goal_tree && Array.isArray(roadmap.tree) && roadmap.tree.length > 0 && (() => {
                                            const { columns, maxLevel } = buildChartColumns(roadmap.tree);
                                            const columnCount = Math.max(maxLevel + 1, 1);
                                            return (
                                                <div className="surface-panel p-4">
                                                    <p className="text-sm font-semibold mb-2">Roadmap Chart</p>
                                                    <div className="overflow-x-auto">
                                                        <div
                                                            className="grid gap-6"
                                                            style={{ gridTemplateColumns: `repeat(${columnCount}, minmax(220px, 1fr))` }}
                                                        >
                                                            {columns.map((items, colIdx) => (
                                                                <div
                                                                    key={`col-${colIdx}`}
                                                                    className={`space-y-3 ${colIdx > 0 ? 'border-l border-white/10 pl-4' : ''}`}
                                                                >
                                                                    {(items || []).map((node, idx) => (
                                                                        <div
                                                                            key={`${node.label}-${idx}`}
                                                                            className={`flex items-start gap-3 ${node.isHeading ? 'font-semibold' : ''}`}
                                                                        >
                                                                            <span
                                                                                className={`mt-1 h-2.5 w-2.5 rounded-full ${node.isHeading ? 'bg-ui-primary' : 'bg-white/30'}`}
                                                                            />
                                                                            <span className={`text-sm ${node.isHeading ? 'text-white' : 'text-muted'}`}>
                                                                                {node.label}
                                                                            </span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                    </>
                                )}
                            </div>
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
                </main>
            </div>
        </div>
    );
};

export default StudentDashboard;
