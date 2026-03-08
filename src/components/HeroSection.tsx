import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Sparkles, Camera, Upload, X } from 'lucide-react';
import './HeroSection.css';

interface HeroSectionProps {
    onLoginSuccess: (userData: any) => void;
    isLoginOpen: boolean;
    setIsLoginOpen: (isOpen: boolean) => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onLoginSuccess, isLoginOpen, setIsLoginOpen }) => {
    const [isSignUp, setIsSignUp] = useState(false); // Toggle between Login and Sign Up

    // Login State
    const [alias, setAlias] = useState('');
    const [passcode, setPasscode] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    // Sign Up State
    const [email, setEmail] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [address1, setAddress1] = useState('');
    const [address2, setAddress2] = useState('');
    const [address3, setAddress3] = useState('');
    const [city, setCity] = useState('');
    const [county, setCounty] = useState('');
    const [country, setCountry] = useState('');
    const [postcode, setPostcode] = useState('');
    const [mobileNumber, setMobileNumber] = useState('');
    const [avatarBase64, setAvatarBase64] = useState('');

    // Camera State
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarBase64(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const startCamera = async () => {
        setIsCameraOpen(true);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (err) {
            alert("Unable to access camera.");
            setIsCameraOpen(false);
        }
    };

    const takePicture = () => {
        if (videoRef.current && canvasRef.current) {
            const context = canvasRef.current.getContext('2d');
            if (context) {
                canvasRef.current.width = 300;
                canvasRef.current.height = 300;
                // Crop center of video stream for a square avatar
                const vw = videoRef.current.videoWidth;
                const vh = videoRef.current.videoHeight;
                const minDim = Math.min(vw, vh);
                const startX = (vw - minDim) / 2;
                const startY = (vh - minDim) / 2;

                context.drawImage(
                    videoRef.current,
                    startX, startY, minDim, minDim,
                    0, 0, 300, 300
                );
                const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.8);
                setAvatarBase64(dataUrl);
            }
            stopCamera();
        }
    };

    const stopCamera = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
            tracks.forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }
        setIsCameraOpen(false);
    };

    const handleLogin = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ alias, passcode })
            });
            const data = await response.json();

            if (data.success) {
                setIsLoginOpen(false);
                setErrorMsg('');
                alert(`Login Successful! Welcome back, ${data.user.Alias}`);
                onLoginSuccess(data.user);
            } else {
                setErrorMsg(data.message || 'Invalid credentials.');
            }
        } catch (err) {
            setErrorMsg('Network error connecting to HQ.');
        }
    };

    const handleRegister = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    alias, passcode, email,
                    firstName, lastName,
                    address1, address2, address3,
                    city, county, country, postcode, mobileNumber,
                    avatarBase64
                })
            });
            const data = await response.json();

            if (data.success) {
                setIsSignUp(false);
                setErrorMsg('');
                alert('Guild Registration Successful! You may now login.');
                // Clear sign up fields
                setPasscode('');
                setAvatarBase64('');
            } else {
                setErrorMsg(data.message || 'Registration failed.');
            }
        } catch (err) {
            setErrorMsg('Network error connecting to HQ.');
        }
    };

    return (
        <>
            <section className="hero-container flex-center">
                <div className="hero-content">
                    <motion.div
                        initial={{ y: 50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.5 }}
                    >
                        <h1 className="hero-title">
                            AWAKEN YOUR <span className="text-orange">COLLECTION</span>
                        </h1>
                        <p className="hero-subtitle">
                            The elite armory for premium PVC figures. Join the guild to unlock legendary rewards and power up your display.
                        </p>

                        <motion.button
                            className="btn-action giant-btn"
                            onClick={() => setIsLoginOpen(true)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <Shield size={28} />
                            JOIN THE GUILD
                        </motion.button>
                    </motion.div>
                </div>
            </section>

            {/* Stylized Login Modal */}
            <AnimatePresence>
                {isLoginOpen && (
                    <motion.div
                        className="modal-overlay flex-center"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => { setIsLoginOpen(false); stopCamera(); }}
                    >
                        <motion.div
                            className="modal-card card-panel"
                            initial={{ scale: 0.8, y: 100, rotate: -5 }}
                            animate={{ scale: 1, y: 0, rotate: 0 }}
                            exit={{ scale: 0.8, y: 100, rotate: 5 }}
                            transition={{ type: "spring", bounce: 0.5, duration: 0.6 }}
                            onClick={(e: React.MouseEvent) => e.stopPropagation()}
                        >
                            <button className="close-btn" onClick={() => { setIsLoginOpen(false); stopCamera(); }}>✕</button>

                            <div className="modal-header">
                                <h2>IDENTIFICATION REQUIRED</h2>
                                <div className="divider-line"></div>
                            </div>

                            <div className="modal-tabs">
                                <button
                                    className={`tab-btn ${!isSignUp ? 'active' : ''}`}
                                    onClick={() => { setIsSignUp(false); setErrorMsg(''); }}
                                >
                                    LOGIN
                                </button>
                                <button
                                    className={`tab-btn ${isSignUp ? 'active' : ''}`}
                                    onClick={() => { setIsSignUp(true); setErrorMsg(''); }}
                                >
                                    NEW HUNTER
                                </button>
                            </div>

                            <form className="login-form">
                                {errorMsg && (
                                    <div style={{ color: 'var(--action-orange)', fontWeight: 900, textAlign: 'center', marginBottom: '1rem' }}>
                                        ⚠️ {errorMsg}
                                    </div>
                                )}

                                <div className={isSignUp ? "form-content form-grid" : "form-content"}>
                                    {!isSignUp ? (
                                        // LOGIN VIEW
                                        <>
                                            <div className="input-group full-width">
                                                <label>HUNTER ALIAS</label>
                                                <input
                                                    type="text"
                                                    placeholder="Enter your username"
                                                    value={alias}
                                                    onChange={(e) => setAlias(e.target.value)}
                                                />
                                            </div>

                                            <div className="input-group full-width" style={{ marginTop: '1.5rem' }}>
                                                <label>PASSCODE</label>
                                                <input
                                                    type="password"
                                                    placeholder="••••••••"
                                                    value={passcode}
                                                    onChange={(e) => setPasscode(e.target.value)}
                                                />
                                            </div>
                                        </>
                                    ) : (
                                        // SIGN UP VIEW
                                        <>
                                            <div className="input-group full-width" style={{ textAlign: 'center', marginBottom: '1rem' }}>
                                                <label>PROFILE AVATAR</label>
                                                <div className="avatar-preview-container">
                                                    {isCameraOpen ? (
                                                        <div className="camera-view">
                                                            <video ref={videoRef} autoPlay playsInline className="avatar-video" />
                                                            <div className="camera-actions">
                                                                <button type="button" className="btn-action small-btn" onClick={takePicture}>
                                                                    <Camera size={16} /> SNAP
                                                                </button>
                                                                <button type="button" className="btn-action cancel-btn" onClick={stopCamera}>
                                                                    <X size={16} /> ABORT
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="avatar-preview">
                                                            {avatarBase64 ? (
                                                                <img src={avatarBase64} alt="Avatar" className="avatar-img" />
                                                            ) : (
                                                                <div className="avatar-placeholder">NO IMAGE</div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>

                                                {!isCameraOpen && (
                                                    <div className="avatar-controls flex-center" style={{ gap: '0.5rem', marginTop: '0.5rem' }}>
                                                        <label className="btn-action small-btn upload-label cursor-pointer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                                                            <Upload size={16} /> UPLOAD
                                                            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden-input" style={{ display: 'none' }} />
                                                        </label>
                                                        <button type="button" className="btn-action small-btn" onClick={startCamera} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                                                            <Camera size={16} /> CAMERA
                                                        </button>
                                                        {avatarBase64 && (
                                                            <button type="button" className="btn-action cancel-btn" onClick={() => setAvatarBase64('')} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', backgroundColor: '#e74c3c' }}>
                                                                <X size={16} /> REMOVE
                                                            </button>
                                                        )}
                                                    </div>
                                                )}
                                                <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>
                                            </div>

                                            <div className="input-group">
                                                <label>ALIAS (USERNAME)</label>
                                                <input type="text" value={alias} onChange={(e) => setAlias(e.target.value)} required />
                                            </div>
                                            <div className="input-group">
                                                <label>EMAIL</label>
                                                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                                            </div>
                                            <div className="input-group">
                                                <label>FIRST NAME</label>
                                                <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                                            </div>
                                            <div className="input-group">
                                                <label>LAST NAME</label>
                                                <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                                            </div>
                                            <div className="input-group">
                                                <label>PASSCODE</label>
                                                <input type="password" value={passcode} onChange={(e) => setPasscode(e.target.value)} required />
                                            </div>
                                            <div className="input-group">
                                                <label>MOBILE NUMBER</label>
                                                <input type="tel" value={mobileNumber} onChange={(e) => setMobileNumber(e.target.value)} required />
                                            </div>
                                            <div className="input-group full-width">
                                                <label>ADDRESS LINE 1</label>
                                                <input type="text" value={address1} onChange={(e) => setAddress1(e.target.value)} required />
                                            </div>
                                            <div className="input-group full-width">
                                                <label>ADDRESS LINE 2 (OPTIONAL)</label>
                                                <input type="text" value={address2} onChange={(e) => setAddress2(e.target.value)} />
                                            </div>
                                            <div className="input-group full-width">
                                                <label>ADDRESS LINE 3 (OPTIONAL)</label>
                                                <input type="text" value={address3} onChange={(e) => setAddress3(e.target.value)} />
                                            </div>
                                            <div className="input-group">
                                                <label>CITY</label>
                                                <input type="text" value={city} onChange={(e) => setCity(e.target.value)} required />
                                            </div>
                                            <div className="input-group">
                                                <label>COUNTY / STATE</label>
                                                <input type="text" value={county} onChange={(e) => setCounty(e.target.value)} />
                                            </div>
                                            <div className="input-group">
                                                <label>COUNTRY</label>
                                                <input type="text" value={country} onChange={(e) => setCountry(e.target.value)} required />
                                            </div>
                                            <div className="input-group">
                                                <label>POSTCODE / ZIP</label>
                                                <input type="text" value={postcode} onChange={(e) => setPostcode(e.target.value)} required />
                                            </div>
                                        </>
                                    )}
                                </div>

                                <motion.button
                                    type="button"
                                    className="btn-action w-full submit-btn"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={isSignUp ? handleRegister : handleLogin}
                                >
                                    <Sparkles size={20} />
                                    {isSignUp ? "JOIN GUILD" : "SIGN IN"}
                                </motion.button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default HeroSection;
