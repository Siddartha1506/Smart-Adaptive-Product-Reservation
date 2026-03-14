import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Tag, Server, CheckCircle2, TrendingDown } from 'lucide-react';
import axios from 'axios';

export default function ReservationPage() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  
  const [targetPrice, setTargetPrice] = useState(0);
  const [prediction, setPrediction] = useState(0);
  const [duration, setDuration] = useState(30);
  const [errorMsg, setErrorMsg] = useState('');
  
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const fetchInitial = async () => {
        try {
            const { data } = await axios.get(`http://localhost:5000/api/products`);
            setSearchResults(data.slice(0, 5));
            
            // Handle redirect from Deals "Claim Now"
            const claimId = searchParams.get('product_id');
            if (claimId) {
                const product = data.find(p => p.product_id.toString() === claimId);
                if (product) {
                    handleSelectProduct(product);
                } else {
                    // Try to fetch it directly if it wasn't in the top 5
                    const specific = await axios.get(`http://localhost:5000/api/products?search=${claimId}`);
                    if (specific.data.length > 0) handleSelectProduct(specific.data[0]);
                }
            }
        } catch(e) {}
    }
    fetchInitial();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.get(`http://localhost:5000/api/products?search=${searchQuery}`);
      setSearchResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectProduct = async (product) => {
    setSelectedProduct(product);
    
    // Requirement 2: Slider Default Price Enhancement (Simulated most frequent price)
    // Most frequent price simulated as: lowest + (current - lowest) * 0.25 (a common discount point)
    const range = product.current_price - product.lowest_price_last_year;
    const frequentPrice = Math.floor(product.lowest_price_last_year + (range * 0.25));
    
    setTargetPrice(frequentPrice);
    setStep(2);

    // Fetch AI Prediction
    try {
        const { data } = await axios.get(`http://localhost:5000/api/predictions/${product.product_id}?product_name=${encodeURIComponent(product.product_name)}&current_price=${product.current_price}`);
        if (data.predictedPriceRange) {
            setPrediction(data.predictedPriceRange.min);
        } else {
            // Fallback to simple logic if backend fails or has no history
            setPrediction(Math.floor((product.current_price + product.previous_price) / 2));
        }
    } catch(e) {
        setPrediction(Math.floor((product.current_price + product.previous_price) / 2));
    }
  };

  const getPrediction = () => {
    return prediction || Math.floor((selectedProduct.current_price + selectedProduct.previous_price) / 2);
  };

  const handleConfirm = async () => {
    // Validation Rule
    if (targetPrice < selectedProduct.lowest_price_last_year || targetPrice >= selectedProduct.current_price) {
        setErrorMsg("Target price must be between last year's lowest price and the current price.");
        return;
    }
    setErrorMsg('');

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));
      
      await axios.post('http://localhost:5000/api/reservations', {
        product_id: selectedProduct.product_id,
        target_price: parseInt(targetPrice),
        duration_days: duration
      }, {
        headers: { Authorization: `Bearer ${token}`, 'user-id': user?.user_id || 1 }
      });
      alert('Deal secured successfully.'); // Notification requirement
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      alert('Failed to create reservation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '60px 24px' }}>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '16px', textAlign: 'center' }}>
          Reserve a <span className="text-gradient">Product</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', marginBottom: '40px' }}>
          {step === 1 ? "Search our product catalog and select an item to monitor." : "Set your desired target price for this product."}
        </p>

        <div className="glass-card">
          {step === 1 ? (
            <div>
              <form onSubmit={handleSearch} style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Search products by name, category..." 
                  value={searchQuery} 
                  onChange={e => setSearchQuery(e.target.value)} 
                  style={{ flex: 1 }}
                />
                <button type="submit" className="btn-primary" disabled={loading} style={{ padding: '0 24px' }}>
                  <Search size={20} />
                </button>
              </form>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {searchResults.length === 0 && !loading && (
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No products found.</p>
                )}
                {searchResults.map(product => (
                  <div key={product.product_id} onClick={() => handleSelectProduct(product)}
                      style={{ 
                        padding: '16px', 
                        border: '1px solid var(--border-color)', 
                        borderRadius: '12px', 
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        transition: 'all 0.2s',
                        background: 'rgba(255,255,255,0.02)'
                      }}
                      onMouseOver={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                      onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
                  >
                    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                      <img src={product.image_url} alt={product.product_name} style={{ width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover' }} />
                      <div>
                        <h3 style={{ fontWeight: '500', marginBottom: '4px' }}>{product.product_name}</h3>
                        <div style={{ display: 'flex', gap: '12px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Tag size={14}/> {product.category}</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Server size={14}/> {product.platform}</span>
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--primary)' }}>₹{product.current_price}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="animate-fade-in">
              {/* Product Overview Section */}
              <div style={{ display: 'flex', gap: '20px', background: 'rgba(99, 102, 241, 0.05)', padding: '24px', borderRadius: '12px', marginBottom: '24px', border: '1px solid rgba(99, 102, 241, 0.2)', alignItems: 'center' }}>
                <img src={selectedProduct.image_url} alt={selectedProduct.product_name} style={{ width: '100px', height: '100px', borderRadius: '8px', objectFit: 'cover' }}/>
                <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>{selectedProduct.product_name}</h3>
                    <div style={{ display: 'flex', gap: '12px', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '12px' }}>
                        <span>{selectedProduct.platform}</span>
                        <span>•</span>
                        <span>{selectedProduct.category}</span>
                    </div>
                </div>
              </div>

              {/* Price Details Section */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
                  <div style={{ background: 'var(--background-color)', padding: '16px', borderRadius: '8px', textAlign: 'center' }}>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Current Price</p>
                      <p style={{ fontWeight: 'bold', color: 'var(--text-color)', fontSize: '1.1rem' }}>₹{selectedProduct.current_price}</p>
                  </div>
                  <div style={{ background: 'var(--background-color)', padding: '16px', borderRadius: '8px', textAlign: 'center' }}>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Previous Price</p>
                      <p style={{ fontWeight: 'bold', color: 'var(--text-muted)', fontSize: '1.1rem', textDecoration: 'line-through' }}>₹{selectedProduct.previous_price}</p>
                  </div>
                  <div style={{ background: 'var(--background-color)', padding: '16px', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(34, 197, 94, 0.3)' }}>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Lowest Last Year</p>
                      <p style={{ fontWeight: 'bold', color: 'var(--success)', fontSize: '1.1rem' }}>₹{selectedProduct.lowest_price_last_year}</p>
                  </div>
              </div>

              {/* Prediction Section */}
              <div style={{ background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.3)', padding: '16px', borderRadius: '8px', marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <TrendingDown size={24} color="var(--accent)" />
                  <div>
                      <p style={{ color: 'var(--accent)', fontWeight: 'bold', fontSize: '1.1rem' }}>Predicted Next Sale Price: ₹{getPrediction()}</p>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Based on historical simulated prices.</p>
                  </div>
              </div>

              {/* Target Price Slider Section */}
              <div className="input-group" style={{ marginBottom: '40px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '16px' }}>
                    <label className="input-label" style={{ margin: 0 }}>Target Price</label>
                    <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)' }}>₹{targetPrice}</span>
                </div>
                
                <input 
                    type="range" 
                    min={selectedProduct.lowest_price_last_year} 
                    max={selectedProduct.current_price - 1} 
                    value={targetPrice} 
                    onChange={e => {
                        setTargetPrice(Number(e.target.value));
                        setErrorMsg(''); // Clear error on slide
                    }}
                    style={{ width: '100%', cursor: 'pointer', height: '6px', accentColor: 'var(--primary)' }} 
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <span>₹{selectedProduct.lowest_price_last_year}</span>
                    <span>₹{selectedProduct.current_price - 1}</span>
                </div>
                {errorMsg && <p style={{ color: 'var(--danger)', fontSize: '0.85rem', marginTop: '12px' }}>{errorMsg}</p>}
                
                <div style={{ marginTop: '24px' }}>
                    <label className="input-label" style={{ marginBottom: '8px' }}>Tracking Duration</label>
                    <select 
                        className="input-field" 
                        value={duration} 
                        onChange={e => setDuration(parseInt(e.target.value))}
                        style={{ width: '100%', padding: '12px' }}
                    >
                        <option value={7}>7 Days (Short Term)</option>
                        <option value={15}>15 Days (Medium Term)</option>
                        <option value={30}>30 Days (Standard - 1 Month)</option>
                        <option value={60}>60 Days (Long Term - 2 Months)</option>
                    </select>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '16px' }}>
                <button onClick={() => setStep(1)} className="btn-secondary" style={{ flex: 1 }}>Back to Search</button>
                <button onClick={handleConfirm} className="btn-primary" style={{ flex: 2 }} disabled={loading}>
                  {loading ? 'Confirming...' : <><CheckCircle2 size={20} /> Reserve for ₹{targetPrice}</>}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
