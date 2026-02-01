import { motion } from 'framer-motion';
import { Target, Users, Shield } from 'lucide-react';
import './About.css';

function About() {
    const stats = [
        { label: 'Charging Stations', value: '20+' },
        { label: 'CO₂ Saved', value: '2,500+ kg' },
        { label: 'Energy Delivered', value: '5,000+ kWh' }
    ];

    const values = [
        {
            icon: <Target size={32} />,
            title: 'Our Mission',
            description: 'To accelerate the world\'s transition to sustainable energy through accessible charging infrastructure.'
        },

        {
            icon: <Users size={32} />,
            title: 'Community First',
            description: 'Driven by the needs of our users, we constantly innovate to improve the charging experience.'
        },
        {
            icon: <Shield size={32} />,
            title: 'Safety & Quality',
            description: 'Maintaining the highest standards of safety and reliability across all our charging points.'
        }
    ];

    return (
        <div className="about-page">
            <div className="container">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="about-header"
                >
                    <h1 className="page-title">About <span className="gradient-text">GreenX</span></h1>
                    <p className="page-subtitle">Pioneering the future of electric mobility.</p>
                </motion.div>

                {/* Main Story */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="about-story card glass"
                >
                    <div className="story-content">
                        <h2>Our Story</h2>
                        <p>
                            GreenX was born from a simple observation: owning an electric vehicle should be freedom, not a limitation.
                            Frustrated by fragmented charging networks and unreliable stations, our founders set out to build something better.
                        </p>
                        <p>
                            Today, GreenX is more than just a charging platform. It's a technology-first ecosystem that connects
                            drivers, station owners, and energy providers. We're building the infrastructure for a cleaner, greener planet,
                            one charge at a time.
                        </p>
                    </div>
                    <div className="stats-grid">
                        {stats.map((stat, index) => (
                            <div key={index} className="stat-item">
                                <div className="stat-value gradient-text">{stat.value}</div>
                                <div className="stat-label">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* Values Grid */}
                <div className="values-section">
                    <h2 className="section-title">Our Values</h2>
                    <div className="values-grid">
                        {values.map((item, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className="value-card card"
                            >
                                <div className="value-icon">{item.icon}</div>
                                <h3>{item.title}</h3>
                                <p>{item.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default About;
