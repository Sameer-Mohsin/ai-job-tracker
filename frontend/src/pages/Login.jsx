import { useState } from 'react';
import { authAPI } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import './Login.css';

function Login({ onLogin }) {
    const { theme, toggleTheme } = useTheme();
    const [isRegister, setIsRegister] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            let response;
            if (isRegister) {
                response = await authAPI.register(email, password, name);
            } else {
                response = await authAPI.login(email, password);
            }

            onLogin(response.data.user, response.data.token);
        } catch (err) {
            setError(err.response?.data?.error || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const fillTestCredentials = () => {
        setEmail('test@gmail.com');
        setPassword('test@123');
    };

    return (
        <div className="login-page">
            {/* Floating Theme Toggle */}
            <button
                className="theme-toggle theme-toggle-floating"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
                {theme === 'dark' ? '☀️' : '🌙'}
            </button>

            <div className="login-bg">
                <div className="login-bg-gradient"></div>
                <div className="login-bg-shapes">
                    <div className="shape shape-1"></div>
                    <div className="shape shape-2"></div>
                    <div className="shape shape-3"></div>
                </div>
            </div>

            <div className="login-container">
                <div className="login-card">
                    <div className="login-header">
                        <div className="login-logo">🎯</div>
                        <h1>AI Job Tracker</h1>
                        <p>Find jobs that match your skills with AI</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {isRegister && (
                            <div className="input-group">
                                <label htmlFor="name">Full Name</label>
                                <input
                                    id="name"
                                    type="text"
                                    className="input"
                                    placeholder="John Doe"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required={isRegister}
                                />
                            </div>
                        )}

                        <div className="input-group">
                            <label htmlFor="email">Email</label>
                            <input
                                id="email"
                                type="email"
                                className="input"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                type="password"
                                className="input"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        {error && <div className="error-message">{error}</div>}

                        <button
                            type="submit"
                            className="btn btn-primary login-btn"
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="spinner" style={{ width: 20, height: 20 }}></span>
                            ) : (
                                isRegister ? 'Create Account' : 'Sign In'
                            )}
                        </button>
                    </form>

                    <div className="login-divider">
                        <span>or</span>
                    </div>

                    <button
                        type="button"
                        className="btn btn-secondary login-btn"
                        onClick={fillTestCredentials}
                    >
                        Use Test Account
                    </button>

                    <p className="login-switch">
                        {isRegister ? 'Already have an account?' : "Don't have an account?"}
                        <button
                            type="button"
                            className="link-btn"
                            onClick={() => setIsRegister(!isRegister)}
                        >
                            {isRegister ? 'Sign In' : 'Create one'}
                        </button>
                    </p>

                    <div className="login-features">
                        <div className="feature">
                            <span className="feature-icon">📄</span>
                            <span>Upload your resume</span>
                        </div>
                        <div className="feature">
                            <span className="feature-icon">🎯</span>
                            <span>AI-powered matching</span>
                        </div>
                        <div className="feature">
                            <span className="feature-icon">🤖</span>
                            <span>Smart assistant</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;
