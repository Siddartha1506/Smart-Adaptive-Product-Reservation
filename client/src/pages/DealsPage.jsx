import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Tag, ExternalLink } from 'lucide-react';

export default function DealsPage() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDeals = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/deals');
        setDeals(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDeals();
  }, []);

  if (loading) return <div className="container" style={{ padding: '80px', textAlign: 'center' }}>Loading deals...</div>;

  return (
    <div className="container animate-fade-in" style={{ padding: '40px 24px' }}>
      <div style={{ textAlign: 'center', marginBottom: '60px' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '16px' }}>
          Marketplace <span className="text-gradient">Deals</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem', maxWidth: '600px', margin: '0 auto' }}>
          Simulated active deals from major e-commerce platforms. Target a lower price or claim them now!
        </p>
      </div>

      {deals.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px' }}>
          <Tag size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px', marginInline: 'auto' }} />
          <h3>No deals available right now</h3>
          <p style={{ color: 'var(--text-muted)' }}>Check back later! When target prices are hit and users pass on their reservations, they'll appear here.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
          {deals.map(deal => (
            <div key={deal.deal_id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', padding: '0', overflow: 'hidden' }}>
              
              <div style={{ position: 'relative', height: '180px', background: '#f3f4f6' }}>
                <img 
                  src={deal.image} 
                  alt={deal.product_name} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span className="badge badge-success" style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(34, 197, 94, 0.9)', color: 'white', fontWeight: 'bold' }}>
                  {deal.discount_percentage}% OFF
                </span>
                <span className="badge badge-active" style={{ position: 'absolute', top: '12px', left: '12px', background: 'rgba(124, 58, 237, 0.9)', color: 'white' }}>
                  {deal.platform}
                </span>
              </div>

              <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '16px', lineHeight: '1.4' }}>{deal.product_name}</h3>
                
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '24px' }}>
                  <span style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--success)' }}>
                    ₹{deal.deal_price.toLocaleString()}
                  </span>
                  <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    ₹{deal.original_price.toLocaleString()}
                  </span>
                </div>

                <button 
                  className="btn-primary" 
                  style={{ width: '100%', marginTop: 'auto', textAlign: 'center', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
                  onClick={() => navigate(`/reserve?product_id=${deal.deal_id}`)}
                >
                  <ExternalLink size={18} />
                  Claim Now
                </button>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}
