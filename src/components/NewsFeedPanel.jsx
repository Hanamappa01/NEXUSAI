import React from 'react';
import { ExternalLink, Newspaper, RefreshCw } from 'lucide-react';

const NewsFeedPanel = ({ items, isLoading, error, onRefresh, generatedAt }) => {
    const safeItems = Array.isArray(items) ? items : [];
    const generatedLabel = generatedAt ? new Date(generatedAt).toLocaleString() : '';

    return (
        <div className="card-surface p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <Newspaper size={18} /> Today's Technology, Discovery & Jobs
                    </h2>
                    <p className="text-xs text-muted mt-1">
                        Only technology breakthroughs, discoveries, and job-related headlines.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    {generatedLabel && <span className="text-xs text-muted">Updated: {generatedLabel}</span>}
                    <button
                        type="button"
                        onClick={onRefresh}
                        className="btn-ghost text-xs inline-flex items-center gap-2"
                    >
                        <RefreshCw size={14} /> Refresh
                    </button>
                </div>
            </div>

            {error && safeItems.length === 0 && <p className="text-sm text-red-500">{error}</p>}

            {isLoading && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[1, 2, 3, 4].map((item) => (
                        <div key={item} className="surface-panel p-4 space-y-3">
                            <div className="h-4 bg-ui-primary-soft rounded shimmer"></div>
                            <div className="h-3 bg-ui-primary-soft rounded shimmer"></div>
                            <div className="h-3 bg-ui-primary-soft rounded shimmer w-1/2"></div>
                        </div>
                    ))}
                </div>
            )}

            {!isLoading && safeItems.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {safeItems.map((item, idx) => (
                        <a
                            key={`${item.url}-${idx}`}
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            className="surface-panel p-4 hover:shadow-glow transition-shadow"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <p className="text-sm font-semibold line-clamp-2">{item.title}</p>
                                <ExternalLink size={14} className="text-ui-primary mt-0.5 shrink-0" />
                            </div>
                            <div className="flex items-center gap-2 mt-3 flex-wrap">
                                {item.topic && <span className="chip">{item.topic}</span>}
                                {item.source_type && <span className="chip">{item.source_type}</span>}
                                {item.source && <span className="text-xs text-muted">{item.source}</span>}
                            </div>
                        </a>
                    ))}
                </div>
            )}

            {!isLoading && safeItems.length === 0 && !error && (
                <p className="text-sm text-muted">No news available right now. Try refreshing.</p>
            )}
        </div>
    );
};

export default NewsFeedPanel;
