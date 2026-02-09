import { useState } from 'react';
import './InterviewModal.css';

function InterviewModal({ application, onSave, onClose }) {
    const [formData, setFormData] = useState({
        interviewDate: application?.interviewDate || '',
        interviewTime: application?.interviewTime || '',
        interviewType: application?.interviewType || 'video',
        interviewLocation: application?.interviewLocation || '',
        interviewNotes: application?.interviewNotes || ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="interview-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>📅 Schedule Interview</h3>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <div className="modal-job-info">
                    <h4>{application?.jobTitle}</h4>
                    <p>{application?.company}</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Date</label>
                            <input
                                type="date"
                                className="input"
                                value={formData.interviewDate}
                                onChange={(e) => setFormData({ ...formData, interviewDate: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Time</label>
                            <input
                                type="time"
                                className="input"
                                value={formData.interviewTime}
                                onChange={(e) => setFormData({ ...formData, interviewTime: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Interview Type</label>
                        <div className="type-selector">
                            {['video', 'phone', 'onsite'].map(type => (
                                <button
                                    key={type}
                                    type="button"
                                    className={`type-option ${formData.interviewType === type ? 'selected' : ''}`}
                                    onClick={() => setFormData({ ...formData, interviewType: type })}
                                >
                                    {type === 'video' && '📹'}
                                    {type === 'phone' && '📞'}
                                    {type === 'onsite' && '🏢'}
                                    <span>{type.charAt(0).toUpperCase() + type.slice(1)}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {formData.interviewType === 'onsite' && (
                        <div className="form-group">
                            <label>Location</label>
                            <input
                                type="text"
                                className="input"
                                placeholder="Office address..."
                                value={formData.interviewLocation}
                                onChange={(e) => setFormData({ ...formData, interviewLocation: e.target.value })}
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <label>Notes</label>
                        <textarea
                            className="input"
                            rows="3"
                            placeholder="Interviewer names, preparation notes..."
                            value={formData.interviewNotes}
                            onChange={(e) => setFormData({ ...formData, interviewNotes: e.target.value })}
                        />
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                            Save Interview
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default InterviewModal;
