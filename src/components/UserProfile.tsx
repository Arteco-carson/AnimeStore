import React, { useState, useEffect } from 'react';
import { User, LogOut, Package, MapPin, Mail, Calendar } from 'lucide-react';
import './UserProfile.css';

interface UserData {
    CustomerID: number;
    Alias: string;
    FirstName: string;
    LastName: string;
    Email: string;
    Address1: string;
    Address2?: string;
    Address3?: string;
    City: string;
    County?: string;
    Country: string;
    Postcode: string;
    AvatarData?: string;
    JoinDate?: string;
}

interface OrderItem {
    FigureID: number;
    Name: string;
    Series?: string;
    Category?: string;
    Quantity: number;
    PurchasePrice: number;
    ImageUrl: string;
    SFX: string;
}

interface Order {
    OrderID: number;
    OrderDate: string;
    TotalAmount: number;
    Status: string;
    Items: OrderItem[];
}

interface UserProfileProps {
    user: UserData | null;
}

const UserProfile: React.FC<UserProfileProps> = ({ user }) => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (user && user.CustomerID) {
            fetch(`http://localhost:5000/api/orders/${user.CustomerID}`)
                .then(res => res.json())
                .then(data => {
                    if (data.success && data.orders) {
                        setOrders(data.orders);
                    }
                })
                .catch(err => console.error("Failed to fetch order history", err))
                .finally(() => setIsLoading(false));
        } else {
            setIsLoading(false);
        }
    }, [user]);

    if (!user) {
        return (
            <div className="container" style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--text-main)' }}>
                <h2>NO PROFILE DETECTED</h2>
                <p>You must join the guild and log in to view this sector.</p>
            </div>
        );
    }

    return (
        <section className="profile-container container">

            {/* Identity Card Section */}
            <div className="profile-header-card card-panel">
                <div className="profile-identity">
                    <div className="profile-avatar-wrapper">
                        {user.AvatarData ? (
                            <img src={user.AvatarData} alt={`${user.Alias} avatar`} className="profile-avatar" />
                        ) : (
                            <div className="profile-avatar-placeholder">
                                <User size={48} />
                            </div>
                        )}
                        <div className="power-level-ring"></div>
                    </div>

                    <div className="profile-details">
                        <h2 className="hunter-alias">{user.Alias}</h2>
                        <div className="real-name">
                            <span className="accent">ID: </span>
                            {user.FirstName} {user.LastName}
                        </div>

                        <div className="contact-info">
                            <div className="info-row">
                                <Mail size={16} className="info-icon" />
                                <span>{user.Email}</span>
                            </div>
                            <div className="info-row">
                                <MapPin size={16} className="info-icon" />
                                <span>
                                    {user.Address1}, {user.City}, {user.Postcode}, {user.Country}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Order History Section */}
            <div className="order-history-section">
                <div className="section-header">
                    <h2>
                        <Package size={28} color="var(--action-orange)" />
                        PROCUREMENT HISTORY
                    </h2>
                </div>

                {isLoading ? (
                    <div className="loading-state">Accessing mainframe databases...</div>
                ) : orders.length === 0 ? (
                    <div className="empty-state card-panel">
                        <Package size={48} opacity={0.3} style={{ marginBottom: '1rem' }} />
                        <h3>NO TARGETS ACQUIRED YET</h3>
                        <p>Your armory is empty. Head to the Figures sector to hunt your first target.</p>
                    </div>
                ) : (
                    <div className="orders-list">
                        {orders.map(order => (
                            <div key={order.OrderID} className="order-card card-panel">
                                <div className="order-header">
                                    <div className="order-meta">
                                        <div className="order-id">TRANSACTION #{order.OrderID}</div>
                                        <div className="order-date">
                                            <Calendar size={14} />
                                            {new Date(order.OrderDate).toLocaleDateString()}
                                        </div>
                                    </div>
                                    <div className="order-status-badge status-completed">
                                        {order.Status.toUpperCase()}
                                    </div>
                                </div>

                                <div className="order-items-grid">
                                    {order.Items.map((item, index) => (
                                        <div key={index} className="order-item">
                                            <div className="item-thumbnail">
                                                <img src={item.ImageUrl} alt={item.Name} />
                                            </div>
                                            <div className="item-details">
                                                <div className="item-series">{item.Series || item.Category}</div>
                                                <div className="item-name">{item.Name}</div>
                                                <div className="item-price">
                                                    {item.Quantity}x £{item.PurchasePrice.toFixed(2)}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="order-footer">
                                    <div className="order-total-label">TOTAL EXCHANGE:</div>
                                    <div className="order-total-value">£{order.TotalAmount.toFixed(2)}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

        </section>
    );
};

export default UserProfile;
