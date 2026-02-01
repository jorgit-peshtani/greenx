import { Link } from 'react-router-dom';
import { Zap, Map, Battery, Leaf, TrendingUp, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import './Home.css';

function Home() {
    const features = [
        {
            icon: <Map size={32} />,
            title: 'Interactive Map',
            description: 'Find charging stations near you with real-time availability and smart route optimization'
        },
        {
            icon: <Battery size={32} />,
            title: 'Real-time Reservations',
            description: 'Reserve your charging spot in advance via OCPP protocol integration'
        },
        {
            icon: <Leaf size={32} />,
            title: 'Environmental Impact',
            description: 'Track your CO₂ savings and contribute to a greener future'
        },
        {
            icon: <TrendingUp size={32} />,
            title: 'AI Recommendations',
            description: 'Get personalized station suggestions based on your habits and preferences'
        },
        {
            icon: <Award size={32} />,
            title: 'Rewards Program',
            description: 'Earn points with every charge and unlock exclusive benefits'
        },
        {
            icon: <Zap size={32} />,
            title: 'White Label Ready',
            description: 'Customizable platform for businesses and municipalities'
        }
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                duration: 0.5
            }
        }
    };

    return (
        <div className="home">
            {/* Hero Section */}
            <section className="hero">
                <div className="hero-background">
                    <div className="hero-gradient"></div>
                </div>

                <div className="container hero-content">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="hero-text"
                    >
                        <h1 className="hero-title">
                            Charge Your Future with{' '}
                            <span className="gradient-text">GreenX</span>
                        </h1>
                        <p className="hero-description">
                            The intelligent EV charging platform powered by AI and OCPP technology.
                            Find, reserve, and charge at thousands of stations worldwide.
                        </p>
                        <div className="hero-actions">
                            <Link to="/map" className="btn btn-primary btn-lg">
                                <Map size={20} />
                                Find Stations
                            </Link>
                            <Link to="/contact" className="btn btn-secondary btn-lg">
                                Contact Us
                            </Link>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="hero-visual"
                    >
                        <div className="hero-card glass">
                            <div className="stat">
                                <div className="stat-value gradient-text">20+</div>
                                <div className="stat-label">Charging Stations</div>
                            </div>
                            <div className="stat">
                                <div className="stat-value gradient-text">2,500+ kg</div>
                                <div className="stat-label">CO₂ Saved</div>
                            </div>
                            <div className="stat">
                                <div className="stat-value gradient-text">5,000+ kWh</div>
                                <div className="stat-label">Energy Delivered</div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Features Section */}
            <section className="features">
                <div className="container">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="section-header"
                    >
                        <h2 className="section-title">Powerful Features</h2>
                        <p className="section-description">
                            Everything you need for seamless EV charging experience
                        </p>
                    </motion.div>

                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        className="features-grid"
                    >
                        {features.map((feature, index) => (
                            <motion.div
                                key={index}
                                variants={itemVariants}
                                className="feature-card card"
                            >
                                <div className="feature-icon">{feature.icon}</div>
                                <h3 className="feature-title">{feature.title}</h3>
                                <p className="feature-description">{feature.description}</p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta">
                <div className="container">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="cta-content glass"
                    >
                        <h2 className="cta-title">Ready to Go Green?</h2>
                        <p className="cta-description">
                            Join thousands of EV drivers using GreenX for smarter charging
                        </p>
                        <Link to="/contact" className="btn btn-primary btn-lg">
                            Get in Touch
                        </Link>
                    </motion.div>
                </div>
            </section>
        </div>
    );
}

export default Home;
