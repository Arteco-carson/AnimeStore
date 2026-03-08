import React, { useState } from 'react';
import { PackagePlus, Shirt, Sword, FileSpreadsheet } from 'lucide-react';
import './HeroSection.css'; // Reusing forms

type AdminTab = 'figure' | 'apparel' | 'bulk';

const AdminDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useState<AdminTab>('figure');
    const [isLoading, setIsLoading] = useState(false);

    // Form states
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [stockLevel, setStockLevel] = useState('10');

    // Figure Specific
    const [series, setSeries] = useState('');
    const [sfx, setSfx] = useState('');

    // Apparel Specific
    const [category, setCategory] = useState('');
    const [description, setDescription] = useState('');

    // Logistics Data
    const [weightKg, setWeightKg] = useState('');
    const [widthCm, setWidthCm] = useState('');
    const [lengthCm, setLengthCm] = useState('');
    const [heightCm, setHeightCm] = useState('');

    // Bulk Specific
    const [csvFile, setCsvFile] = useState<File | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        const payload = {
            type: activeTab,
            name,
            price: parseFloat(price),
            imageUrl,
            stockLevel: parseInt(stockLevel),
            weightKg: parseFloat(weightKg) || undefined,
            widthCm: parseFloat(widthCm) || undefined,
            lengthCm: parseFloat(lengthCm) || undefined,
            heightCm: parseFloat(heightCm) || undefined,
            ...(activeTab === 'figure' ? { series, sfx } : { category, description })
        };

        try {
            const res = await fetch('http://localhost:5000/api/admin/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (data.success) {
                alert(`SUCCESS: ${data.product.Name} has been deployed to the database!`);
                // Clear Form
                setName('');
                setPrice('');
                setImageUrl('');
                setSeries('');
                setSfx('');
                setCategory('');
                setDescription('');
                setStockLevel('10');
                setWeightKg('');
                setWidthCm('');
                setLengthCm('');
                setHeightCm('');
            } else {
                alert(`DEPLOYMENT FAILED: ${data.message}`);
            }
        } catch (error) {
            console.error("Failed to insert product", error);
            alert("Database Connection Error.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleBulkSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!csvFile) {
            alert("Please select a .csv file first");
            return;
        }

        setIsLoading(true);
        const formData = new FormData();
        formData.append('csvFile', csvFile);

        try {
            const res = await fetch('http://localhost:5000/api/admin/import', {
                method: 'POST',
                // Fetch automatically sets the multipart/form-data boundary when using FormData
                body: formData
            });

            const data = await res.json();
            if (data.success) {
                alert(`BULK IMPORT SUCCESS: \n${data.message}`);
                setCsvFile(null); // Clear selection
            } else {
                alert(`BULK IMPORT FAILED: ${data.message}`);
            }
        } catch (error) {
            console.error("Failed to upload CSV", error);
            alert("Server Connection Error.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <section className="container" style={{ padding: '6rem 2rem', minHeight: '80vh', maxWidth: '800px', margin: '0 auto' }}>
            <div className="section-header" style={{ marginBottom: '3rem', textAlign: 'center' }}>
                <h2 style={{ fontSize: '2.5rem', color: 'var(--action-orange)', textShadow: '2px 2px 0px #000' }}>
                    <PackagePlus size={36} style={{ verticalAlign: 'middle', marginRight: '1rem' }} />
                    COMMAND CENTER
                </h2>
                <p style={{ color: 'var(--text-muted)' }}>Inject new inventory directly into the global mainframe.</p>
            </div>

            <div className="card-panel" style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '2px solid rgba(255,255,255,0.1)' }}>
                    <button
                        onClick={() => setActiveTab('figure')}
                        style={{
                            padding: '1rem 2rem',
                            background: activeTab === 'figure' ? 'var(--neon-blue)' : 'transparent',
                            color: activeTab === 'figure' ? '#000' : 'var(--text-main)',
                            border: 'none',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            transition: 'all 0.2s',
                            borderTopLeftRadius: '8px',
                            borderTopRightRadius: '8px'
                        }}
                    >
                        <Sword size={20} />
                        ANIME FIGURE
                    </button>
                    <button
                        onClick={() => setActiveTab('apparel')}
                        style={{
                            padding: '1rem 2rem',
                            background: activeTab === 'apparel' ? 'var(--action-orange)' : 'transparent',
                            color: activeTab === 'apparel' ? '#000' : 'var(--text-main)',
                            border: 'none',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            transition: 'all 0.2s',
                            borderTopLeftRadius: '8px',
                            borderTopRightRadius: '8px'
                        }}
                    >
                        <Shirt size={20} />
                        GUILD APPAREL
                    </button>
                    <button
                        onClick={() => setActiveTab('bulk')}
                        style={{
                            padding: '1rem 2rem',
                            background: activeTab === 'bulk' ? 'var(--status-green)' : 'transparent',
                            color: activeTab === 'bulk' ? '#000' : 'var(--text-main)',
                            border: 'none',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            transition: 'all 0.2s',
                            borderTopLeftRadius: '8px',
                            borderTopRightRadius: '8px'
                        }}
                    >
                        <FileSpreadsheet size={20} />
                        CSV UPLOAD
                    </button>
                </div>

                {activeTab === 'bulk' ? (
                    <form onSubmit={handleBulkSubmit} className="auth-form">
                        <div className="input-group">
                            <label>SELECT .CSV PAYLOAD</label>
                            <input
                                type="file"
                                accept=".csv"
                                onChange={(e) => {
                                    if (e.target.files && e.target.files.length > 0) {
                                        setCsvFile(e.target.files[0]);
                                    }
                                }}
                                style={{
                                    padding: '1.5rem',
                                    border: '2px dashed var(--status-green)',
                                    borderRadius: '8px',
                                    background: 'rgba(0, 255, 100, 0.05)',
                                    color: 'white',
                                    cursor: 'pointer'
                                }}
                            />
                            <p style={{ marginTop: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                Ensure columns match: Type, Name, Series, Category, Price, ImageUrl, SFX, Description, StockLevel
                            </p>
                        </div>
                        <button type="submit" className="login-btn" disabled={isLoading || !csvFile} style={{ marginTop: '2rem', background: 'var(--status-green)', color: '#000' }}>
                            {isLoading ? 'UPLOADING TO MAINFRAME...' : 'EXECUTE BULK IMPORT'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="input-group">
                            <label>PRODUCT NAME</label>
                            <input type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="e.g. Masterlise Goku" />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="input-group">
                                <label>PRICE (£)</label>
                                <input type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} required placeholder="0.00" />
                            </div>
                            <div className="input-group">
                                <label>STARTING STOCK LEVEL</label>
                                <input type="number" value={stockLevel} onChange={e => setStockLevel(e.target.value)} required />
                            </div>
                        </div>

                        <div className="input-group">
                            <label>HIGH-RES IMAGE URL</label>
                            <input type="url" value={imageUrl} onChange={e => setImageUrl(e.target.value)} required placeholder="https://..." />
                        </div>

                        {activeTab === 'figure' && (
                            <>
                                <div className="input-group">
                                    <label>ANIME SERIES</label>
                                    <input type="text" value={series} onChange={e => setSeries(e.target.value)} required placeholder="e.g. Dragon Ball Z" />
                                </div>
                                <div className="input-group">
                                    <label>VFX SOUNDTEXT</label>
                                    <input type="text" value={sfx} onChange={e => setSfx(e.target.value)} placeholder="e.g. BOOM!" />
                                </div>
                            </>
                        )}

                        {activeTab === 'apparel' && (
                            <>
                                <div className="input-group">
                                    <label>APPAREL CATEGORY</label>
                                    <select value={category} onChange={e => setCategory(e.target.value)} required style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', borderRadius: '4px' }}>
                                        <option value="" disabled>Select a type...</option>
                                        <option value="T-Shirt">T-Shirt</option>
                                        <option value="Hoodie">Hoodie</option>
                                        <option value="Jacket">Jacket</option>
                                        <option value="Longsleeve">Longsleeve</option>
                                        <option value="Accessory">Accessory</option>
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label>FABRIC DESCRIPTION</label>
                                    <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} placeholder="Cotton, print styles, etc..." style={{ width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', borderRadius: '4px' }}></textarea>
                                </div>
                            </>
                        )}

                        <div className="divider-line" style={{ margin: '2rem 0', opacity: 0.3 }}></div>
                        <h4 style={{ color: 'var(--neon-blue)', marginBottom: '1rem', letterSpacing: '2px' }}>LOGISTICS & DIMENSIONS</h4>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
                            <div className="input-group">
                                <label>WEIGHT (KG)</label>
                                <input type="number" step="0.01" value={weightKg} onChange={e => setWeightKg(e.target.value)} placeholder="1.20" />
                            </div>
                            <div className="input-group">
                                <label>WIDTH (CM)</label>
                                <input type="number" step="0.01" value={widthCm} onChange={e => setWidthCm(e.target.value)} placeholder="15.00" />
                            </div>
                            <div className="input-group">
                                <label>LENGTH (CM)</label>
                                <input type="number" step="0.01" value={lengthCm} onChange={e => setLengthCm(e.target.value)} placeholder="15.00" />
                            </div>
                            <div className="input-group">
                                <label>HEIGHT (CM)</label>
                                <input type="number" step="0.01" value={heightCm} onChange={e => setHeightCm(e.target.value)} placeholder="25.00" />
                            </div>
                        </div>

                        <button type="submit" className="login-btn" disabled={isLoading} style={{ marginTop: '2rem', background: activeTab === 'figure' ? 'var(--neon-blue)' : 'var(--action-orange)', color: '#000' }}>
                            {isLoading ? 'UPLOADING TO MAINFRAME...' : 'DEPLOY TO STOREFRONT'}
                        </button>
                    </form>
                )}
            </div>
        </section>
    );
};

export default AdminDashboard;
