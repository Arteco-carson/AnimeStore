import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import HeroSection from './components/HeroSection'
import ProductCard from './components/ProductCard'
import UserDashboard from './components/UserDashboard'
import CheckoutModal from './components/CheckoutModal'
import UserProfile from './components/UserProfile'
import Apparel from './components/Apparel'
import AdminDashboard from './components/AdminDashboard'
import './App.css'

interface Figure {
  FigureID: number;
  Name: string;
  Series: string;
  Price: number;
  ImageUrl: string;
  SFX: string;
  WeightKg: string;
  WidthCm: string;
  LengthCm: string;
  HeightCm: string;
}

export interface CartProduct {
  id: string; // Unified cross-table key like "fig_1" or "app_2"
  name: string;
  price: number;
  imageUrl: string;
  WeightKg: string;
  WidthCm: string;
  LengthCm: string;
  HeightCm: string;
}

interface CartItem {
  product: CartProduct;
  quantity: number;
}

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
  IsAdmin?: boolean;
}

function App() {
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [cart, setCart] = useState<CartItem[]>([])
  const [products, setProducts] = useState<Figure[]>([])
  const [user, setUser] = useState<User | null>(null)
  const [currentView, setCurrentView] = useState<'home' | 'profile' | 'apparel' | 'armory' | 'admin'>('home')
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoginOpen, setIsLoginOpen] = useState(false)

  // Dynamic Shipping State
  const [shippingCost, setShippingCost] = useState(0)
  const [shippingProvider, setShippingProvider] = useState('Standard')

  useEffect(() => {
    fetch('http://localhost:5000/api/figures')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setProducts(data)
      })
      .catch(err => console.error("Failed to load figures from API", err))
  }, [])

  // Computed cart values
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const vatAmount = cartSubtotal * 0.20;
  const cartTotal = cartSubtotal + vatAmount + shippingCost;

  // React hook to proxy Royal Mail/DPD dynamic shipping calculations
  useEffect(() => {
    if (cart.length === 0) {
      setShippingCost(0);
      setShippingProvider('None Required');
      return;
    }

    const fetchShipping = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/shipping/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cart, user })
        });
        const data = await res.json();

        if (data.success) {
          setShippingCost(data.shippingCost);
          setShippingProvider(data.provider);
        }
      } catch (err) {
        console.error("Failed to connect to shipping calculator", err);
        setShippingCost(15.00); // Fallback standard
        setShippingProvider('AURA TAX (GUEST RATE)');
      }
    };

    fetchShipping();
  }, [cart, user]);

  const handleAddToCart = (product: CartProduct) => {
    setCart(prev => {
      const existingItem = prev.find(item => item.product.id === product.id);
      if (existingItem) {
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }

  const handleRemoveFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  }

  const handleUpdateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity < 1) return; // Prevent setting quantity below 1 via this method; use remove instead
    setCart(prev => prev.map(item =>
      item.product.id === productId ? { ...item, quantity: newQuantity } : item
    ));
  }

  const filteredProducts = products.filter(product =>
    product.Name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.Series.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-halftone app-container">
      <Navbar
        cartCount={cartCount}
        onCartClick={() => setIsCheckoutOpen(true)}
        user={user}
        onProfileClick={() => setCurrentView('profile')}
        onLogoutClick={() => { setUser(null); setCurrentView('home'); }}
        onHomeClick={() => setCurrentView('home')}
        onApparelClick={() => setCurrentView('apparel')}
        onArmoryClick={() => setCurrentView('armory')}
        onAdminClick={() => setCurrentView('admin')}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onLoginClick={() => setIsLoginOpen(true)}
      />

      <main>
        {currentView === 'home' ? (
          <>
            <HeroSection
              onLoginSuccess={(userData) => setUser(userData)}
              isLoginOpen={isLoginOpen}
              setIsLoginOpen={setIsLoginOpen}
            />

            {/* Product Gallery */}
            <section className="container" style={{ padding: '6rem 2rem' }}>
              <div className="flex-between" style={{ marginBottom: '4rem' }}>
                <h2 style={{ fontSize: '3rem', color: 'var(--text-main)', textShadow: '2px 2px 0px #000', WebkitTextStroke: '1px #000' }}>
                  LATEST <span style={{ color: 'var(--neon-blue)' }}>DROPS</span>
                </h2>
                <button className="btn-ghost" style={{ padding: '0.5rem 1rem', fontWeight: 900, fontStyle: 'italic' }}>
                  VIEW ALL TARGETS →
                </button>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '3rem'
              }}>
                {products.length === 0 ? (
                  <p style={{ color: 'var(--text-main)', fontSize: '1.2rem', fontStyle: 'italic', opacity: 0.7 }}>
                    Awaiting intelligence... (Cannot connect to Database Server)
                  </p>
                ) : filteredProducts.length > 0 ? (
                  filteredProducts.map(product => (
                    <ProductCard
                      key={product.FigureID}
                      id={product.FigureID.toString()}
                      name={product.Name}
                      series={product.Series}
                      price={product.Price}
                      imageUrl={product.ImageUrl}
                      sfx={product.SFX}
                      onAddToCart={() => handleAddToCart({
                        id: `fig_${product.FigureID}`,
                        name: product.Name,
                        price: product.Price,
                        imageUrl: product.ImageUrl,
                        WeightKg: product.WeightKg || '1.20',
                        WidthCm: product.WidthCm || '15.00',
                        LengthCm: product.LengthCm || '15.00',
                        HeightCm: product.HeightCm || '25.00'
                      })}
                    />
                  ))
                ) : (
                  <p style={{ color: 'var(--text-main)', fontSize: '1.2rem', fontStyle: 'italic', opacity: 0.7 }}>
                    No targets discovered matching "{searchQuery}"...
                  </p>
                )}
              </div>
            </section>
          </>
        ) : currentView === 'apparel' ? (
          <Apparel
            onAddToCart={handleAddToCart}
            searchQuery={searchQuery}
          />
        ) : currentView === 'armory' ? (
          <UserDashboard user={user} />
        ) : currentView === 'admin' ? (
          <AdminDashboard />
        ) : (
          <UserProfile user={user} />
        )}

      </main>

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        subtotal={cartSubtotal}
        vatAmount={vatAmount}
        shipping={shippingCost}
        shippingProvider={shippingProvider}
        cartTotal={cartTotal}
        cartCount={cartCount}
        user={user}
        onClearCart={() => setCart([])}
        onRemoveItem={handleRemoveFromCart}
        onUpdateQuantity={handleUpdateQuantity}
        onPurchaseComplete={(updatedUser) => setUser(updatedUser)}
      />
    </div>
  )
}

export default App
