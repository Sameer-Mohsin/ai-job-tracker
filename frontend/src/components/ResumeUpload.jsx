import { useState, useRef } from 'react';
import { resumeAPI } from '../services/api';
import './ResumeUpload.css';

function ResumeUpload() {
    const [resume, setResume] = useState(null);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [dragOver, setDragOver] = useState(false);
    const fileInputRef = useRef(null);

    const fetchResume = async () => {
        setLoading(true);
        try {
            const response = await resumeAPI.get();
            if (response.data.hasResume) {
                setResume(response.data);
            }
        } catch (err) {
            console.error('Failed to fetch resume:', err);
        } finally {
            setLoading(false);
        }
    };

    useState(() => {
        fetchResume();
    }, []);

    const handleFileSelect = async (file) => {
        if (!file) return;

        const allowedTypes = ['application/pdf', 'text/plain'];
        if (!allowedTypes.includes(file.type)) {
            setError('Please upload a PDF or TXT file');
            return;
        }

        setError('');
        setSuccess('');
        setUploading(true);

        try {
            const formData = new FormData();
            formData.append('file', file);

            await resumeAPI.upload(formData);
            setSuccess('Resume uploaded successfully!');
            fetchResume();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to upload resume');
        } finally {
            setUploading(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        handleFileSelect(file);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setDragOver(true);
    };

    const handleDragLeave = () => {
        setDragOver(false);
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete your resume?')) return;

        try {
            await resumeAPI.delete();
            setResume(null);
            setSuccess('Resume deleted');
        } catch (err) {
            setError('Failed to delete resume');
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="resume-page">
            <div className="page-header">
                <h1>Your Resume</h1>
                <p>Upload your resume for AI-powered job matching</p>
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            {resume ? (
                <div className="resume-card">
                    <div className="resume-icon">📄</div>
                    <div className="resume-info">
                        <h3>{resume.filename}</h3>
                        <p className="text-muted">
                            Uploaded {new Date(resume.uploadedAt).toLocaleDateString()}
                        </p>
                    </div>

                    <div className="resume-preview">
                        <h4>Preview</h4>
                        <p>{resume.textPreview}</p>
                    </div>

                    <div className="resume-actions">
                        <button
                            className="btn btn-primary"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            Replace Resume
                        </button>
                        <button
                            className="btn btn-danger"
                            onClick={handleDelete}
                        >
                            Delete
                        </button>
                    </div>
                </div>
            ) : (
                <div
                    className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onClick={() => fileInputRef.current?.click()}
                >
                    {uploading ? (
                        <div className="uploading">
                            <div className="spinner"></div>
                            <p>Uploading...</p>
                        </div>
                    ) : (
                        <>
                            <div className="upload-icon">📤</div>
                            <h3>Drag & drop your resume</h3>
                            <p>or click to browse</p>
                            <span className="file-types">PDF or TXT files only</span>
                        </>
                    )}
                </div>
            )}

            <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt"
                onChange={(e) => handleFileSelect(e.target.files[0])}
                style={{ display: 'none' }}
            />

            <div className="resume-info-section">
                <h3>How it works</h3>
                <div className="info-grid">
                    <div className="info-item">
                        <span className="info-icon">1️⃣</span>
                        <div>
                            <h4>Upload</h4>
                            <p>Upload your resume in PDF or TXT format</p>
                        </div>
                    </div>
                    <div className="info-item">
                        <span className="info-icon">2️⃣</span>
                        <div>
                            <h4>AI Analysis</h4>
                            <p>We extract and analyze your skills & experience</p>
                        </div>
                    </div>
                    <div className="info-item">
                        <span className="info-icon">3️⃣</span>
                        <div>
                            <h4>Smart Matching</h4>
                            <p>Each job gets a match score based on your profile</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ResumeUpload;
