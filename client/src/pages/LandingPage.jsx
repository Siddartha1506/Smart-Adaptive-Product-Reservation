import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Tag, TrendingDown, Clock, BellRing, ChevronRight } from 'lucide-react';
import axios from 'axios';

export default function LandingPage() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDeals = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/deals');
        setDeals(data.slice(0, 3)); // Show top 3 featured deals
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDeals();
  }, []);

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '80px' }}>
      
      <section style={{ textAlign: 'center', margin: '80px 0', maxWidth: '800px', marginInline: 'auto' }}>
        <div style={{ display: 'inline-block', padding: '8px 16px', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', borderRadius: '30px', fontWeight: '600', marginBottom: '24px', fontSize: '0.875rem' }}>
          ✨ The Future of Smart Shopping
        </div>
        <h1 style={{ fontSize: '3.5rem', fontWeight: '800', lineHeight: '1.2', marginBottom: '24px', letterSpacing: '-1px' }}>
          Never overpay for <br />
          <span className="text-gradient">products you love</span>
        </h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', marginBottom: '40px', maxWidth: '600px', marginInline: 'auto' }}>
          Our AI predictions track price drops. Reserve your favorite products at your desired price, and we'll lock it in when the market dips.
        </p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
          <Link to="/reserve" className="btn-primary" style={{ padding: '16px 32px', fontSize: '1.125rem' }}>Start Reserving</Link>
          <Link to="/deals" className="btn-secondary" style={{ padding: '16px 32px', fontSize: '1.125rem' }}>View Live Deals</Link>
        </div>
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', margin: '80px 0' }}>
        <div className="glass-card">
          <div style={{ background: 'rgba(99, 102, 241, 0.1)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px', color: 'var(--primary)' }}>
            <TrendingDown size={24} />
          </div>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>AI Price Prediction</h3>
          <p style={{ color: 'var(--text-muted)' }}>We use historical data and market trends to predict the best time to buy and the lowest possible price.</p>
        </div>

        <div className="glass-card">
          <div style={{ background: 'rgba(168, 85, 247, 0.1)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px', color: 'var(--accent)' }}>
            <Clock size={24} />
          </div>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Smart Reservation</h3>
          <p style={{ color: 'var(--text-muted)' }}>Set your target price and duration. We monitor millions of listings automatically 24/7.</p>
        </div>

        <div className="glass-card">
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px', color: 'var(--success)' }}>
            <BellRing size={24} />
          </div>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Instant Alerts</h3>
          <p style={{ color: 'var(--text-muted)' }}>Get notified the second your target price is reached, giving you priority to claim the deal instantly.</p>
        </div>
      </section>

      {/* Featured Deals Section */}
      <section style={{ margin: '120px 0 40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '40px' }}>
          <div>
            <h2 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '12px' }}>Featured <span className="text-gradient">Deals</span></h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Top picks from across the web, reserved just for our users.</p>
          </div>
          <Link to="/deals" style={{ color: 'var(--primary)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}>
            View All Deals <ChevronRight size={20} />
          </Link>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading amazing deals...</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
            {deals.map(deal => (
              <div key={deal.deal_id} className="glass-card h-glow" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div style={{ height: '200px', position: 'relative' }}>
                  <img src={deal.image} alt={deal.product_name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', top: '12px', left: '12px', background: 'var(--primary)', color: 'white', padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700' }}>
                    {deal.discount_percentage}% OFF
                  </div>
                </div>
                <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '12px' }}>{deal.product_name}</h3>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 'auto' }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
                      <span style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--success)' }}>₹{deal.deal_price.toLocaleString()}</span>
                      <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>₹{deal.original_price.toLocaleString()}</span>
                    </div>
                    <button onClick={() => navigate(`/reserve?product_id=${deal.deal_id}`)} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.8rem' }}>Claim</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
