import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, CheckCircle, ExternalLink, PlusCircle } from 'lucide-react';
import { apiFetch } from '../api/client';

const STATUS_OPTIONS = [
    { value: 'not_started', label: 'Not Started' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' }
];

const CertificationsPage = ({ userId }) => {
    const [activeTab, setActiveTab] = useState('recommended');
    const [recommendations, setRecommendations] = useState([]);
    const [planItems, setPlanItems] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const planIds = useMemo(() => new Set(planItems.map((item) => item.certification?.cert_id)), [planItems]);

    const loadRecommendations = async () => {
        if (!userId) return;
        setIsLoading(true);
        setError('');
        try {
            const data = await apiFetch(`/api/certifications/recommendations?user_id=${userId}`);
            setRecommendations(data.recommendations || []);
        } catch (err) {
            setError(err.message || 'Could not load recommendations.');
        } finally {
            setIsLoading(false);
        }
    };

    const loadPlan = async () => {
        if (!userId) return;
        try {
            const data = await apiFetch(`/api/certifications/plan?user_id=${userId}`);
            setPlanItems(data.plan || []);
        } catch (err) {
            setError(err.message || 'Could not load your plan.');
        }
    };

    useEffect(() => {
        loadRecommendations();
        loadPlan();
    }, [userId]);

    const handleAddToPlan = async (certId) => {
        if (!userId) return;
        await apiFetch('/api/certifications/plan', {
            method: 'POST',
            body: JSON.stringify({ user_id: userId, cert_id: certId })
        });
        await loadPlan();
    };

    const handleStatusChange = async (certId, status) => {
        if (!userId) return;
        await apiFetch('/api/certifications/plan/status', {
            method: 'PATCH',
            body: JSON.stringify({ user_id: userId, cert_id: certId, status })
        });
        await loadPlan();
    };

    const getOfficialCourse = (cert) => {
        const courses = cert?.courses || [];
        return courses.find((course) => course.type === 'Official') || courses[0];
    };

    return (
        <div className="card-surface p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="text-lg font-semibold">Recommended Certifications</h2>
                    <p className="text-sm text-muted">Curated from your skills, goals, and gaps.</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        className={`px-4 py-2 rounded-full text-sm ${
                            activeTab === 'recommended' ? 'nav-active' : 'nav-item'
                        }`}
                        onClick={() => setActiveTab('recommended')}
                    >
                        Recommended
                    </button>
                    <button
                        className={`px-4 py-2 rounded-full text-sm ${
                            activeTab === 'plan' ? 'nav-active' : 'nav-item'
                        }`}
                        onClick={() => setActiveTab('plan')}
                    >
                        My Plan
                    </button>
                </div>
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            {activeTab === 'recommended' && (
                <div className="space-y-4">
                    {isLoading && <p className="text-sm text-muted">Loading recommendations...</p>}
                    {!isLoading && recommendations.length === 0 && (
                        <p className="text-sm text-muted">No recommendations yet.</p>
                    )}
                    {recommendations.map((item) => {
                        const cert = item.certification;
                        const officialCourse = getOfficialCourse(cert);
                        return (
                            <div key={cert.cert_id} className="surface-panel p-4 space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <h3 className="text-base font-semibold">{cert.name}</h3>
                                        <p className="text-xs text-muted">{cert.provider} • {cert.level}</p>
                                    </div>
                                    <span className="chip">Score {item.score}</span>
                                </div>

                                {item.reasons?.length > 0 && (
                                    <ul className="text-sm text-muted space-y-1">
                                        {item.reasons.map((reason, idx) => (
                                            <li key={`${cert.cert_id}-reason-${idx}`}>• {reason}</li>
                                        ))}
                                    </ul>
                                )}

                                <div className="flex flex-wrap gap-2">
                                    {(cert.skills_covered || []).map((skill) => (
                                        <span key={`${cert.cert_id}-${skill}`} className="chip">{skill}</span>
                                    ))}
                                </div>

                                <div className="flex flex-wrap items-center gap-3">
                                    {officialCourse && (
                                        <a
                                            href={officialCourse.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="btn-ghost text-sm inline-flex items-center gap-2"
                                        >
                                            <BookOpen size={16} />
                                            Official Learning Path
                                        </a>
                                    )}
                                    <a
                                        href={cert.exam_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="btn-ghost text-sm inline-flex items-center gap-2"
                                    >
                                        <ExternalLink size={16} />
                                        View Exam
                                    </a>
                                    <button
                                        className="btn-primary text-sm inline-flex items-center gap-2"
                                        disabled={planIds.has(cert.cert_id)}
                                        onClick={() => handleAddToPlan(cert.cert_id)}
                                    >
                                        <PlusCircle size={16} />
                                        {planIds.has(cert.cert_id) ? 'Added' : 'Add to Plan'}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {activeTab === 'plan' && (
                <div className="space-y-4">
                    {planItems.length === 0 && (
                        <p className="text-sm text-muted">No certifications in your plan yet.</p>
                    )}
                    {planItems.map((item) => {
                        const cert = item.certification || {};
                        return (
                            <div key={cert.cert_id} className="surface-panel p-4 flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <h3 className="text-base font-semibold">{cert.name}</h3>
                                    <p className="text-xs text-muted">{cert.provider} • {cert.level}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <select
                                        className="input-field px-3 py-2 rounded-lg text-sm"
                                        value={item.status}
                                        onChange={(event) => handleStatusChange(cert.cert_id, event.target.value)}
                                    >
                                        {STATUS_OPTIONS.map((option) => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                    {item.status === 'completed' && <CheckCircle size={18} className="text-ui-accent" />}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default CertificationsPage;
