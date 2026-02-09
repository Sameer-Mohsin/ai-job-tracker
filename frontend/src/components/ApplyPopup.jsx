import { useState } from 'react';
import { applicationsAPI } from '../services/api';
import './ApplyPopup.css';

function ApplyPopup({ job, onClose, onConfirm }) {
    const [loading, setLoading] = useState(false);

    const handleApply = async () => {
        setLoading(true);
        try {
            await applicationsAPI.create({
                jobId: job.id,
                jobTitle: job.title,
                company: job.company,
                location: job.location,
                jobUrl: job.url
            });
            onConfirm('applied');
        } catch (error) {
            console.error('Failed to track application:', error);
            alert(error.response?.data?.error || 'Failed to track application');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="apply-popup" onClick={(e) => e.stopPropagation()}>
                <div className="popup-icon">🎯</div>
                <h2>Did you apply?</h2>
                <p className="popup-job">
                    <strong>{job.title}</strong> at {job.company}
                </p>

                <div className="popup-options">
                    <button
                        className="option-btn applied"
                        onClick={handleApply}
                        disabled={loading}
                    >
                        <span className="option-icon">✅</span>
                        <span className="option-text">Yes, Applied</span>
                    </button>

                    <button
                        className="option-btn browsing"
                        onClick={() => onConfirm('browsing')}
                    >
                        <span className="option-icon">👀</span>
                        <span className="option-text">No, just browsing</span>
                    </button>

                    <button
                        className="option-btn already"
                        onClick={() => onConfirm('already')}
                    >
                        <span className="option-icon">🔁</span>
                        <span className="option-text">Applied earlier</span>
                    </button>
                </div>

                <button className="close-btn" onClick={onClose}>
                    ✕
                </button>
            </div>
        </div>
    );
}

export default ApplyPopup;
