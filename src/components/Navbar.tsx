import React, { useState, useEffect } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { ShoppingBag, Search, Crosshair, Hexagon } from 'lucide-react';
import './Navbar.css';

interface NavbarProps {
    cartCount: number;
    onCartClick: () => void;
    user: any;
    onProfileClick: () => void;
    onLogoutClick: () => void;
    onHomeClick: () => void;
    onApparelClick: () => void;
    onArmoryClick: () => void;
    onAdminClick: () => void;
    searchQuery: string;
    onSearchChange: (query: string) => void;
    onLoginClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ cartCount, onCartClick, user, onProfileClick, onLogoutClick, onHomeClick, onApparelClick, onArmoryClick, onAdminClick, searchQuery, onSearchChange, onLoginClick }) => {
    const [isScouting, setIsScouting] = useState(false);
    const cartControls = useAnimation();

    // Trigger bounce animation when cart count changes
    useEffect(() => {
        if (cartCount > 0) {
            cartControls.start({
                y: [0, -15, 0, -8, 0],
                rotate: [0, -10, 10, -5, 0],
                transition: { duration: 0.6, type: 'spring' }
            });
        }
    }, [cartCount, cartControls]);

    return (
        <header className="navbar-container">
            <div className="container flex-between">
                <div className="navbar-logo" onClick={onHomeClick} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                    <img src="/logo.jpg" alt="Ping's Anime Figures" style={{ height: '70px', objectFit: 'contain' }} />
                </div>

                <div className={`scouter-search ${isScouting ? 'active' : ''}`}>
                    <div className="scouter-hud-element top-left">
                        <Crosshair size={12} color="var(--neon-blue)" />
                    </div>
                    <div className="scouter-hud-element bottom-right">
                        <Hexagon size={12} color="var(--neon-blue)" />
                    </div>

                    <Search className="search-icon" size={20} />
                    <input
                        type="text"
                        placeholder="SCAN TARGET..."
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        onFocus={() => setIsScouting(true)}
                        onBlur={() => setIsScouting(false)}
                    />

                    {isScouting && (
                        <motion.div
                            className="power-level-scan"
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                        />
                    )}
                </div>

                <nav className="navbar-nav">
                    <a href="#figures" onClick={onHomeClick}>FIGURES</a>
                    <a href="#apparel" onClick={(e) => { e.preventDefault(); onApparelClick(); }}>APPAREL</a>
                    <a href="#armory" onClick={(e) => { e.preventDefault(); onArmoryClick(); }}>THE ARMORY</a>

                    {!user && (
                        <button className="btn-ghost" onClick={onLoginClick} style={{ fontWeight: 900, border: 'none', color: 'var(--action-orange)' }}>REGISTER / SIGN IN</button>
                    )}

                    {user && (
                        <>
                            {user.IsAdmin && (
                                <button className="btn-ghost" onClick={onAdminClick} style={{ fontWeight: 900, border: 'none', color: 'var(--neon-blue)' }}>COMMAND CENTER</button>
                            )}
                            <button className="btn-ghost" onClick={onProfileClick} style={{ fontWeight: 900, border: 'none' }}>PROFILE ({user.Alias})</button>
                            <button className="btn-ghost" onClick={onLogoutClick} style={{ fontWeight: 900, border: 'none', color: '#e74c3c' }}>LOGOUT</button>
                        </>
                    )}

                    <motion.div
                        className="cart-icon-container"
                        animate={cartControls}
                        onClick={onCartClick}
                    >
                        <div className="loot-bag">
                            <ShoppingBag size={28} strokeWidth={2.5} />
                            {cartCount > 0 && (
                                <motion.span
                                    className="cart-badge"
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                >
                                    {cartCount}
                                </motion.span>
                            )}
                        </div>
                    </motion.div>
                </nav>
            </div>
        </header>
    );
};

export default Navbar;
