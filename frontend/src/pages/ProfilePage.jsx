import { useState, useRef } from 'react';
import { authAPI } from '../services/api';
import './ProfilePage.css';

function ProfilePage({ user, onUserUpdate }) {
    const [name, setName] = useState(user?.name || '');
    const [avatar, setAvatar] = useState(user?.avatar || null);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const fileInputRef = useRef(null);

    const getInitials = (name) => {
        if (!name) return '?';
        return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    };

    const handleAvatarChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatar(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        setMessage('');

        try {
            // For now, save to localStorage (backend update can be added later)
            const updatedUser = { ...user, name, avatar };
            localStorage.setItem('user', JSON.stringify(updatedUser));

            if (onUserUpdate) {
                onUserUpdate(updatedUser);
            }

            setMessage('Profile updated successfully!');
        } catch (error) {
            setMessage('Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="profile-page">
            <div className="page-header">
                <h1>Profile Settings</h1>
                <p>Manage your account and preferences</p>
            </div>

            <div className="profile-content">
                <div className="profile-card">
                    <h2>Account Information</h2>

                    {/* Avatar Section */}
                    <div className="avatar-section">
                        <div
                            className="avatar-large"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            {avatar ? (
                                <img src={avatar} alt="Profile" />
                            ) : (
                                <span className="avatar-initials">{getInitials(name)}</span>
                            )}
                            <div className="avatar-overlay">
                                <span>📷</span>
                            </div>
                        </div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarChange}
                            style={{ display: 'none' }}
                        />
                        <p className="avatar-hint">Click to upload photo</p>
                    </div>

                    {/* Form Fields */}
                    <div className="profile-form">
                        <div className="form-group">
                            <label>Full Name</label>
                            <input
                                type="text"
                                className="input"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Your name"
                            />
                        </div>

                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                className="input"
                                value={user?.email || ''}
                                disabled
                            />
                            <span className="form-hint">Email cannot be changed</span>
                        </div>
                    </div>

                    {message && (
                        <div className={`message ${message.includes('Failed') ? 'error' : 'success'}`}>
                            {message}
                        </div>
                    )}

                    <button
                        className="btn btn-primary"
                        onClick={handleSave}
                        disabled={saving}
                    >
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>

                {/* Preferences Card */}
                <div className="profile-card">
                    <h2>Preferences</h2>

                    <div className="preference-item">
                        <div className="preference-info">
                            <h4>Email Notifications</h4>
                            <p>Receive updates about your applications</p>
                        </div>
                        <label className="toggle-switch">
                            <input type="checkbox" defaultChecked />
                            <span className="toggle-slider"></span>
                        </label>
                    </div>

                    <div className="preference-item">
                        <div className="preference-info">
                            <h4>Interview Reminders</h4>
                            <p>Get notified before scheduled interviews</p>
                        </div>
                        <label className="toggle-switch">
                            <input type="checkbox" defaultChecked />
                            <span className="toggle-slider"></span>
                        </label>
                    </div>

                    <div className="preference-item">
                        <div className="preference-info">
                            <h4>Weekly Summary</h4>
                            <p>Receive weekly application summary</p>
                        </div>
                        <label className="toggle-switch">
                            <input type="checkbox" />
                            <span className="toggle-slider"></span>
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProfilePage;
