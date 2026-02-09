import { useState, useEffect } from 'react';
import { applicationsAPI } from '../services/api';
import ApplicationTimeline from '../components/ApplicationTimeline';
import AnalyticsCharts from '../components/AnalyticsCharts';
import { exportToPDF, exportToCSV } from '../services/ExportService';
import './Dashboard.css';

function Dashboard() {
    const [applications, setApplications] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedApp, setSelectedApp] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [appsResponse, statsResponse] = await Promise.all([
                applicationsAPI.getAll(),
                applicationsAPI.getStats()
            ]);
            setApplications(appsResponse.data.applications);
            setStats(statsResponse.data.stats);
        } catch (error) {
            console.error('Failed to fetch applications:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, newStatus) => {
        try {
            await applicationsAPI.update(id, { status: newStatus });
            fetchData(); // Refresh data
        } catch (error) {
            console.error('Failed to update status:', error);
        }
    };

    const deleteApplication = async (id) => {
        if (!confirm('Are you sure you want to delete this application?')) return;

        try {
            await applicationsAPI.delete(id);
            fetchData();
        } catch (error) {
            console.error('Failed to delete application:', error);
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
        <div className="dashboard-page">
            <div className="page-header">
                <div>
                    <h1>Applications Dashboard</h1>
                    <p>Track and manage your job applications</p>
                </div>
                <div className="header-actions">
                    <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => exportToCSV(applications)}
                        disabled={applications.length === 0}
                    >
                        📄 Export CSV
                    </button>
                    <button
                        className="btn btn-primary btn-sm"
                        onClick={() => exportToPDF(applications, stats)}
                        disabled={applications.length === 0}
                    >
                        📑 Export PDF
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            {stats && (
                <div className="stats-grid">
                    <div className="stat-card total">
                        <div className="stat-number">{stats.total}</div>
                        <div className="stat-label">Total Applications</div>
                    </div>
                    <div className="stat-card applied">
                        <div className="stat-number">{stats.applied}</div>
                        <div className="stat-label">Applied</div>
                    </div>
                    <div className="stat-card interview">
                        <div className="stat-number">{stats.interview}</div>
                        <div className="stat-label">Interview</div>
                    </div>
                    <div className="stat-card offer">
                        <div className="stat-number">{stats.offer}</div>
                        <div className="stat-label">Offers</div>
                    </div>
                    <div className="stat-card rejected">
                        <div className="stat-number">{stats.rejected}</div>
                        <div className="stat-label">Rejected</div>
                    </div>
                </div>
            )}

            {/* Applications List */}
            {applications.length === 0 ? (
                <div className="empty-state">
                    <div className="icon">📋</div>
                    <h3>No applications yet</h3>
                    <p>Start applying to jobs and track your progress here</p>
                </div>
            ) : (
                <div className="applications-list">
                    {applications.map((app) => (
                        <div key={app.id} className="application-card">
                            <div className="application-main">
                                <div className="application-info">
                                    <h3>{app.jobTitle}</h3>
                                    <p className="company">{app.company}</p>
                                    {app.location && <p className="location">📍 {app.location}</p>}
                                </div>
                                <div className="application-status">
                                    <span className={`status-badge ${app.status}`}>
                                        {app.status}
                                    </span>
                                </div>
                            </div>

                            <div className="application-actions">
                                <select
                                    value={app.status}
                                    onChange={(e) => updateStatus(app.id, e.target.value)}
                                    className="input status-select"
                                >
                                    <option value="applied">Applied</option>
                                    <option value="interview">Interview</option>
                                    <option value="offer">Offer</option>
                                    <option value="rejected">Rejected</option>
                                </select>

                                <button
                                    className="btn btn-secondary btn-sm"
                                    onClick={() => setSelectedApp(selectedApp === app.id ? null : app.id)}
                                >
                                    {selectedApp === app.id ? 'Hide' : 'Timeline'}
                                </button>

                                <button
                                    className="btn btn-danger btn-sm"
                                    onClick={() => deleteApplication(app.id)}
                                >
                                    Delete
                                </button>
                            </div>

                            {selectedApp === app.id && (
                                <ApplicationTimeline timeline={app.timeline} />
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Analytics Charts */}
            <AnalyticsCharts stats={stats} applications={applications} />
        </div>
    );
}

export default Dashboard;
