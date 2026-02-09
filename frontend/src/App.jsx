import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { FilterProvider } from './context/FilterContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Login from './pages/Login';
import JobFeed from './pages/JobFeed';
import Dashboard from './pages/Dashboard';
import ResumeUpload from './components/ResumeUpload';
import ChatAssistant from './components/ChatAssistant';
import api from './services/api';
import Logo from './components/Logo';
import ProfileDropdown from './components/ProfileDropdown';
import ProfilePage from './pages/ProfilePage';
import CollectionsPage from './pages/CollectionsPage';

function ThemeToggle({ className = '' }) {
    const { theme, toggleTheme } = useTheme();
    return (
        <button
            className={`theme-toggle ${className}`}
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
            {theme === 'dark' ? '☀️' : '🌙'}
        </button>
    );
}

function Navbar({ user, onLogout }) {
    const location = useLocation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const toggleMobileMenu = () => {
        setMobileMenuOpen(!mobileMenuOpen);
    };

    const closeMobileMenu = () => {
        setMobileMenuOpen(false);
    };

    return (
        <nav className="navbar">
            <div className="navbar-content">
                <Link to="/jobs" className="logo-link" onClick={closeMobileMenu}>
                    <Logo size="small" />
                </Link>

                {/* Hamburger Button - Mobile Only */}
                <button
                    className={`hamburger-btn ${mobileMenuOpen ? 'open' : ''}`}
                    onClick={toggleMobileMenu}
                    aria-label="Toggle navigation menu"
                >
                    <span className="hamburger-line"></span>
                    <span className="hamburger-line"></span>
                    <span className="hamburger-line"></span>
                </button>

                {/* Navigation Links */}
                <div className={`nav-links ${mobileMenuOpen ? 'mobile-open' : ''}`}>
                    <Link
                        to="/jobs"
                        className={`nav-link ${location.pathname === '/jobs' ? 'active' : ''}`}
                        onClick={closeMobileMenu}
                    >
                        Jobs
                    </Link>
                    <Link
                        to="/dashboard"
                        className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
                        onClick={closeMobileMenu}
                    >
                        Dashboard
                    </Link>
                    <Link
                        to="/resume"
                        className={`nav-link ${location.pathname === '/resume' ? 'active' : ''}`}
                        onClick={closeMobileMenu}
                    >
                        Resume
                    </Link>
                    <Link
                        to="/collections"
                        className={`nav-link ${location.pathname === '/collections' ? 'active' : ''}`}
                        onClick={closeMobileMenu}
                    >
                        Collections
                    </Link>
                </div>

                {/* Right Side Actions */}
                <div className="nav-actions">
                    <ThemeToggle />
                    <ProfileDropdown user={user} onLogout={onLogout} />
                </div>
            </div>

            {/* Mobile Overlay */}
            {mobileMenuOpen && (
                <div className="mobile-overlay" onClick={closeMobileMenu}></div>
            )}
        </nav>
    );
}

function ProtectedRoute({ children, user }) {
    if (!user) {
        return <Navigate to="/login" replace />;
    }
    return children;
}

function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check for existing token
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');

        if (token && savedUser) {
            setUser(JSON.parse(savedUser));
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
        setLoading(false);
    }, []);

    const handleLogin = (userData, token) => {
        setUser(userData);
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    };

    const handleLogout = () => {
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        delete api.defaults.headers.common['Authorization'];
    };

    if (loading) {
        return (
            <div className="app-container flex-center" style={{ minHeight: '100vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <ThemeProvider>
            <BrowserRouter>
                <FilterProvider>
                    <div className="app-container">
                        {user && <Navbar user={user} onLogout={handleLogout} />}

                        <Routes>
                            <Route
                                path="/login"
                                element={
                                    user ? <Navigate to="/jobs" replace /> : <Login onLogin={handleLogin} />
                                }
                            />
                            <Route
                                path="/jobs"
                                element={
                                    <ProtectedRoute user={user}>
                                        <div className="main-content">
                                            <JobFeed />
                                        </div>
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/dashboard"
                                element={
                                    <ProtectedRoute user={user}>
                                        <div className="main-content">
                                            <Dashboard />
                                        </div>
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/resume"
                                element={
                                    <ProtectedRoute user={user}>
                                        <div className="main-content">
                                            <ResumeUpload />
                                        </div>
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/profile"
                                element={
                                    <ProtectedRoute user={user}>
                                        <div className="main-content">
                                            <ProfilePage user={user} onUserUpdate={setUser} />
                                        </div>
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/collections"
                                element={
                                    <ProtectedRoute user={user}>
                                        <div className="main-content">
                                            <CollectionsPage />
                                        </div>
                                    </ProtectedRoute>
                                }
                            />
                            <Route path="/" element={<Navigate to={user ? "/jobs" : "/login"} replace />} />
                        </Routes>

                        {user && <ChatAssistant />}
                    </div>
                </FilterProvider>
            </BrowserRouter>
        </ThemeProvider>
    );
}

export default App;
