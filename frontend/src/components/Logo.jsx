import { useTheme } from '../context/ThemeContext';
import './Logo.css';

function Logo({ size = 'medium', showText = true }) {
    const { theme } = useTheme();

    const sizes = {
        small: { icon: 32, text: '1rem' },
        medium: { icon: 40, text: '1.5rem' },
        large: { icon: 56, text: '2rem' }
    };

    const { icon, text } = sizes[size];

    return (
        <div className="logo-container">
            <svg
                width={icon}
                height={icon}
                viewBox="0 0 100 100"
                className="logo-icon"
            >
                <defs>
                    <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#06b6d4" />
                        <stop offset="50%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                    <filter id="glow">
                        <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {/* Outer circle */}
                <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="url(#logoGradient)"
                    strokeWidth="4"
                    filter="url(#glow)"
                />

                {/* Target rings */}
                <circle cx="50" cy="50" r="32" fill="none" stroke="url(#logoGradient)" strokeWidth="2" opacity="0.6" />
                <circle cx="50" cy="50" r="20" fill="none" stroke="url(#logoGradient)" strokeWidth="2" opacity="0.4" />

                {/* Center dot */}
                <circle cx="50" cy="50" r="8" fill="url(#logoGradient)" filter="url(#glow)" />

                {/* Arrow/dart pointing to center */}
                <path
                    d="M75 25 L55 45 L60 48 L50 50 L52 40 L55 45 L75 25"
                    fill="url(#logoGradient)"
                    filter="url(#glow)"
                />
            </svg>

            {showText && (
                <span className="logo-text" style={{ fontSize: text }}>
                    AI Job Tracker
                </span>
            )}
        </div>
    );
}

export default Logo;
