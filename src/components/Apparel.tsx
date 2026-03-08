import React, { useState, useEffect } from 'react';
import ProductCard from './ProductCard';
import type { CartProduct } from '../App';

interface ApparelItem {
    ApparelID: number;
    Name: string;
    Category: string;
    Price: number;
    ImageUrl: string;
    Description: string;
    StockLevel: number;
    WeightKg: string;
    WidthCm: string;
    LengthCm: string;
    HeightCm: string;
}

interface ApparelProps {
    onAddToCart: (product: CartProduct) => void;
    searchQuery: string;
}

const Apparel: React.FC<ApparelProps> = ({ onAddToCart, searchQuery }) => {
    const [apparel, setApparel] = useState<ApparelItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('http://localhost:5000/api/apparel')
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) setApparel(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Failed to load apparel from API", err);
                setLoading(false);
            });
    }, []);

    const filteredApparel = apparel.filter(item =>
        item.Name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.Category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <section className="container" style={{ padding: '6rem 2rem', minHeight: '80vh' }}>
            <div className="flex-between" style={{ marginBottom: '4rem' }}>
                <h2 style={{ fontSize: '3rem', color: 'var(--text-main)', textShadow: '2px 2px 0px #000', WebkitTextStroke: '1px #000', textTransform: 'uppercase' }}>
                    GUILD <span style={{ color: 'var(--neon-blue)' }}>APPAREL</span>
                </h2>
                <div style={{ color: 'var(--text-muted)', fontSize: '1.2rem', fontWeight: 700 }}>
                    {filteredApparel.length} ITEM(S) SCANNED
                </div>
            </div>

            {loading ? (
                <p style={{ color: 'var(--text-main)', fontSize: '1.2rem', fontStyle: 'italic', opacity: 0.7 }}>
                    Connecting to mainframe...
                </p>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '3rem'
                }}>
                    {apparel.length === 0 ? (
                        <p style={{ color: 'var(--text-main)', fontSize: '1.2rem', fontStyle: 'italic', opacity: 0.7 }}>
                            Awaiting intelligence... (Cannot connect to Database Server)
                        </p>
                    ) : filteredApparel.length > 0 ? (
                        filteredApparel.map(item => (
                            <ProductCard
                                key={item.ApparelID}
                                id={item.ApparelID.toString()}
                                name={item.Name}
                                series={item.Category}
                                price={item.Price}
                                imageUrl={item.ImageUrl}
                                sfx="DRIP!" // Default SFX for apparel mapping into the product card component
                                onAddToCart={() => onAddToCart({
                                    id: `app_${item.ApparelID}`,
                                    name: item.Name,
                                    price: item.Price,
                                    imageUrl: item.ImageUrl,
                                    WeightKg: item.WeightKg || '0.50',
                                    WidthCm: item.WidthCm || '30.00',
                                    LengthCm: item.LengthCm || '30.00',
                                    HeightCm: item.HeightCm || '5.00'
                                })}
                            />
                        ))
                    ) : (
                        <p style={{ color: 'var(--text-main)', fontSize: '1.2rem', fontStyle: 'italic', opacity: 0.7 }}>
                            No apparel discovered matching "{searchQuery}"...
                        </p>
                    )}
                </div>
            )}
        </section>
    );
};

export default Apparel;
