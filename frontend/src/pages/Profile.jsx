import { useSelector } from 'react-redux';
import { User, Mail, Phone, Award, Leaf, TrendingUp } from 'lucide-react';
import './Profile.css';

function Profile() {
    const { user } = useSelector((state) => state.auth);

    if (!user) {
        return null;
    }

    return (
        <div className="profile-page">
            <div className="container">
                <div className="profile-grid">
                    {/* User Info Card */}
                    <div className="profile-card card">
                        <div className="profile-header">
                            <div className="profile-avatar">
                                <User size={48} />
                            </div>
                            <h2 className="profile-name">
                                {user.firstName} {user.lastName}
                            </h2>
                            <p className="profile-role">{user.role}</p>
                        </div>

                        <div className="profile-info">
                            <div className="info-item">
                                <Mail size={18} />
                                <div>
                                    <div className="info-label">Email</div>
                                    <div className="info-value">{user.email}</div>
                                </div>
                            </div>

                            {user.phone && (
                                <div className="info-item">
                                    <Phone size={18} />
                                    <div>
                                        <div className="info-label">Phone</div>
                                        <div className="info-value">{user.phone}</div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <button className="btn btn-secondary btn-block">
                            Edit Profile
                        </button>
                    </div>

                    {/* Stats Cards */}
                    <div className="stats-grid">
                        <div className="stat-card card">
                            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                                <Award size={24} />
                            </div>
                            <div className="stat-content">
                                <div className="stat-value">{user.totalPoints || 0}</div>
                                <div className="stat-label">Reward Points</div>
                            </div>
                        </div>

                        <div className="stat-card card">
                            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}>
                                <Leaf size={24} />
                            </div>
                            <div className="stat-content">
                                <div className="stat-value">{user.co2Saved?.toFixed(1) || 0} kg</div>
                                <div className="stat-label">CO₂ Saved</div>
                            </div>
                        </div>

                        <div className="stat-card card">
                            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)' }}>
                                <TrendingUp size={24} />
                            </div>
                            <div className="stat-content">
                                <div className="stat-value">0</div>
                                <div className="stat-label">Total Sessions</div>
                            </div>
                        </div>
                    </div>

                    {/* Environmental Impact */}
                    <div className="impact-card card">
                        <h3 className="card-title">
                            <Leaf size={24} />
                            Environmental Impact
                        </h3>
                        <p className="card-description">
                            Your contribution to a greener future
                        </p>

                        <div className="impact-stats">
                            <div className="impact-item">
                                <div className="impact-value gradient-text">
                                    {user.co2Saved?.toFixed(1) || 0} kg
                                </div>
                                <div className="impact-label">CO₂ Emissions Saved</div>
                                <div className="impact-comparison">
                                    Equivalent to planting {Math.floor((user.co2Saved || 0) / 21)} trees
                                </div>
                            </div>

                            <div className="impact-visual">
                                <div className="progress-ring">
                                    <svg width="200" height="200">
                                        <circle
                                            cx="100"
                                            cy="100"
                                            r="90"
                                            fill="none"
                                            stroke="var(--color-surface-light)"
                                            strokeWidth="12"
                                        />
                                        <circle
                                            cx="100"
                                            cy="100"
                                            r="90"
                                            fill="none"
                                            stroke="var(--color-primary)"
                                            strokeWidth="12"
                                            strokeDasharray="565"
                                            strokeDashoffset="200"
                                            strokeLinecap="round"
                                            transform="rotate(-90 100 100)"
                                        />
                                    </svg>
                                    <div className="progress-center">
                                        <Leaf size={48} className="progress-icon" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Profile;
