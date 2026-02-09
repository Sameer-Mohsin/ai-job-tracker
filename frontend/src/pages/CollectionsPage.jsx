import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobsAPI } from '../services/api';
import './CollectionsPage.css';

function CollectionsPage() {
    const navigate = useNavigate();
    const [collections, setCollections] = useState(() => {
        const saved = localStorage.getItem('collections');
        return saved ? JSON.parse(saved) : [
            { id: '1', name: 'Dream Jobs', icon: '⭐', jobIds: [] },
            { id: '2', name: 'Remote Positions', icon: '🏠', jobIds: [] },
            { id: '3', name: 'High Priority', icon: '🔥', jobIds: [] }
        ];
    });
    const [selectedCollection, setSelectedCollection] = useState(null);
    const [savedJobs, setSavedJobs] = useState([]);
    const [showNewModal, setShowNewModal] = useState(false);
    const [newCollection, setNewCollection] = useState({ name: '', icon: '📁' });

    useEffect(() => {
        localStorage.setItem('collections', JSON.stringify(collections));
    }, [collections]);

    useEffect(() => {
        if (selectedCollection) {
            loadCollectionJobs();
        }
    }, [selectedCollection]);

    const loadCollectionJobs = async () => {
        // For now, get jobs from localStorage saved jobs
        const savedJobsData = JSON.parse(localStorage.getItem('savedJobs') || '[]');
        const collection = collections.find(c => c.id === selectedCollection);
        if (collection) {
            const filtered = savedJobsData.filter(job => collection.jobIds.includes(job.id));
            setSavedJobs(filtered);
        }
    };

    const createCollection = () => {
        if (!newCollection.name.trim()) return;

        const collection = {
            id: Date.now().toString(),
            name: newCollection.name,
            icon: newCollection.icon,
            jobIds: []
        };

        setCollections([...collections, collection]);
        setNewCollection({ name: '', icon: '📁' });
        setShowNewModal(false);
    };

    const deleteCollection = (id) => {
        if (confirm('Delete this collection?')) {
            setCollections(collections.filter(c => c.id !== id));
            if (selectedCollection === id) {
                setSelectedCollection(null);
            }
        }
    };

    const removeJobFromCollection = (jobId) => {
        setCollections(collections.map(c => {
            if (c.id === selectedCollection) {
                return { ...c, jobIds: c.jobIds.filter(id => id !== jobId) };
            }
            return c;
        }));
        setSavedJobs(savedJobs.filter(job => job.id !== jobId));
    };

    const icons = ['📁', '⭐', '🔥', '🏠', '💼', '🎯', '📌', '💡', '🚀', '💰'];

    return (
        <div className="collections-page">
            <div className="page-header">
                <h1>📁 Job Collections</h1>
                <p>Organize saved jobs into custom collections</p>
            </div>

            <div className="collections-layout">
                {/* Sidebar */}
                <div className="collections-sidebar">
                    <div className="sidebar-header">
                        <h3>Collections</h3>
                        <button
                            className="btn btn-primary btn-sm"
                            onClick={() => setShowNewModal(true)}
                        >
                            + New
                        </button>
                    </div>

                    <div className="collections-list">
                        {collections.map(collection => (
                            <div
                                key={collection.id}
                                className={`collection-item ${selectedCollection === collection.id ? 'active' : ''}`}
                                onClick={() => setSelectedCollection(collection.id)}
                            >
                                <span className="collection-icon">{collection.icon}</span>
                                <span className="collection-name">{collection.name}</span>
                                <span className="collection-count">{collection.jobIds.length}</span>
                                <button
                                    className="collection-delete"
                                    onClick={(e) => { e.stopPropagation(); deleteCollection(collection.id); }}
                                >
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Content */}
                <div className="collections-content">
                    {selectedCollection ? (
                        <>
                            <div className="content-header">
                                <h2>
                                    {collections.find(c => c.id === selectedCollection)?.icon}{' '}
                                    {collections.find(c => c.id === selectedCollection)?.name}
                                </h2>
                            </div>

                            {savedJobs.length === 0 ? (
                                <div className="empty-state">
                                    <div className="icon">📂</div>
                                    <h3>No jobs in this collection</h3>
                                    <p>Save jobs from the Jobs page and add them to collections</p>
                                    <button
                                        className="btn btn-primary"
                                        onClick={() => navigate('/jobs')}
                                    >
                                        Browse Jobs
                                    </button>
                                </div>
                            ) : (
                                <div className="saved-jobs-grid">
                                    {savedJobs.map(job => (
                                        <div key={job.id} className="saved-job-card">
                                            <div className="job-info">
                                                <h4>{job.title}</h4>
                                                <p className="company">{job.company}</p>
                                                <p className="location">{job.location}</p>
                                            </div>
                                            <div className="job-actions">
                                                <button
                                                    className="btn btn-secondary btn-sm"
                                                    onClick={() => removeJobFromCollection(job.id)}
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="empty-state">
                            <div className="icon">👈</div>
                            <h3>Select a collection</h3>
                            <p>Choose a collection from the sidebar to view its jobs</p>
                        </div>
                    )}
                </div>
            </div>

            {/* New Collection Modal */}
            {showNewModal && (
                <div className="modal-overlay" onClick={() => setShowNewModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <h3>Create Collection</h3>

                        <div className="form-group">
                            <label>Collection Name</label>
                            <input
                                type="text"
                                className="input"
                                value={newCollection.name}
                                onChange={(e) => setNewCollection({ ...newCollection, name: e.target.value })}
                                placeholder="e.g., Tech Startups"
                            />
                        </div>

                        <div className="form-group">
                            <label>Icon</label>
                            <div className="icon-picker">
                                {icons.map(icon => (
                                    <button
                                        key={icon}
                                        className={`icon-option ${newCollection.icon === icon ? 'selected' : ''}`}
                                        onClick={() => setNewCollection({ ...newCollection, icon })}
                                    >
                                        {icon}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="modal-actions">
                            <button className="btn btn-secondary" onClick={() => setShowNewModal(false)}>
                                Cancel
                            </button>
                            <button className="btn btn-primary" onClick={createCollection}>
                                Create
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default CollectionsPage;
