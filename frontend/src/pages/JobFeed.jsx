import { useState, useEffect } from 'react';
import { useFilters } from '../context/FilterContext';
import { jobsAPI } from '../services/api';
import JobCard from '../components/JobCard';
import Filters from '../components/Filters';
import ApplyPopup from '../components/ApplyPopup';
import './JobFeed.css';

function JobFeed() {
    const { filters } = useFilters();
    const [jobs, setJobs] = useState([]);
    const [topMatches, setTopMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [hasResume, setHasResume] = useState(false);
    const [applyPopup, setApplyPopup] = useState(null);
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        total: 0
    });

    // Fetch jobs when filters change
    useEffect(() => {
        fetchJobs();
    }, [filters]);

    // Fetch top matches on mount
    useEffect(() => {
        fetchTopMatches();
    }, []);

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const params = {
                page: 1,
                limit: 20,
                ...filters,
                skills: filters.skills?.join(',') || ''
            };

            // Remove empty params
            Object.keys(params).forEach(key => {
                if (!params[key]) delete params[key];
            });

            const response = await jobsAPI.getJobs(params);
            setJobs(response.data.jobs);
            setHasResume(response.data.hasResume);
            setPagination({
                page: response.data.page,
                totalPages: response.data.totalPages,
                total: response.data.total
            });
        } catch (error) {
            console.error('Failed to fetch jobs:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchTopMatches = async () => {
        try {
            const response = await jobsAPI.getMatches();
            setTopMatches(response.data.matches);
        } catch (error) {
            console.error('Failed to fetch top matches:', error);
        }
    };

    const handleApplyClick = (job) => {
        // Open job URL in new tab
        if (job.url) {
            window.open(job.url, '_blank');
        }
        // Show popup after a delay (simulating return from apply page)
        setTimeout(() => {
            setApplyPopup(job);
        }, 1000);
    };

    const handleApplyConfirm = (status) => {
        // Handle based on user selection
        console.log('Apply status:', status, 'for job:', applyPopup?.id);
        setApplyPopup(null);
    };

    return (
        <div className="job-feed-page">
            <div className="page-header">
                <h1>Job Feed</h1>
                <p>
                    {hasResume
                        ? 'Jobs are matched based on your resume. Higher scores = better fit!'
                        : 'Upload your resume to see personalized match scores'}
                </p>
            </div>

            {/* Top Matches Section */}
            {topMatches.length > 0 && (
                <section className="top-matches-section">
                    <h2>⭐ Best Matches for You</h2>
                    <div className="top-matches-grid">
                        {topMatches.slice(0, 4).map((job) => (
                            <JobCard
                                key={job.id}
                                job={job}
                                compact
                                onApply={() => handleApplyClick(job)}
                            />
                        ))}
                    </div>
                </section>
            )}

            {/* Main Content */}
            <div className="job-feed-layout">
                <aside className="filters-sidebar">
                    <Filters />
                </aside>

                <main className="jobs-main">
                    {loading ? (
                        <div className="loading-container">
                            <div className="spinner"></div>
                        </div>
                    ) : jobs.length === 0 ? (
                        <div className="empty-state">
                            <div className="icon">🔍</div>
                            <h3>No jobs found</h3>
                            <p>Try adjusting your filters or search criteria</p>
                        </div>
                    ) : (
                        <>
                            <div className="jobs-header">
                                <span className="jobs-count">
                                    Showing {jobs.length} of {pagination.total} jobs
                                </span>
                            </div>
                            <div className="jobs-grid">
                                {jobs.map((job, index) => (
                                    <div
                                        key={job.id}
                                        className="fade-in"
                                        style={{ animationDelay: `${index * 0.05}s` }}
                                    >
                                        <JobCard
                                            job={job}
                                            onApply={() => handleApplyClick(job)}
                                        />
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </main>
            </div>

            {/* Apply Popup */}
            {applyPopup && (
                <ApplyPopup
                    job={applyPopup}
                    onClose={() => setApplyPopup(null)}
                    onConfirm={handleApplyConfirm}
                />
            )}
        </div>
    );
}

export default JobFeed;
