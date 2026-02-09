import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import './AnalyticsCharts.css';

const COLORS = {
    primary: '#06b6d4',
    secondary: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    purple: '#8b5cf6'
};

function AnalyticsCharts({ stats, applications }) {
    // Prepare pie chart data
    const pieData = [
        { name: 'Applied', value: stats?.applied || 0, color: COLORS.primary },
        { name: 'Interview', value: stats?.interview || 0, color: COLORS.warning },
        { name: 'Offer', value: stats?.offer || 0, color: COLORS.secondary },
        { name: 'Rejected', value: stats?.rejected || 0, color: COLORS.danger }
    ].filter(item => item.value > 0);

    // Prepare weekly applications data
    const getWeeklyData = () => {
        const weeks = {};
        const now = new Date();

        // Initialize last 8 weeks
        for (let i = 7; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - (i * 7));
            const weekKey = `Week ${8 - i}`;
            weeks[weekKey] = { name: weekKey, applications: 0, interviews: 0 };
        }

        // Count applications per week
        applications?.forEach(app => {
            const appDate = new Date(app.appliedAt);
            const weeksAgo = Math.floor((now - appDate) / (7 * 24 * 60 * 60 * 1000));
            if (weeksAgo < 8) {
                const weekKey = `Week ${8 - weeksAgo}`;
                if (weeks[weekKey]) {
                    weeks[weekKey].applications++;
                    if (app.status === 'interview' || app.status === 'offer') {
                        weeks[weekKey].interviews++;
                    }
                }
            }
        });

        return Object.values(weeks);
    };

    // Prepare company success data
    const getCompanyData = () => {
        const companies = {};

        applications?.forEach(app => {
            if (!companies[app.company]) {
                companies[app.company] = { total: 0, successful: 0 };
            }
            companies[app.company].total++;
            if (app.status === 'interview' || app.status === 'offer') {
                companies[app.company].successful++;
            }
        });

        return Object.entries(companies)
            .map(([name, data]) => ({
                name: name.length > 15 ? name.slice(0, 15) + '...' : name,
                applications: data.total,
                success: data.successful
            }))
            .slice(0, 6); // Top 6 companies
    };

    const weeklyData = getWeeklyData();
    const companyData = getCompanyData();

    // Calculate success rate
    const successRate = stats?.total > 0
        ? Math.round(((stats?.interview || 0) + (stats?.offer || 0)) / stats.total * 100)
        : 0;

    return (
        <div className="analytics-section">
            <h2 className="section-title">📊 Analytics</h2>

            <div className="charts-grid">
                {/* Status Distribution */}
                <div className="chart-card">
                    <h3>Application Status</h3>
                    {pieData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={200}>
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={50}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        background: 'var(--bg-card-solid)',
                                        border: '1px solid var(--border-color)',
                                        borderRadius: '8px'
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="chart-empty">No data yet</div>
                    )}
                    <div className="chart-legend">
                        {pieData.map((entry, index) => (
                            <div key={index} className="legend-item">
                                <span className="legend-dot" style={{ background: entry.color }}></span>
                                <span>{entry.name}: {entry.value}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Weekly Trend */}
                <div className="chart-card">
                    <h3>Weekly Applications</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={weeklyData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                            <XAxis
                                dataKey="name"
                                stroke="var(--text-muted)"
                                tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                            />
                            <YAxis
                                stroke="var(--text-muted)"
                                tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                            />
                            <Tooltip
                                contentStyle={{
                                    background: 'var(--bg-card-solid)',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '8px'
                                }}
                            />
                            <Line
                                type="monotone"
                                dataKey="applications"
                                stroke={COLORS.primary}
                                strokeWidth={2}
                                dot={{ fill: COLORS.primary }}
                            />
                            <Line
                                type="monotone"
                                dataKey="interviews"
                                stroke={COLORS.secondary}
                                strokeWidth={2}
                                dot={{ fill: COLORS.secondary }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Success Rate */}
                <div className="chart-card success-rate-card">
                    <h3>Success Rate</h3>
                    <div className="success-rate-circle">
                        <svg viewBox="0 0 100 100" className="success-ring">
                            <circle
                                cx="50"
                                cy="50"
                                r="45"
                                fill="none"
                                stroke="var(--border-color)"
                                strokeWidth="8"
                            />
                            <circle
                                cx="50"
                                cy="50"
                                r="45"
                                fill="none"
                                stroke={COLORS.primary}
                                strokeWidth="8"
                                strokeLinecap="round"
                                strokeDasharray={`${successRate * 2.83} 283`}
                                transform="rotate(-90 50 50)"
                            />
                        </svg>
                        <div className="success-rate-value">{successRate}%</div>
                    </div>
                    <p className="success-rate-label">Response Rate</p>
                </div>

                {/* Top Companies */}
                <div className="chart-card wide">
                    <h3>Top Companies</h3>
                    {companyData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={200}>
                            <BarChart data={companyData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                                <XAxis
                                    type="number"
                                    stroke="var(--text-muted)"
                                    tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                                />
                                <YAxis
                                    type="category"
                                    dataKey="name"
                                    stroke="var(--text-muted)"
                                    tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                                    width={80}
                                />
                                <Tooltip
                                    contentStyle={{
                                        background: 'var(--bg-card-solid)',
                                        border: '1px solid var(--border-color)',
                                        borderRadius: '8px'
                                    }}
                                />
                                <Bar dataKey="applications" fill={COLORS.primary} name="Applications" />
                                <Bar dataKey="success" fill={COLORS.secondary} name="Responses" />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="chart-empty">No company data yet</div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AnalyticsCharts;
