import './JobCard.css';

function JobCard({ job, compact = false, onApply }) {
    const getMatchBadgeClass = (score) => {
        if (score >= 70) return 'high';
        if (score >= 40) return 'medium';
        return 'low';
    };

    const getMatchEmoji = (score) => {
        if (score >= 70) return '🔥';
        if (score >= 40) return '👍';
        return '📋';
    };

    return (
        <div className={`job-card ${compact ? 'compact' : ''}`}>
            <div className="job-card-header">
                <div className="job-title-row">
                    <h3 className="job-title">{job.title}</h3>
                    {job.matchScore !== null && (
                        <span className={`match-badge ${getMatchBadgeClass(job.matchScore)}`}>
                            {getMatchEmoji(job.matchScore)} {job.matchScore}%
                        </span>
                    )}
                </div>
                <p className="job-company">{job.company}</p>
            </div>

            <div className="job-card-meta">
                <span className="meta-item">📍 {job.location}</span>
                <span className="meta-item">💼 {job.jobType}</span>
                {job.workMode && (
                    <span className={`meta-item work-mode ${job.workMode}`}>
                        {job.workMode === 'remote' ? '🏠' : job.workMode === 'hybrid' ? '🔄' : '🏢'} {job.workMode}
                    </span>
                )}
            </div>

            {!compact && (
                <>
                    <p className="job-description">
                        {job.description?.substring(0, 200)}...
                    </p>

                    {job.skills && job.skills.length > 0 && (
                        <div className="job-skills">
                            {job.skills.slice(0, 5).map((skill, index) => (
                                <span key={index} className="skill-tag">{skill}</span>
                            ))}
                            {job.skills.length > 5 && (
                                <span className="skill-tag more">+{job.skills.length - 5}</span>
                            )}
                        </div>
                    )}

                    {job.matchDetails && (
                        <div className="match-details">
                            <p className="match-explanation">{job.matchDetails.explanation}</p>
                            {job.matchDetails.matchingSkills?.length > 0 && (
                                <div className="matching-skills">
                                    <span className="label">Matching skills:</span>
                                    {job.matchDetails.matchingSkills.slice(0, 3).map((skill, i) => (
                                        <span key={i} className="matched-skill">✓ {skill}</span>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {job.salary && (
                        <p className="job-salary">💰 {job.salary}</p>
                    )}
                </>
            )}

            <div className="job-card-footer">
                <span className="posted-date">
                    Posted {formatDate(job.postedAt)}
                </span>
                <button className="btn btn-primary btn-sm" onClick={() => onApply?.(job)}>
                    Apply
                </button>
            </div>
        </div>
    );
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'today';
    if (diffDays === 1) return 'yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
}

export default JobCard;
