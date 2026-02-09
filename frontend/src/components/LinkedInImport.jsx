import { useState } from 'react';
import { assistantAPI } from '../services/api';
import './LinkedInImport.css';

function LinkedInImport({ onImport, onClose }) {
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [parsedJob, setParsedJob] = useState(null);
    const [error, setError] = useState('');

    const parseLinkedInJob = async () => {
        if (!input.trim()) {
            setError('Please paste a LinkedIn job URL or description');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Try to use AI to parse the job description
            const response = await assistantAPI.chat(
                `Parse this LinkedIn job posting and extract the following information in JSON format:
{
  "title": "Job title",
  "company": "Company name",
  "location": "Job location",
  "type": "full-time/part-time/contract",
  "description": "Brief job description (2-3 sentences)",
  "requirements": ["requirement 1", "requirement 2"],
  "salary": "Salary if mentioned, otherwise null"
}

Job posting:
${input}`
            );

            try {
                const parsed = JSON.parse(response.data.response);
                setParsedJob(parsed);
            } catch {
                // Fallback: try to extract basic info from the text
                setParsedJob(extractBasicInfo(input));
            }
        } catch {
            // Fallback to basic parsing
            setParsedJob(extractBasicInfo(input));
        } finally {
            setLoading(false);
        }
    };

    const extractBasicInfo = (text) => {
        // Very basic regex-based extraction
        const lines = text.split('\n').filter(l => l.trim());

        // Look for LinkedIn URL
        const urlMatch = text.match(/linkedin\.com\/jobs\/view\/([^\/\s]+)/);

        return {
            title: lines[0]?.slice(0, 100) || 'Imported Job',
            company: lines[1]?.slice(0, 50) || 'Unknown Company',
            location: lines.find(l => l.match(/remote|hybrid|onsite|city|state/i))?.slice(0, 50) || 'Not specified',
            type: 'full-time',
            description: lines.slice(0, 3).join(' ').slice(0, 200),
            requirements: [],
            salary: null,
            sourceUrl: urlMatch ? `https://www.linkedin.com/jobs/view/${urlMatch[1]}` : null
        };
    };

    const handleImport = () => {
        if (parsedJob) {
            onImport({
                id: `linkedin-${Date.now()}`,
                ...parsedJob,
                source: 'linkedin'
            });
            onClose();
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="linkedin-import-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header linkedin">
                    <div>
                        <h3>🔗 Import from LinkedIn</h3>
                        <p>Paste a job URL or description</p>
                    </div>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <div className="modal-body">
                    {!parsedJob ? (
                        <>
                            <div className="import-instructions">
                                <div className="instruction-step">
                                    <span className="step-number">1</span>
                                    <span>Copy the LinkedIn job URL or description</span>
                                </div>
                                <div className="instruction-step">
                                    <span className="step-number">2</span>
                                    <span>Paste it below</span>
                                </div>
                                <div className="instruction-step">
                                    <span className="step-number">3</span>
                                    <span>Click "Parse Job" to extract details</span>
                                </div>
                            </div>

                            <textarea
                                className="input linkedin-input"
                                placeholder="Paste LinkedIn job URL or copy the full job description here..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                rows={8}
                            />

                            {error && <div className="error-message">{error}</div>}

                            <button
                                className="btn btn-primary btn-full"
                                onClick={parseLinkedInJob}
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner-small"></span>
                                        Parsing...
                                    </>
                                ) : (
                                    '✨ Parse Job'
                                )}
                            </button>
                        </>
                    ) : (
                        <div className="parsed-result">
                            <h4>Parsed Job Details</h4>

                            <div className="parsed-field">
                                <label>Job Title</label>
                                <input
                                    type="text"
                                    className="input"
                                    value={parsedJob.title}
                                    onChange={(e) => setParsedJob({ ...parsedJob, title: e.target.value })}
                                />
                            </div>

                            <div className="parsed-field">
                                <label>Company</label>
                                <input
                                    type="text"
                                    className="input"
                                    value={parsedJob.company}
                                    onChange={(e) => setParsedJob({ ...parsedJob, company: e.target.value })}
                                />
                            </div>

                            <div className="parsed-row">
                                <div className="parsed-field">
                                    <label>Location</label>
                                    <input
                                        type="text"
                                        className="input"
                                        value={parsedJob.location}
                                        onChange={(e) => setParsedJob({ ...parsedJob, location: e.target.value })}
                                    />
                                </div>
                                <div className="parsed-field">
                                    <label>Type</label>
                                    <select
                                        className="input"
                                        value={parsedJob.type}
                                        onChange={(e) => setParsedJob({ ...parsedJob, type: e.target.value })}
                                    >
                                        <option value="full-time">Full-time</option>
                                        <option value="part-time">Part-time</option>
                                        <option value="contract">Contract</option>
                                        <option value="internship">Internship</option>
                                    </select>
                                </div>
                            </div>

                            <div className="parsed-field">
                                <label>Description</label>
                                <textarea
                                    className="input"
                                    rows={3}
                                    value={parsedJob.description}
                                    onChange={(e) => setParsedJob({ ...parsedJob, description: e.target.value })}
                                />
                            </div>

                            <div className="parsed-actions">
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setParsedJob(null)}
                                >
                                    ← Back
                                </button>
                                <button
                                    className="btn btn-primary"
                                    onClick={handleImport}
                                >
                                    ✓ Import Job
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default LinkedInImport;
