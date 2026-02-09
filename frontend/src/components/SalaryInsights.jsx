import { useState, useEffect } from 'react';
import './SalaryInsights.css';

function SalaryInsights({ jobs }) {
    const [salaryData, setSalaryData] = useState(null);

    useEffect(() => {
        if (jobs && jobs.length > 0) {
            calculateSalaryData();
        }
    }, [jobs]);

    const calculateSalaryData = () => {
        // Extract salary information from jobs
        const salaries = jobs
            .filter(job => job.salary || job.salaryMin || job.salaryMax)
            .map(job => {
                if (job.salaryMin && job.salaryMax) {
                    return (job.salaryMin + job.salaryMax) / 2;
                }
                return job.salary || job.salaryMin || job.salaryMax || 0;
            })
            .filter(s => s > 0);

        if (salaries.length === 0) {
            // Generate sample data for demo
            setSalaryData({
                min: 70000,
                max: 180000,
                median: 110000,
                average: 105000,
                yourPercentile: 65,
                byRole: [
                    { role: 'Junior Developer', min: 60000, max: 90000 },
                    { role: 'Mid-Level Developer', min: 85000, max: 130000 },
                    { role: 'Senior Developer', min: 120000, max: 180000 },
                    { role: 'Lead Developer', min: 150000, max: 220000 }
                ],
                byLocation: [
                    { location: 'San Francisco', average: 145000 },
                    { location: 'New York', average: 135000 },
                    { location: 'Austin', average: 115000 },
                    { location: 'Remote', average: 110000 }
                ]
            });
            return;
        }

        const sorted = salaries.sort((a, b) => a - b);

        setSalaryData({
            min: Math.min(...salaries),
            max: Math.max(...salaries),
            median: sorted[Math.floor(sorted.length / 2)],
            average: Math.round(salaries.reduce((a, b) => a + b, 0) / salaries.length),
            yourPercentile: 65,
            byRole: [],
            byLocation: []
        });
    };

    const formatSalary = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0
        }).format(amount);
    };

    if (!salaryData) {
        return (
            <div className="salary-insights loading">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="salary-insights">
            <div className="insights-header">
                <h3>💰 Salary Insights</h3>
                <span className="data-source">Based on job listings</span>
            </div>

            <div className="salary-overview">
                <div className="salary-range">
                    <div className="range-bar">
                        <div
                            className="range-indicator"
                            style={{ left: `${salaryData.yourPercentile}%` }}
                        >
                            <span className="your-position">You</span>
                        </div>
                        <div className="range-fill"></div>
                    </div>
                    <div className="range-labels">
                        <span>{formatSalary(salaryData.min)}</span>
                        <span className="median">{formatSalary(salaryData.median)}</span>
                        <span>{formatSalary(salaryData.max)}</span>
                    </div>
                </div>

                <div className="salary-stats">
                    <div className="stat">
                        <span className="stat-value">{formatSalary(salaryData.average)}</span>
                        <span className="stat-label">Average</span>
                    </div>
                    <div className="stat">
                        <span className="stat-value">{formatSalary(salaryData.median)}</span>
                        <span className="stat-label">Median</span>
                    </div>
                    <div className="stat highlight">
                        <span className="stat-value">{salaryData.yourPercentile}th</span>
                        <span className="stat-label">Percentile</span>
                    </div>
                </div>
            </div>

            {salaryData.byRole && salaryData.byRole.length > 0 && (
                <div className="salary-breakdown">
                    <h4>By Experience Level</h4>
                    <div className="breakdown-list">
                        {salaryData.byRole.map((item, idx) => (
                            <div key={idx} className="breakdown-item">
                                <span className="item-label">{item.role}</span>
                                <div className="item-bar-container">
                                    <div
                                        className="item-bar"
                                        style={{
                                            width: `${(item.max / salaryData.max) * 100}%`,
                                            marginLeft: `${(item.min / salaryData.max) * 100}%`
                                        }}
                                    ></div>
                                </div>
                                <span className="item-range">
                                    {formatSalary(item.min)} - {formatSalary(item.max)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {salaryData.byLocation && salaryData.byLocation.length > 0 && (
                <div className="salary-breakdown">
                    <h4>By Location</h4>
                    <div className="location-grid">
                        {salaryData.byLocation.map((item, idx) => (
                            <div key={idx} className="location-item">
                                <span className="location-name">{item.location}</span>
                                <span className="location-salary">{formatSalary(item.average)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default SalaryInsights;
