import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sword, Skull, ShieldCheck } from 'lucide-react';
import './CheckoutModal.css';

export interface CartProduct {
    id: string; // Unified cross-table key like "fig_1" or "app_2"
    name: string;
    price: number;
    imageUrl: string;
}

interface CartItem {
    product: CartProduct;
    quantity: number;
}

interface User {
    CustomerID: number;
    Address1?: string;
    City?: string;
    County?: string;
    Country?: string;
    Postcode?: string;
}

interface CheckoutModalProps {
    isOpen: boolean;
    onClose: () => void;
    cart: CartItem[];
    subtotal: number;
    vatAmount: number;
    shipping: number;
    shippingProvider: string;
    cartTotal: number;
    cartCount: number;
    user?: User | null;
    onClearCart: () => void;
    onRemoveItem: (productId: string) => void;
    onUpdateQuantity: (productId: string, newQuantity: number) => void;
    onPurchaseComplete: (updatedUser: any) => void;
}

const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose, cart, subtotal, vatAmount, shipping, shippingProvider, cartTotal, cartCount, user, onClearCart, onRemoveItem, onUpdateQuantity, onPurchaseComplete }) => {
    const [phase, setPhase] = useState<'WARNING' | 'COMBAT' | 'VICTORY'>('WARNING');

    useEffect(() => {
        if (isOpen) {
            setPhase('WARNING');
            // Auto-transition to combat phase after warning flashes
            const timer = setTimeout(() => setPhase('COMBAT'), 2000);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    const handleCheckout = async () => {
        if (!user) {
            alert("ACCESS DENIED: Please Register or Sign In before attempting to empty the trolley.");
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    customerId: user.CustomerID,
                    totalAmount: cartTotal,
                    items: cart.map(item => ({
                        id: item.product.id,
                        price: item.product.price,
                        quantity: item.quantity
                    }))
                })
            });

            const data = await response.json();

            if (data.success) {
                if (data.user) {
                    onPurchaseComplete(data.user);
                }
                setPhase('VICTORY');
                onClearCart();
                setTimeout(() => {
                    onClose();
                }, 4000);
            } else {
                alert("Checkout Failed: " + data.message);
            }
        } catch (error) {
            console.error("Transmission error during checkout:", error);
            alert("An error occurred during checkout communication.");
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="modal-overlay flex-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    {phase === 'WARNING' && (
                        <motion.div
                            className="warning-banner"
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            exit={{ scaleX: 0, opacity: 0 }}
                        >
                            <h2>⚠️ WARNING: BOSS APPROACHING ⚠️</h2>
                        </motion.div>
                    )}

                    {phase === 'COMBAT' && (
                        <motion.div
                            className="checkout-card card-panel"
                            initial={{ y: 200, opacity: 0, scale: 0.8 }}
                            animate={{ y: 0, opacity: 1, scale: 1 }}
                            exit={{ scale: 1.2, opacity: 0, filter: 'blur(10px)' }}
                            transition={{ type: "spring", bounce: 0.5 }}
                            style={{ maxHeight: '90vh', overflowY: 'auto' }}
                        >
                            <div className="boss-header">
                                <Skull size={40} color="var(--action-orange)" />
                                <h2>FINAL BOSS: CHECKOUT</h2>
                            </div>

                            <div className="boss-hp-bar">
                                <span className="hp-label">HP</span>
                                <div className="hp-track">
                                    <div className="hp-fill"></div>
                                </div>
                            </div>

                            <div className="checkout-details flex flex-col gap-4">
                                {cart.length === 0 ? (
                                    <div className="text-center italic opacity-70 my-4">NO TARGETS IN TROLLEY</div>
                                ) : (
                                    <div className="cart-items-list" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem', marginBottom: '1rem' }}>
                                        {cart.map(item => (
                                            <div key={item.product.id} className="flex-between" style={{ fontSize: '0.9rem', marginBottom: '0.8rem', alignItems: 'flex-start' }}>
                                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                                    <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{item.product.name}</span>
                                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>UNIT: £{item.product.price.toFixed(2)}</span>
                                                </div>
                                                <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                                                        <button
                                                            onClick={() => item.quantity > 1 ? onUpdateQuantity(item.product.id, item.quantity - 1) : onRemoveItem(item.product.id)}
                                                            style={{ background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer', padding: '0 0.2rem', fontWeight: 'bold' }}
                                                        >
                                                            -
                                                        </button>
                                                        <span style={{ color: 'var(--action-orange)', fontWeight: 900, minWidth: '1.5rem', textAlign: 'center' }}>{item.quantity}</span>
                                                        <button
                                                            onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                                                            style={{ background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer', padding: '0 0.2rem', fontWeight: 'bold' }}
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                    <span style={{ color: 'var(--text-main)', fontWeight: 700 }}>£{(item.product.price * item.quantity).toFixed(2)}</span>
                                                    <button
                                                        onClick={() => onRemoveItem(item.product.id)}
                                                        style={{ background: 'none', border: 'none', color: '#e74c3c', fontSize: '0.75rem', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
                                                    >
                                                        REMOVE
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="cart-totals">
                                    <div className="flex-between detail-row">
                                        <span>TARGETS ACQUIRED ({cartCount})</span>
                                        <span className="text-neon">£{subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex-between detail-row">
                                        <span style={{ color: 'var(--text-muted)' }}>VAT (20%)</span>
                                        <span style={{ color: 'var(--text-muted)' }}>£{vatAmount.toFixed(2)}</span>
                                    </div>
                                    <div className="flex-between detail-row">
                                        <span style={{ color: 'var(--text-muted)' }}>{shippingProvider}</span>
                                        <span style={{ color: 'var(--text-muted)' }}>£{shipping.toFixed(2)}</span>
                                    </div>

                                    {user && user.Address1 && (
                                        <div className="flex-between detail-row" style={{ marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px dashed rgba(255,255,255,0.1)' }}>
                                            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>DELIVERY DESTINATION:</span>
                                            <span style={{ color: 'var(--text-main)', fontSize: '0.8rem', textAlign: 'right' }}>
                                                {user.Address1}<br />
                                                {user.City}, {user.Postcode}<br />
                                                {user.Country}
                                            </span>
                                        </div>
                                    )}

                                    <div className="divider-line my-1"></div>
                                    <div className="flex-between total-row">
                                        <span>TOTAL DAMAGE:</span>
                                        <span className="damage-amount" style={{ color: 'var(--neon-blue)', fontSize: '1.5rem', fontWeight: 900 }}>£{cartTotal.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="checkout-actions">
                                <button className="btn-ghost" onClick={onClose}>FLEE (CANCEL)</button>
                                <motion.button
                                    className="btn-action giant-btn attack-btn"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={handleCheckout}
                                >
                                    <Sword size={24} /> DEAL FINISHING BLOW
                                </motion.button>
                            </div>
                        </motion.div>
                    )}

                    {phase === 'VICTORY' && (
                        <motion.div
                            className="victory-screen flex-center"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                        >
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                                className="victory-rays"
                            />
                            <div className="victory-content">
                                <ShieldCheck size={80} color="var(--neon-blue)" />
                                <h1 className="victory-title">VICTORY!</h1>
                                <p>Targets successfully secured.</p>
                                <p className="xp-gain">+1,500 XP GAINED</p>
                            </div>

                            {/* Confetti simulation elements */}
                            {[...Array(20)].map((_, i) => (
                                <motion.div
                                    key={i}
                                    className="confetti"
                                    initial={{
                                        x: 0,
                                        y: 0,
                                        backgroundColor: ['#00E5FF', '#B026FF', '#FF3D00'][i % 3]
                                    }}
                                    animate={{
                                        x: (Math.random() - 0.5) * 800,
                                        y: Math.random() * -800,
                                        rotate: Math.random() * 360,
                                        opacity: [1, 1, 0]
                                    }}
                                    transition={{ duration: 2 + Math.random() * 2, ease: "easeOut" }}
                                />
                            ))}
                        </motion.div>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default CheckoutModal;
