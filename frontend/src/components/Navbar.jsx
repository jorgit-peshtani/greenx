import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { Zap, Map, Calendar, User, LogOut, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import ThemeToggle from './ThemeToggle';
import './Navbar.css';

function Navbar() {
    const { isAuthenticated, user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = () => {
        dispatch(logout());
        navigate('/');
        setMobileMenuOpen(false);
    };

    const closeMobileMenu = () => {
        setMobileMenuOpen(false);
    };

    return (
        <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
            <div className="container navbar-container">
                <Link to="/" className="navbar-brand" onClick={closeMobileMenu}>
                    <Zap className="navbar-logo" />
                    <span className="gradient-text">GreenX</span>
                </Link>

                <button
                    className="mobile-menu-toggle"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    aria-label="Toggle menu"
                >
                    {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>

                <div className={`navbar-menu ${mobileMenuOpen ? 'active' : ''}`}>
                    <div className="navbar-links">
                        <Link to="/" className="navbar-link" onClick={closeMobileMenu}>Home</Link>
                        <Link to="/about" className="navbar-link" onClick={closeMobileMenu}>About</Link>
                        <Link to="/map" className="navbar-link" onClick={closeMobileMenu}>Locations</Link>
                        <Link to="/contact" className="navbar-link" onClick={closeMobileMenu}>Contact</Link>
                    </div>

                    <div className="navbar-actions">
                        <ThemeToggle />
                        <a
                            href="https://play.google.com/store/apps"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-primary"
                        >
                            Download App
                        </a>
                    </div>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
