import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
    Users, MapPin, Calendar, Settings, LogOut,
    RefreshCw, LayoutDashboard, Search, Bell, Shield,
    UserPlus, Edit2, Trash2, X, Check
} from 'lucide-react';
import './Dashboard.css';

function Dashboard() {
    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('users');

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
    const [selectedUser, setSelectedUser] = useState(null);
    const [formData, setFormData] = useState({ username: '', email: '', password: '', role: 'user' });

    useEffect(() => {
        const storedUser = localStorage.getItem('adminUser');
        if (!storedUser) {
            navigate('/');
            return;
        }
        setCurrentUser(JSON.parse(storedUser));
        loadUsers();
    }, [navigate]);

    const loadUsers = async () => {
        setLoading(true);
        try {
            const result = await window.api.getUsers();
            if (result.success) {
                setUsers(result.users);
            } else {
                console.error(result.error);
            }
        } catch (error) {
            console.error('Failed to load users', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('adminUser');
        navigate('/');
    };

    const handleOpenAdd = () => {
        setModalMode('add');
        setFormData({ username: '', email: '', password: '', role: 'user' });
        setIsModalOpen(true);
    };

    const handleOpenEdit = (user) => {
        setModalMode('edit');
        setSelectedUser(user);
        setFormData({ username: user.username, email: user.email, password: '', role: user.role });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                const res = await window.api.deleteUser(id);
                if (res.success) {
                    loadUsers();
                } else {
                    alert('Error deleting user: ' + res.error);
                }
            } catch (err) {
                alert('Error deleting user');
            }
        }
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        try {
            if (modalMode === 'add') {
                const res = await window.api.addUser(formData);
                if (res.success) {
                    setIsModalOpen(false);
                    loadUsers();
                } else {
                    alert('Error adding user: ' + res.error);
                }
            } else {
                const res = await window.api.updateUser({ id: selectedUser.id, ...formData });
                if (res.success) {
                    setIsModalOpen(false);
                    loadUsers();
                } else {
                    alert('Error updating user: ' + res.error);
                }
            }
        } catch (err) {
            console.error(err);
            alert('An error occurred');
        }
    };

    if (!currentUser) return null;

    return (
        <div className="dashboard-layout">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <Shield className="logo-icon" color="var(--primary)" size={28} />
                    <span className="logo-text">GreenX Admin</span>
                </div>

                <nav className="sidebar-nav">
                    <button
                        className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                        onClick={() => setActiveTab('dashboard')}
                    >
                        <LayoutDashboard size={20} />
                        <span>Dashboard</span>
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'users' ? 'active' : ''}`}
                        onClick={() => setActiveTab('users')}
                    >
                        <Users size={20} />
                        <span>Users Management</span>
                    </button>
                    <button className="nav-item" disabled>
                        <MapPin size={20} />
                        <span>Stations (Soon)</span>
                    </button>
                    <button className="nav-item" disabled>
                        <Calendar size={20} />
                        <span>Reservations (Soon)</span>
                    </button>
                    <button className="nav-item" disabled>
                        <Settings size={20} />
                        <span>Settings</span>
                    </button>
                </nav>

                <div className="sidebar-footer">
                    <div className="user-snippet">
                        <div className="user-avatar">
                            {currentUser.username.charAt(0).toUpperCase()}
                        </div>
                        <div className="user-info">
                            <div className="user-name">{currentUser.username}</div>
                            <div className="user-role">{currentUser.role || 'Admin'}</div>
                        </div>
                    </div>
                    <button className="logout-btn" onClick={handleLogout}>
                        <LogOut size={16} />
                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content">
                <header className="page-header">
                    <div className="page-title">
                        <h1>Users Management</h1>
                        <p>View and manage registered users across the platform.</p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="refresh-btn" onClick={loadUsers} disabled={loading}>
                            <RefreshCw size={18} className={loading ? 'spin' : ''} />
                        </button>
                        <button className="btn-primary" style={{ width: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', marginTop: 0 }} onClick={handleOpenAdd}>
                            <UserPlus size={18} />
                            <span>Add User</span>
                        </button>
                    </div>
                </header>

                {/* Users Table */}
                <div className="table-container">
                    <div className="table-header-row">
                        <div className="table-title">All Users</div>
                        <Search size={18} color="var(--text-secondary)" />
                    </div>

                    {loading ? (
                        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                            Loading data...
                        </div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table>
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>User Info</th>
                                        <th>Role</th>
                                        <th>Joined Date</th>
                                        <th style={{ textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                                No users found.
                                            </td>
                                        </tr>
                                    ) : (
                                        users.map(user => (
                                            <tr key={user.id}>
                                                <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>
                                                    #{user.id}
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                        <span style={{ fontWeight: 500 }}>{user.username}</span>
                                                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{user.email}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className={`role-badge ${user.role}`}>
                                                        {user.role}
                                                    </span>
                                                </td>
                                                <td style={{ color: 'var(--text-secondary)' }}>
                                                    {new Date(user.created_at).toLocaleDateString()}
                                                </td>
                                                <td style={{ textAlign: 'right' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                                        <button
                                                            className="action-btn edit"
                                                            onClick={() => handleOpenEdit(user)}
                                                            title="Edit User"
                                                        >
                                                            <Edit2 size={16} />
                                                        </button>
                                                        <button
                                                            className="action-btn delete"
                                                            onClick={() => handleDelete(user.id)}
                                                            title="Delete User"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>

            {/* Modal */}
            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>{modalMode === 'add' ? 'Add New User' : 'Edit User'}</h3>
                            <button className="close-btn" onClick={() => setIsModalOpen(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleFormSubmit}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label>Username</label>
                                    <input
                                        type="text"
                                        value={formData.username}
                                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Email</label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Role</label>
                                    <select
                                        value={formData.role}
                                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', background: 'var(--bg-primary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
                                    >
                                        <option value="user">User</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                                {modalMode === 'add' && (
                                    <div className="form-group">
                                        <label>Password</label>
                                        <input
                                            type="password"
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                            required
                                        />
                                    </div>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                                <button type="submit" className="btn-primary">
                                    {modalMode === 'add' ? 'Create User' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Dashboard;
