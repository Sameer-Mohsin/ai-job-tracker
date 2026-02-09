import { useFilters } from '../context/FilterContext';
import './Filters.css';

function Filters() {
    const { filters, updateFilter, clearFilters } = useFilters();

    const hasActiveFilters = Object.values(filters).some(v =>
        Array.isArray(v) ? v.length > 0 : Boolean(v)
    );

    return (
        <div className="filters-panel">
            <div className="filters-header">
                <h3>Filters</h3>
                {hasActiveFilters && (
                    <button className="clear-btn" onClick={clearFilters}>
                        Clear all
                    </button>
                )}
            </div>

            {/* Title Search */}
            <div className="filter-group">
                <label>Job Title</label>
                <input
                    type="text"
                    className="input"
                    placeholder="e.g. React Developer"
                    value={filters.title}
                    onChange={(e) => updateFilter('title', e.target.value)}
                />
            </div>

            {/* Skills */}
            <div className="filter-group">
                <label>Skills</label>
                <input
                    type="text"
                    className="input"
                    placeholder="React, Node, Python..."
                    value={filters.skills.join(', ')}
                    onChange={(e) => {
                        const skills = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                        updateFilter('skills', skills);
                    }}
                />
                <span className="hint">Separate with commas</span>
            </div>

            {/* Duration Posted */}
            <div className="filter-group">
                <label>Date Posted</label>
                <select
                    className="input"
                    value={filters.datePosted}
                    onChange={(e) => updateFilter('datePosted', e.target.value)}
                >
                    <option value="">Any time</option>
                    <option value="24h">Last 24 hours</option>
                    <option value="week">Last week</option>
                    <option value="month">Last month</option>
                </select>
            </div>

            {/* Job Type */}
            <div className="filter-group">
                <label>Job Type</label>
                <select
                    className="input"
                    value={filters.jobType}
                    onChange={(e) => updateFilter('jobType', e.target.value)}
                >
                    <option value="">All types</option>
                    <option value="full-time">Full-time</option>
                    <option value="internship">Internship</option>
                    <option value="contract">Contract</option>
                </select>
            </div>

            {/* Work Mode */}
            <div className="filter-group">
                <label>Work Mode</label>
                <div className="button-group">
                    {['remote', 'hybrid', 'on-site'].map((mode) => (
                        <button
                            key={mode}
                            className={`filter-btn ${filters.workMode === mode ? 'active' : ''}`}
                            onClick={() => updateFilter('workMode', filters.workMode === mode ? '' : mode)}
                        >
                            {mode === 'remote' ? '🏠' : mode === 'hybrid' ? '🔄' : '🏢'} {mode}
                        </button>
                    ))}
                </div>
            </div>

            {/* Location */}
            <div className="filter-group">
                <label>Location</label>
                <input
                    type="text"
                    className="input"
                    placeholder="e.g. San Francisco, Remote"
                    value={filters.location}
                    onChange={(e) => updateFilter('location', e.target.value)}
                />
            </div>

            {/* Match Score */}
            <div className="filter-group">
                <label>Minimum Match Score</label>
                <div className="match-score-filter">
                    <input
                        type="range"
                        min="0"
                        max="100"
                        step="10"
                        value={filters.minMatchScore || 0}
                        onChange={(e) => updateFilter('minMatchScore', parseInt(e.target.value) || null)}
                    />
                    <span className="score-value">
                        {filters.minMatchScore ? `${filters.minMatchScore}%+` : 'Any'}
                    </span>
                </div>
            </div>
        </div>
    );
}

export default Filters;
