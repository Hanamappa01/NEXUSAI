import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, BookOpen, Star, TrendingUp, MapPin, ExternalLink, ChevronRight } from 'lucide-react';
import { apiFetch } from '../api/client';
import ProfileEditor from './ProfileEditor';

const Dashboard = ({ roleLabel = 'Dashboard' }) => {
    const [displayName, setDisplayName] = useState('there');
    const [matches, setMatches] = useState([]);
    const [analysisError, setAnalysisError] = useState('');
    const [profile, setProfile] = useState(null);
    const [profileError, setProfileError] = useState('');
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [selectedJob, setSelectedJob] = useState(null);

    useEffect(() => {
        const storedName =
            localStorage.getItem('nexusai.fullName') ||
            localStorage.getItem('nexusai.email') ||
            '';
        if (storedName) {
            setDisplayName(storedName);
        }

        setMatches([]);
        const userId = localStorage.getItem('nexusai.userId');
        if (userId) {
            apiFetch(`/api/profile/${userId}`)
                .then((data) => setProfile(data))
                .catch(() => setProfileError('Could not load profile details.'));
        }
    }, []);
    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    const buildApplyLink = (title, company, link) => {
        if (link && link !== '#') return link;
        const query = `apply ${title || ''} ${company || ''}`.trim();
        return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    };

    const jobs = useMemo(() => {
        if (!matches.length) return [];
        return matches.map((match) => ({
            title: match.job_title || 'Role',
            company: match.company || 'Company',
            location: match.location || 'Location',
            match: Math.round(match.match_score ?? 0),
            type: match.employment_type || 'Remote',
            applyLink: buildApplyLink(match.job_title, match.company, match.apply_link),
            description: match.description || match.desc || '',
            details: match.details || null
        }));
    }, [matches]);

    const topMatch = jobs[0] || null;

    const courses = [
        { title: 'Advanced NLP Architectures', provider: 'DeepLearning.AI', duration: '4 weeks', level: 'Advanced' },
        { title: 'MLOps Engineering at Scale', provider: 'Coursera', duration: '6 weeks', level: 'Intermediate' },
    ];

    const handleProfileSaved = (updatedProfile) => {
        setProfile(updatedProfile);
        setIsEditingProfile(false);
        if (updatedProfile?.account?.fullName) {
            setDisplayName(updatedProfile.account.fullName);
            localStorage.setItem('nexusai.fullName', updatedProfile.account.fullName);
        }
    };

    return (
        <div className="min-h-screen pt-24 pb-12 px-6">
            <div className="max-w-7xl mx-auto">
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="space-y-8"
                >
                    {/* Header */}
                    <motion.div variants={item} className="mb-12">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-4">
                            <Star size={14} fill="currentColor" />
                            <span>Analysis Complete</span>
                        </div>
                        <h2 className="text-4xl font-bold mb-2">Hello, {displayName}</h2>
                        <p className="text-gray-400">{roleLabel}</p>
                        <p className="text-gray-400">Here's your personalized career roadmap.</p>
                        {analysisError && (
                            <p className="text-sm text-red-400 mt-2">{analysisError}</p>
                        )}
                        {profileError && (
                            <p className="text-sm text-red-400 mt-2">{profileError}</p>
                        )}
                        {!analysisError && matches.length === 0 && (
                            <p className="text-sm text-yellow-300 mt-2">
                                No analysis results found yet. Upload a resume to see matches.
                            </p>
                        )}
                    </motion.div>

                    {isEditingProfile && (
                        <div className="mb-10">
                            <ProfileEditor
                                profile={profile}
                                onCancel={() => setIsEditingProfile(false)}
                                onSaved={handleProfileSaved}
                            />
                        </div>
                    )}

                    {!isEditingProfile && profile && (
                        <motion.div variants={item} className="mb-10 p-6 rounded-2xl glass-premium">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold">Your Profile</h3>
                                <button
                                    className="px-4 py-2 rounded-lg bg-white/10 text-sm hover:bg-white/20 transition-colors"
                                    onClick={() => setIsEditingProfile(true)}
                                >
                                    Edit Profile
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-300">
                                <div>
                                    <p className="text-gray-400">Full Name</p>
                                    <p>{profile.account?.fullName || '-'}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400">Email</p>
                                    <p>{profile.account?.email || '-'}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400">Mobile</p>
                                    <p>{profile.account?.mobile || '-'}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400">User Type</p>
                                    <p className="capitalize">{profile.userType || '-'}</p>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* Top Prediction Card */}
                    <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <motion.div
                            whileHover={{ scale: 1.02 }}
                            className="col-span-1 md:col-span-2 p-8 rounded-3xl glass-premium relative overflow-hidden group card-tilt transition-smooth"
                        >
                            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px] -z-10 transition-opacity group-hover:opacity-100" />

                            <h3 className="text-gray-400 font-medium mb-1">Top Career Match</h3>
                            <div className="flex items-end gap-4 mb-6">
                                <h1 className="text-5xl font-bold text-gradient gradient-animate">
                                    {topMatch ? topMatch.title : 'Upload Resume'}
                                </h1>
                                <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ delay: 0.5, type: "spring" }}
                                    className="text-2xl font-semibold text-emerald-400 mb-1"
                                >
                                    {topMatch ? `${topMatch.match}% Match` : '-'}
                                </motion.span>
                            </div>
                            <p className="text-gray-300 max-w-xl leading-relaxed mb-8">
                                {topMatch
                                    ? 'Based on your resume, this role is your strongest match right now.'
                                    : 'Upload your resume to generate personalized matches.'}
                            </p>

                            <div className="flex gap-4">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="px-6 py-3 bg-white text-black font-semibold rounded-full hover:bg-gray-100 transition-colors ripple hover-glow"
                                >
                                    View Career Path
                                </motion.button>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="px-6 py-3 glass-premium rounded-full transition-colors font-medium"
                                >
                                    Download Report
                                </motion.button>
                            </div>
                        </motion.div>

                        {/* Stats Card */}
                        <motion.div
                            whileHover={{ scale: 1.02 }}
                            className="p-8 rounded-3xl glass-premium flex flex-col justify-between card-tilt transition-smooth"
                        >
                            <div>
                                <h3 className="text-gray-400 font-medium mb-4">Market Insights</h3>
                                <div className="space-y-6">
                                    <div>
                                        <div className="flex justify-between mb-1">
                                            <span className="text-sm">Salary Potential</span>
                                            <span className="text-sm font-semibold text-emerald-400">Top 5%</span>
                                        </div>
                                        <div className="w-full bg-surface h-2 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: "95%" }}
                                                transition={{ duration: 1, delay: 0.3 }}
                                                className="bg-emerald-500 h-full rounded-full"
                                            />
                                        </div>
                                        <p className="text-xs text-gray-500 mt-2">$180k - $250k / year</p>
                                    </div>
                                    <div>
                                        <div className="flex justify-between mb-1">
                                            <span className="text-sm">Demand Growth</span>
                                            <span className="text-sm font-semibold text-blue-400">+22%</span>
                                        </div>
                                        <div className="w-full bg-surface h-2 rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: "75%" }}
                                                transition={{ duration: 1, delay: 0.5 }}
                                                className="bg-blue-500 h-full rounded-full"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="pt-6 border-t border-white/5">
                                <p className="text-sm text-gray-400">Based on 14k+ active listings</p>
                            </div>
                        </motion.div>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Job Board */}
                        <motion.div variants={item} className="col-span-1 md:col-span-2 space-y-4">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-xl font-bold flex items-center gap-2">
                                    <Briefcase className="text-blue-400" />
                                    Recommended Opportunities
                                </h3>
                                <button className="text-sm text-blue-400 hover:text-blue-300 transition-colors">View All</button>
                            </div>

                            {jobs.map((job, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    whileHover={{ scale: 1.02, x: 5 }}
                                    onClick={() => setSelectedJob(job)}
                                    className="p-6 rounded-2xl glass-premium hover:border-blue-500/30 transition-all group cursor-pointer flex items-center justify-between"
                                >
                                    <div className="flex items-center gap-4">
                                        <motion.div
                                            whileHover={{ rotate: 360 }}
                                            transition={{ duration: 0.5 }}
                                            className="w-12 h-12 rounded-xl bg-surface flex items-center justify-center font-bold text-xl text-gray-500 group-hover:text-white transition-colors"
                                        >
                                            {job.company[0]}
                                        </motion.div>
                                        <div>
                                            <h4 className="font-semibold text-lg group-hover:text-blue-400 transition-colors">{job.title}</h4>
                                            <p className="text-sm text-gray-400">{job.company} â€¢ {job.location}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 text-right">
                                        <div className="hidden md:block">
                                            <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-medium border border-emerald-500/20">
                                                {job.match}% Match
                                            </span>
                                            <p className="text-xs text-gray-500 mt-1">{job.type}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setSelectedJob(job);
                                                }}
                                                className="hidden md:inline-flex px-3 py-1.5 rounded-full border border-white/10 text-xs text-gray-200 hover:border-blue-400/60 hover:text-blue-300 transition-colors"
                                            >
                                                View Details
                                            </button>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (job.applyLink && job.applyLink !== '#') {
                                                        window.open(job.applyLink, '_blank', 'noreferrer');
                                                    }
                                                }}
                                                className="hidden md:inline-flex px-3 py-1.5 rounded-full bg-blue-500/10 text-xs text-blue-300 border border-blue-500/30 hover:bg-blue-500/20 transition-colors"
                                            >
                                                Apply
                                            </button>
                                            <ChevronRight className="text-gray-600 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                            {jobs.length === 0 && (
                                <div className="p-6 rounded-2xl glass-premium text-sm text-gray-400">
                                    Upload a resume to see recommended opportunities.
                                </div>
                            )}
                        </motion.div>

                        {selectedJob && (
                            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
                                <div className="w-full max-w-2xl rounded-3xl glass-premium p-6 relative">
                                    <button
                                        className="absolute top-4 right-4 text-gray-400 hover:text-white"
                                        onClick={() => setSelectedJob(null)}
                                    >
                                        ×
                                    </button>
                                    <h3 className="text-2xl font-bold mb-2">{selectedJob.title}</h3>
                                    <p className="text-sm text-gray-400 mb-4">
                                        {selectedJob.company} â€¢ {selectedJob.location} â€¢ {selectedJob.type}
                                    </p>
                                    <div className="space-y-4 text-sm text-gray-200">
                                        {selectedJob.description && (
                                            <p>{selectedJob.description}</p>
                                        )}
                                        {!selectedJob.description && selectedJob.details && (
                                            <pre className="whitespace-pre-wrap text-xs text-gray-300 bg-white/5 p-3 rounded-lg">
                                                {JSON.stringify(selectedJob.details, null, 2)}
                                            </pre>
                                        )}
                                        {!selectedJob.description && !selectedJob.details && (
                                            <p className="text-gray-400">No description available for this job.</p>
                                        )}
                                    </div>
                                    <div className="flex gap-3 mt-6">
                                        <button
                                            className="px-4 py-2 rounded-full border border-white/10 text-sm text-gray-200 hover:border-blue-400/60 hover:text-blue-300 transition-colors"
                                            onClick={() => setSelectedJob(null)}
                                        >
                                            Close
                                        </button>
                                        <button
                                            className="px-4 py-2 rounded-full bg-blue-500 text-sm text-white hover:bg-blue-600 transition-colors"
                                            onClick={() => {
                                                if (selectedJob.applyLink && selectedJob.applyLink !== '#') {
                                                    window.open(selectedJob.applyLink, '_blank', 'noreferrer');
                                                }
                                            }}
                                        >
                                            Apply Now
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Upskill Paths */}
                        <motion.div variants={item} className="space-y-4">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-xl font-bold flex items-center gap-2">
                                    <BookOpen className="text-accent" />
                                    Skill Gaps
                                </h3>
                            </div>

                            {courses.map((course, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.15 }}
                                    whileHover={{ scale: 1.03, y: -5 }}
                                    className="p-5 rounded-2xl glass-premium hover:border-accent/30 transition-all cursor-pointer card-tilt"
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{course.level}</span>
                                        <ExternalLink size={16} className="text-gray-600" />
                                    </div>
                                    <h4 className="font-semibold text-white mb-1 line-clamp-2">{course.title}</h4>
                                    <p className="text-sm text-gray-400 mb-4">{course.provider}</p>

                                    <div className="flex items-center gap-2 text-xs text-gray-500 bg-surface/50 p-2 rounded-lg w-fit">
                                        <TrendingUp size={14} />
                                        <span>Boosts profile by 12%</span>
                                    </div>
                                </motion.div>
                            ))}

                            <button className="w-full py-3 rounded-xl border border-dashed border-white/20 text-gray-400 text-sm hover:text-white hover:border-white/40 transition-colors">
                                View Learning Roadmap
                            </button>
                        </motion.div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Dashboard;

