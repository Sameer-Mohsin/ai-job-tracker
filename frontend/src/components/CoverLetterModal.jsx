import { useState } from 'react';
import { assistantAPI } from '../services/api';
import './CoverLetterModal.css';

function CoverLetterModal({ job, onClose }) {
    const [coverLetter, setCoverLetter] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const generateCoverLetter = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await assistantAPI.chat(
                `Generate a professional cover letter for this job position:
                
Job Title: ${job.title}
Company: ${job.company}
Location: ${job.location || 'Not specified'}
Description: ${job.description || 'Full-stack developer position'}

Please create a compelling, personalized cover letter that:
1. Shows enthusiasm for the role
2. Highlights relevant skills matching the job
3. Demonstrates knowledge of the company
4. Is professional but personable
5. Is about 3 paragraphs long`
            );

            setCoverLetter(response.data.response || response.data.message || 'Unable to generate cover letter. Please try again.');
        } catch (err) {
            // Fallback template if AI is unavailable
            setCoverLetter(`Dear Hiring Manager,

I am writing to express my strong interest in the ${job.title} position at ${job.company}. With my background in software development and passion for creating impactful solutions, I believe I would be a valuable addition to your team.

Throughout my career, I have developed expertise in modern web technologies and have consistently delivered high-quality work on complex projects. I am particularly excited about this opportunity because it aligns perfectly with my skills and career goals.

I would welcome the opportunity to discuss how my experience and enthusiasm can contribute to ${job.company}'s continued success. Thank you for considering my application.

Best regards`);
            setError('AI unavailable - showing template. Edit as needed.');
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(coverLetter);
        alert('Copied to clipboard!');
    };

    const downloadAsText = () => {
        const blob = new Blob([coverLetter], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `cover-letter-${job.company.replace(/\s+/g, '-').toLowerCase()}.txt`;
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="cover-letter-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <div>
                        <h3>✉️ Cover Letter Generator</h3>
                        <p>{job.title} at {job.company}</p>
                    </div>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <div className="modal-body">
                    {!coverLetter && !loading && (
                        <div className="generate-prompt">
                            <div className="prompt-icon">📝</div>
                            <h4>Generate a Cover Letter</h4>
                            <p>Use AI to create a personalized cover letter tailored to this job position.</p>
                            <button
                                className="btn btn-primary btn-lg"
                                onClick={generateCoverLetter}
                            >
                                ✨ Generate with AI
                            </button>
                        </div>
                    )}

                    {loading && (
                        <div className="generating">
                            <div className="spinner"></div>
                            <p>Generating your cover letter...</p>
                        </div>
                    )}

                    {coverLetter && (
                        <>
                            {error && <div className="warning-banner">{error}</div>}
                            <textarea
                                className="cover-letter-editor"
                                value={coverLetter}
                                onChange={(e) => setCoverLetter(e.target.value)}
                                rows={15}
                            />
                        </>
                    )}
                </div>

                {coverLetter && (
                    <div className="modal-footer">
                        <button
                            className="btn btn-secondary"
                            onClick={generateCoverLetter}
                            disabled={loading}
                        >
                            🔄 Regenerate
                        </button>
                        <div className="footer-right">
                            <button className="btn btn-secondary" onClick={copyToClipboard}>
                                📋 Copy
                            </button>
                            <button className="btn btn-primary" onClick={downloadAsText}>
                                ⬇️ Download
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default CoverLetterModal;
