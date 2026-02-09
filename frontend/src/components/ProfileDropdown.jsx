import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './ProfileDropdown.css';

function ProfileDropdown({ user, onLogout }) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);
    const navigate = useNavigate();

    // Get initials from name
    const getInitials = (name) => {
        if (!name) return '?';
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="profile-dropdown" ref={dropdownRef}>
            <button
                className="profile-trigger"
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
            >
                {user?.avatar ? (
                    <img src={user.avatar} alt={user.name} className="profile-avatar" />
                ) : (
                    <div className="profile-avatar-fallback">
                        {getInitials(user?.name || user?.email)}
                    </div>
                )}
                <span className="profile-name">{user?.name || user?.email}</span>
                <span className="profile-chevron">{isOpen ? '▲' : '▼'}</span>
            </button>

            {isOpen && (
                <div className="profile-menu">
                    <div className="profile-menu-header">
                        <div className="profile-menu-avatar">
                            {user?.avatar ? (
                                <img src={user.avatar} alt={user.name} />
                            ) : (
                                <div className="profile-avatar-fallback large">
                                    {getInitials(user?.name || user?.email)}
                                </div>
                            )}
                        </div>
                        <div className="profile-menu-info">
                            <span className="profile-menu-name">{user?.name}</span>
                            <span className="profile-menu-email">{user?.email}</span>
                        </div>
                    </div>

                    <div className="profile-menu-divider"></div>

                    <button
                        className="profile-menu-item"
                        onClick={() => { navigate('/profile'); setIsOpen(false); }}
                    >
                        <span className="profile-menu-icon">⚙️</span>
                        Settings
                    </button>

                    <button
                        className="profile-menu-item"
                        onClick={() => { navigate('/collections'); setIsOpen(false); }}
                    >
                        <span className="profile-menu-icon">📁</span>
                        Collections
                    </button>

                    <div className="profile-menu-divider"></div>

                    <button
                        className="profile-menu-item danger"
                        onClick={() => { onLogout(); setIsOpen(false); }}
                    >
                        <span className="profile-menu-icon">🚪</span>
                        Sign Out
                    </button>
                </div>
            )}
        </div>
    );
}

export default ProfileDropdown;
