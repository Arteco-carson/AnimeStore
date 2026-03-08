import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Star, Lock } from 'lucide-react';
import './UserDashboard.css';

const OWNED_FIGURES = [
    {
        id: 'f1',
        name: 'Satoru Gojo Limitless',
        date: '10/02/2026',
        price: 199.99,
        imageUrl: 'https://images.unsplash.com/photo-1542144616-1b0769418af4?q=80&w=600&auto=format&fit=crop', // Temporary placeholder
        unlocked: true
    },
    {
        id: 'f2',
        name: 'Levi Ackerman ODM Gear',
        date: '15/01/2026',
        price: 155.00,
        imageUrl: 'https://images.unsplash.com/photo-1594912061406-3829dc74fe8c?q=80&w=600&auto=format&fit=crop',
        unlocked: true
    },
    {
        id: 'f3',
        name: 'Naruto Sage Mode',
        date: 'Locked',
        price: 0,
        imageUrl: 'https://images.unsplash.com/photo-159501538356-9a21b34a66e6?q=80&w=600&auto=format&fit=crop',
        unlocked: false
    }
];

interface User {
    CustomerID: number;
    Alias: string;
    FirstName: string;
    LastName: string;
    Email: string;
    Address1: string;
    City: string;
    Country: string;
    Postcode: string;
    AvatarData?: string;
    XP?: number;
    RankName?: string;
}

interface UserDashboardProps {
    user: User | null;
}

const UserDashboard: React.FC<UserDashboardProps> = ({ user }) => {

    const userXp = user?.XP || 0;

    // XP Mathematics: 1 Level = 100 XP
    const currentLevel = Math.floor(userXp / 100);
    const xpIntoLevel = userXp % 100; // XP earned towards the *next* level
    const xpNeededForNextLevel = 100;
    const progressPercent = Math.min((xpIntoLevel / xpNeededForNextLevel) * 100, 100);

    const rankTitle = user?.RankName || 'ROOKIE';

    if (!user) {
        return (
            <section className="container dashboard-container flex-center" id="armory" style={{ minHeight: '60vh', flexDirection: 'column', textAlign: 'center' }}>
                <Lock size={64} color="var(--action-orange)" style={{ marginBottom: '2rem' }} />
                <h2 style={{ fontSize: '2.5rem', color: 'var(--text-main)', WebkitTextStroke: '1px #000', marginBottom: '1rem' }}>ARMORY LOCKED</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>Please authenticate to access your hunter dashboard and power-up stats.</p>
            </section>
        );
    }

    return (
        <section className="container dashboard-container" id="armory">

            {/* Loyalty Programme Section */}
            <div className="card-panel loyalty-panel">
                <h2 className="dashboard-title">
                    <Trophy size={32} color="var(--action-orange)" />
                    POWER-UP STATUS
                </h2>

                <div className="rank-info">
                    <div className="rank-badge">
                        <span className="rank-level">LVL. {currentLevel}</span>
                    </div>
                    <div className="rank-details">
                        <h3 style={{ textTransform: 'uppercase' }}>{rankTitle}</h3>
                        <p>User: {user.Alias}</p>
                    </div>
                </div>

                <div className="limit-break-container">
                    <div className="limit-break-header">
                        <span className="limit-break-title">PROGRESS TO LVL. {currentLevel + 1}</span>
                        <span className="xp-text">{xpIntoLevel} / {xpNeededForNextLevel} XP</span>
                    </div>

                    <div className="progress-track">
                        {/* The actual progress bar */}
                        <motion.div
                            className="progress-fill"
                            initial={{ width: 0 }}
                            whileInView={{ width: `${progressPercent}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 1.5, ease: "easeOut" }}
                        >
                            {/* Glowing animated particles in progress bar */}
                            <motion.div
                                className="progress-glow"
                                animate={{ x: ['-100%', '200%'] }}
                                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                            />
                        </motion.div>
                    </div>

                    <p className="reward-text">
                        <Star size={16} /> {xpNeededForNextLevel - xpIntoLevel} XP remaining until Next Level!
                    </p>
                </div>
            </div>

            {/* The Armory (Collection Gallery) */}
            <div className="armory-panel">
                <h2 className="dashboard-title" style={{ justifyContent: 'center', marginBottom: '3rem' }}>
                    THE ARMORY
                </h2>

                <div className="armory-grid">
                    {OWNED_FIGURES.map((figure) => (
                        <motion.div
                            key={figure.id}
                            className={`armory-card ${figure.unlocked ? 'unlocked' : 'locked'}`}
                            whileHover={figure.unlocked ? { scale: 1.05, y: -5 } : {}}
                        >
                            <div className="armory-image-container">
                                <img
                                    src={figure.imageUrl}
                                    alt={figure.name}
                                    className="armory-image"
                                />
                                {!figure.unlocked && (
                                    <div className="lock-overlay">
                                        <Lock size={40} color="var(--text-main)" />
                                    </div>
                                )}
                            </div>

                            <div className="armory-info">
                                <h4>{figure.name}</h4>
                                {figure.unlocked ? (
                                    <div className="armory-meta">
                                        <span className="purchased-date">ACQUIRED: {figure.date}</span>
                                        <span className="purchased-price">£{figure.price}</span>
                                    </div>
                                ) : (
                                    <div className="armory-meta">
                                        <span className="locked-text">UNDEFEATED TARGET</span>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

        </section>
    );
};

export default UserDashboard;
