import React from 'react';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import './ProductCard.css';

interface ProductCardProps {
    id: string;
    name: string;
    series: string;
    price: number;
    imageUrl: string;
    sfx: string;
    onAddToCart: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ name, series, price, imageUrl, sfx, onAddToCart }) => {
    return (
        <motion.div
            className="product-card"
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            whileHover={{ y: -10 }}
        >
            <div className="product-bg-speedlines"></div>

            <div className="product-sfx">{sfx}</div>

            <div className="product-image-container">
                <img src={imageUrl} alt={name} className="product-image" />
            </div>

            <div className="product-info border-t-ink">
                <h4 className="product-series text-purple">{series}</h4>
                <h3 className="product-name">{name}</h3>
                <div className="product-footer">
                    <span className="product-price">£{price}</span>
                    <motion.button
                        className="btn-action small-btn"
                        onClick={onAddToCart}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        <Zap size={16} /> ADD
                    </motion.button>
                </div>
            </div>
        </motion.div>
    );
};

export default ProductCard;
