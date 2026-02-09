import './ApplicationTimeline.css';

function ApplicationTimeline({ timeline }) {
    const getStatusIcon = (status) => {
        switch (status) {
            case 'applied': return '📨';
            case 'interview': return '🎤';
            case 'offer': return '🎉';
            case 'rejected': return '❌';
            default: return '📋';
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="timeline">
            {timeline.map((event, index) => (
                <div key={index} className={`timeline-item ${event.status}`}>
                    <div className="timeline-marker">
                        <span className="marker-icon">{getStatusIcon(event.status)}</span>
                        {index < timeline.length - 1 && <div className="timeline-line"></div>}
                    </div>
                    <div className="timeline-content">
                        <div className="timeline-header">
                            <span className={`status-badge ${event.status}`}>
                                {event.status}
                            </span>
                            <span className="timeline-date">{formatDate(event.timestamp)}</span>
                        </div>
                        {event.note && <p className="timeline-note">{event.note}</p>}
                    </div>
                </div>
            ))}
        </div>
    );
}

export default ApplicationTimeline;
