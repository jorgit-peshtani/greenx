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
    const [stations, setStations] = useState([]);
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('dashboard');

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
    const [modalType, setModalType] = useState('user'); // 'user' or 'station'
    const [selectedItem, setSelectedItem] = useState(null);
    const [formData, setFormData] = useState({ username: '', email: '', password: '', role: 'user' });
    const [stationFormData, setStationFormData] = useState({ 
        stationId: '', name: '', description: '', status: 'available', 
        lat: '', lng: '', address: '', maxPower: 50 
    });
    const [modalKey, setModalKey] = useState(0);

    useEffect(() => {
        const storedUser = localStorage.getItem('adminUser');
        if (!storedUser) {
            navigate('/');
            return;
        }
        setCurrentUser(JSON.parse(storedUser));
        
        // Initial load based on default tab
        loadData('dashboard');
    }, [navigate]);

    const loadData = async (tab) => {
        if (tab === 'dashboard') loadAllData();
        if (tab === 'users') loadUsers();
        if (tab === 'stations') loadStations();
        if (tab === 'reservations') loadReservations();
    };

    const loadAllData = async () => {
        setLoading(true);
        try {
            await Promise.all([loadUsers(), loadStations(), loadReservations()]);
        } catch (error) {
            console.error('Failed to load dashboard data', error);
        } finally {
            setLoading(false);
        }
    };

    const loadUsers = async () => {
        setLoading(true);
        try {
            const result = await window.api.getUsers();
            if (result.success) setUsers(result.users);
        } catch (error) {
            console.error('Failed to load users', error);
        } finally {
            setLoading(false);
        }
    };

    const loadStations = async () => {
        setLoading(true);
        try {
            const result = await window.api.getStations();
            if (result.success) setStations(result.stations);
        } catch (error) {
            console.error('Failed to load stations', error);
        } finally {
            setLoading(false);
        }
    };

    const loadReservations = async () => {
        setLoading(true);
        try {
            const result = await window.api.getReservations();
            if (result.success) setReservations(result.reservations);
        } catch (error) {
            console.error('Failed to load reservations', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('adminUser');
        navigate('/');
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        loadData(tab);
    };

    const handleOpenAdd = () => {
        setModalMode('add');
        if (activeTab === 'users') {
            setModalType('user');
            setFormData({ username: '', email: '', password: '', role: 'user' });
        } else {
            setModalType('station');
            setStationFormData({ stationId: '', name: '', description: '', status: 'available', lat: '', lng: '', address: '', maxPower: 50 });
        }
        setIsModalOpen(true);
        setModalKey(prev => prev + 1);
        console.log('Opening Add Modal:', { type: activeTab === 'users' ? 'user' : 'station', tab: activeTab });
    };

    const handleOpenEdit = (item, type = 'user') => {
        setModalMode('edit');
        setSelectedItem(item);
        setModalType(type);
        if (type === 'user') {
            setFormData({ username: item.username, email: item.email, password: '', role: item.role });
        } else {
            setStationFormData({ 
                stationId: item.stationId, 
                name: item.name, 
                description: item.description, 
                status: item.status, 
                lat: item.location?.latitude || '', 
                lng: item.location?.longitude || '', 
                address: item.location?.address || '',
                maxPower: item.maxPower || 50 
            });
        }
        setIsModalOpen(true);
    };

    const handleDelete = async (id, type) => {
        if (window.confirm(`Are you sure you want to delete this ${type}?`)) {
            try {
                let res;
                if (type === 'user') res = await window.api.deleteUser(id);
                else if (type === 'station') res = await window.api.deleteStation(id);
                else if (type === 'reservation') res = await window.api.deleteReservation(id);
                
                if (res.success) {
                    // Small delay to ensure native alert/confirm is fully dismissed
                    setTimeout(() => loadData(activeTab), 100);
                }
                else alert(`Error deleting ${type}: ` + res.error);
            } catch (err) {
                console.error(`Error deleting ${type}:`, err);
                alert(`Error deleting ${type}`);
            }
        }
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            let res;
            if (modalType === 'user') {
                if (modalMode === 'add') res = await window.api.addUser(formData);
                else res = await window.api.updateUser({ id: selectedItem.id, ...formData });
            } else {
                // Validation for Station
                const lat = parseFloat(stationFormData.lat);
                const lng = parseFloat(stationFormData.lng);
                if (isNaN(lat) || isNaN(lng)) {
                    alert('Please enter valid coordinates');
                    setLoading(false);
                    return;
                }

                const payload = {
                    ...stationFormData,
                    location: { latitude: lat, longitude: lng, address: stationFormData.address || 'Managed by Admin' },
                    connectors: [{ id: 1, type: 'Type 2', power: stationFormData.maxPower, status: 'available', price: 0.30 }],
                    pricing: { perKwh: 0.30, perMinute: 0.05, currency: 'EUR' }
                };
                if (modalMode === 'add') res = await window.api.addStation(payload);
                else res = await window.api.updateStation({ id: selectedItem.id, ...payload });
            }

            if (res.success) {
                setIsModalOpen(false);
                loadData(activeTab);
            } else {
                // Friendly error handling
                if (res.error && res.error.includes('unique constraint')) {
                    if (res.error.includes('username')) alert('Error: This username is already taken. Please choose another.');
                    else if (res.error.includes('email')) alert('Error: This email address is already in use.');
                    else alert('Error: Duplicate data detected.');
                } else {
                    alert('Error: ' + (res.error || 'Failed to save changes'));
                }
            }
        } catch (err) {
            console.error('Submit error:', err);
            if (err.message && err.message.includes('unique constraint')) {
                alert('Error: This username or email is already in use.');
            } else {
                alert('An unexpected error occurred while saving.');
            }
        } finally {
            setLoading(false);
        }
    };

    const renderDashboard = () => {
        const stats = [
            { label: 'Total Users', value: users.length, icon: <Users size={24} />, color: '#38bdf8' },
            { label: 'Active Stations', value: stations.filter(s => s.status === 'available').length, icon: <MapPin size={24} />, color: '#10b981' },
            { label: 'Total Bookings', value: reservations.length, icon: <Calendar size={24} />, color: '#f59e0b' },
            { label: 'Est. Revenue', value: `€${(reservations.length * 2.0).toFixed(2)}`, icon: <Check size={24} />, color: '#8b5cf6' }
        ];

        return (
            <div className="dashboard-view">
                <div className="stats-grid">
                    {stats.map((stat, i) => (
                        <div key={i} className="stat-card">
                            <div className="stat-icon" style={{ backgroundColor: `${stat.color}20`, color: stat.color }}>
                                {stat.icon}
                            </div>
                            <div className="stat-info">
                                <span className="stat-label">{stat.label}</span>
                                <span className="stat-value">{stat.value}</span>
                            </div>
                        </div>
                    ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem' }}>
                    <div className="table-container">
                        <div className="table-header-row">
                            <div className="table-title">Recent Activity</div>
                        </div>
                        <div style={{ padding: '1rem' }}>
                            {reservations.slice(0, 5).map(res => (
                                <div key={res.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0', borderBottom: '1px solid var(--border-color)' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                        <strong>{res.username} joined {res.stationName}</strong>
                                        <span style={{ fontSize: '0.8rem', opacity: 0.6 }}>{new Date(res.startTime).toLocaleString()}</span>
                                    </div>
                                    <span style={{ color: 'var(--primary)', fontWeight: 600 }}>+€2.00</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    if (!currentUser) return null;

    return (
        <div className="dashboard-layout">
            {/* Sidebar ... */}
            {/* Nav area ... */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <Shield className="logo-icon" color="var(--primary)" size={28} />
                    <span className="logo-text">GreenX Admin</span>
                </div>

                <nav className="sidebar-nav">
                    <button
                        className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                        onClick={() => handleTabChange('dashboard')}
                    >
                        <LayoutDashboard size={20} />
                        <span>Dashboard</span>
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'users' ? 'active' : ''}`}
                        onClick={() => handleTabChange('users')}
                    >
                        <Users size={20} />
                        <span>Users</span>
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'stations' ? 'active' : ''}`}
                        onClick={() => handleTabChange('stations')}
                    >
                        <MapPin size={20} />
                        <span>Stations</span>
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'reservations' ? 'active' : ''}`}
                        onClick={() => handleTabChange('reservations')}
                    >
                        <Calendar size={20} />
                        <span>Bookings</span>
                    </button>
                </nav>
                {/* ... footer ... */}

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
                        <h1>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h1>
                        <p>
                            {activeTab === 'dashboard' && "High-level overview of your charging network data."}
                            {activeTab === 'users' && "View and manage registered users across the platform."}
                            {activeTab === 'stations' && "Manage charging stations, status, and pricing."}
                            {activeTab === 'reservations' && "Monitor all active and past bookings."}
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="refresh-btn" onClick={() => loadData(activeTab)} disabled={loading}>
                            <RefreshCw size={18} className={loading ? 'spin' : ''} />
                        </button>
                        {activeTab !== 'reservations' && activeTab !== 'dashboard' && (
                            <button className="btn-primary" 
                                style={{ width: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', marginTop: 0 }} 
                                onClick={handleOpenAdd}
                                disabled={loading}
                            >
                                {activeTab === 'users' ? <UserPlus size={18} /> : <MapPin size={18} />}
                                <span>Add {activeTab === 'users' ? 'User' : 'Station'}</span>
                            </button>
                        )}
                    </div>
                </header>

                {activeTab === 'dashboard' ? renderDashboard() : (
                    <div className="table-container">
                        <div className="table-header-row">
                            <div className="table-title">All {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</div>
                            <Search size={18} color="var(--text-secondary)" />
                        </div>

                    {loading ? (
                        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                            Loading data...
                        </div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table>
                                {activeTab === 'users' && (
                                    <>
                                        <thead>
                                            <tr>
                                                <th>ID</th>
                                                <th>User Info</th>
                                                <th>Role</th>
                                                <th style={{ textAlign: 'right' }}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {users.map(user => (
                                                <tr key={user.id}>
                                                    <td style={{ fontFamily: 'monospace', opacity: 0.5 }}>#{user.id}</td>
                                                    <td>
                                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                            <strong>{user.username || user.email.split('@')[0]}</strong>
                                                            <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>{user.email}</span>
                                                        </div>
                                                    </td>
                                                    <td><span className={`role-badge ${user.role}`}>{user.role}</span></td>
                                                    <td style={{ textAlign: 'right' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                                            <button className="action-btn edit" onClick={() => handleOpenEdit(user, 'user')}><Edit2 size={16} /></button>
                                                            <button className="action-btn delete" onClick={() => handleDelete(user.id, 'user')}><Trash2 size={16} /></button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </>
                                )}

                                {activeTab === 'stations' && (
                                    <>
                                        <thead>
                                            <tr>
                                                <th>ID / Code</th>
                                                <th>Station Name</th>
                                                <th>Status</th>
                                                <th>Connectors</th>
                                                <th style={{ textAlign: 'right' }}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {stations.map(station => (
                                                <tr key={station.id}>
                                                    <td style={{ fontFamily: 'monospace' }}>{station.stationId}</td>
                                                    <td>
                                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                            <strong>{station.name}</strong>
                                                            <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>{station.maxPower}kW Max Power</span>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <span className={`role-badge ${station.status === 'available' ? 'admin' : 'offline'}`}>
                                                            {station.status}
                                                        </span>
                                                    </td>
                                                    <td>{station.connectors?.length || 0} slots</td>
                                                    <td style={{ textAlign: 'right' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                                            <button className="action-btn edit" onClick={() => handleOpenEdit(station, 'station')}><Edit2 size={16} /></button>
                                                            <button className="action-btn delete" onClick={() => handleDelete(station.id, 'station')}><Trash2 size={16} /></button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </>
                                )}

                                {activeTab === 'reservations' && (
                                    <>
                                        <thead>
                                            <tr>
                                                <th>User</th>
                                                <th>Station</th>
                                                <th>Time Window</th>
                                                <th>Status</th>
                                                <th style={{ textAlign: 'right' }}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {reservations.map(res => (
                                                <tr key={res.id}>
                                                    <td>
                                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                            <strong>{res.username || 'Demo User'}</strong>
                                                            <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>{res.userEmail}</span>
                                                        </div>
                                                    </td>
                                                    <td>{res.stationName || 'Unknown Station'}</td>
                                                    <td>
                                                        <div style={{ display: 'flex', flexDirection: 'column', fontSize: '0.85rem' }}>
                                                            <span>Start: {new Date(res.startTime).toLocaleString()}</span>
                                                            <span style={{ opacity: 0.7 }}>End: {new Date(res.endTime).toLocaleString()}</span>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <span className={`role-badge ${res.status === 'confirmed' ? 'user' : 'offline'}`}>
                                                            {res.status}
                                                        </span>
                                                    </td>
                                                    <td style={{ textAlign: 'right' }}>
                                                        <button className="action-btn delete" onClick={() => handleDelete(res.id, 'reservation')}><Trash2 size={16} /></button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </>
                                )}
                            </table>
                        </div>
                    )}
                </div>
            )}
            </main>

            {/* Modal */}
            {isModalOpen && (
                <div className="modal-overlay" key={modalKey}>
                    <div className="modal-content" style={{ maxWidth: modalType === 'station' ? '600px' : '500px' }}>
                        <div className="modal-header">
                            <h3>{modalMode === 'add' ? 'Add New' : 'Edit'} {modalType === 'user' ? 'User' : 'Station'}</h3>
                            <button className="close-btn" onClick={() => setIsModalOpen(false)}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleFormSubmit}>
                            <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                                {modalType === 'user' ? (
                                    <>
                                        <div className="form-group">
                                            <label>Username</label>
                                            <input type="text" value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })} required />
                                        </div>
                                        <div className="form-group">
                                            <label>Email</label>
                                            <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
                                        </div>
                                        <div className="form-group">
                                            <label>Role</label>
                                            <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} className="custom-select">
                                                <option value="user">User</option>
                                                <option value="admin">Admin</option>
                                            </select>
                                        </div>
                                        {modalMode === 'add' && (
                                            <div className="form-group">
                                                <label>Password</label>
                                                <input type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required />
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        <div className="form-group">
                                            <label>Station ID (Code)</label>
                                            <input type="text" value={stationFormData.stationId} onChange={(e) => setStationFormData({ ...stationFormData, stationId: e.target.value })} placeholder="GX-NYC-001" required disabled={modalMode === 'edit'} />
                                        </div>
                                        <div className="form-group">
                                            <label>Name</label>
                                            <input type="text" value={stationFormData.name} onChange={(e) => setStationFormData({ ...stationFormData, name: e.target.value })} placeholder="Main Street Hub" required />
                                        </div>
                                        <div className="form-group">
                                            <label>Description</label>
                                            <textarea value={stationFormData.description} onChange={(e) => setStationFormData({ ...stationFormData, description: e.target.value })} rows="2" />
                                        </div>
                                        <div className="form-group">
                                            <label>Address</label>
                                            <input type="text" value={stationFormData.address} onChange={(e) => setStationFormData({ ...stationFormData, address: e.target.value })} placeholder="123 Energy Way, NYC" />
                                        </div>
                                        <div style={{ display: 'flex', gap: '1rem' }}>
                                            <div className="form-group" style={{ flex: 1 }}>
                                                <label>Latitude</label>
                                                <input type="number" step="any" value={stationFormData.lat} onChange={(e) => setStationFormData({ ...stationFormData, lat: e.target.value })} required />
                                            </div>
                                            <div className="form-group" style={{ flex: 1 }}>
                                                <label>Longitude</label>
                                                <input type="number" step="any" value={stationFormData.lng} onChange={(e) => setStationFormData({ ...stationFormData, lng: e.target.value })} required />
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: '1rem' }}>
                                            <div className="form-group" style={{ flex: 1 }}>
                                                <label>Status</label>
                                                <select value={stationFormData.status} onChange={(e) => setStationFormData({ ...stationFormData, status: e.target.value })} className="custom-select">
                                                    <option value="available">Available</option>
                                                    <option value="offline">Offline</option>
                                                    <option value="maintenance">Maintenance</option>
                                                </select>
                                            </div>
                                            <div className="form-group" style={{ flex: 1 }}>
                                                <label>Max Power (kW)</label>
                                                <input type="number" value={stationFormData.maxPower} onChange={(e) => setStationFormData({ ...stationFormData, maxPower: e.target.value })} required />
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                                <button type="submit" className="btn-primary">
                                    {modalMode === 'add' ? 'Create' : 'Save Changes'}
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
