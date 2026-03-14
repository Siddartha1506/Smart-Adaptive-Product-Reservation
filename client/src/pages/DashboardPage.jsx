import { useState, useEffect } from 'react';
import { Package, Trash2, Calendar, Target, FileSpreadsheet } from 'lucide-react';
import axios from 'axios';

export default function DashboardPage() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleExportExcel = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    const userId = user?.user_id || 1;
    window.open(`http://localhost:5000/api/export/excel?user-id=${userId}`, '_blank');
  };

  const fetchReservations = async () => {
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));
      const { data } = await axios.get('http://localhost:5000/api/reservations', {
        headers: { Authorization: `Bearer ${token}`, 'user-id': user?.user_id || 1 }
      });
      setReservations(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user'));
      await axios.delete(`http://localhost:5000/api/reservations/${id}`, {
        headers: { Authorization: `Bearer ${token}`, 'user-id': user?.user_id || 1 }
      });
      fetchReservations();
    } catch (err) {
      console.error(err);
      alert('Failed to cancel reservation');
    }
  };

  if (loading) return <div className="container" style={{ padding: '80px', textAlign: 'center' }}>Loading...</div>;

  return (
    <div className="container animate-fade-in" style={{ padding: '40px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2rem' }}>My Dashboard</h1>
        <button onClick={handleExportExcel} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FileSpreadsheet size={18} />
          Export to Excel
        </button>
      </div>

      {reservations.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px 24px' }}>
          <Package size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px', marginInline: 'auto' }} />
          <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>No active reservations</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>You aren't tracking any products right now.</p>
          <button onClick={() => window.location.href='/reserve'} className="btn-primary">Create Reservation</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px' }}>
          {reservations.map(res => (
            <div key={res.reservation_id} className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '4px' }}>{res.product_name}</h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{res.platform} • {res.category}</p>
                </div>
                <span className={`badge badge-${res.reservation_status.toLowerCase()}`}>
                  {res.reservation_status}
                </span>
              </div>

              {res.reservation_status === 'Reserved' && (
                <div style={{ padding: '12px', background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.3)', borderRadius: '8px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent)' }}>
                  <Target size={18} />
                  <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>Target price reached! Item is reserved.</span>
                </div>
              )}

              <div style={{ background: 'var(--surface-color)', padding: '16px', borderRadius: '8px', marginBottom: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Target Price</span>
                  <span style={{ fontWeight: '600' }}>₹{res.target_price}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Current Price</span>
                  <span style={{ fontWeight: '600', color: 'var(--success)' }}>₹{res.current_price}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={14}/> Start Date</span>
                  <span style={{ fontWeight: '500', fontSize: '0.875rem' }}>
                    {res.start_date ? new Date(res.start_date).toLocaleDateString() : new Date(res.reservation_date).toLocaleDateString()}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={14}/> End Date</span>
                  <span style={{ fontWeight: '500', fontSize: '0.875rem' }}>
                    {res.end_date ? new Date(res.end_date).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                {res.order_status && (
                  <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Order Status</span>
                      <span style={{ fontWeight: '600', color: 'var(--primary)' }}>{res.order_status}</span>
                    </div>
                    {res.order_date && (
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Order Date</span>
                        <span style={{ fontWeight: '500', fontSize: '0.875rem' }}>{new Date(res.order_date).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div style={{ marginTop: 'auto', display: 'flex', gap: '12px' }}>
                {res.reservation_status === 'Reserved' && (
                  <button onClick={() => window.location.href='/deals'} className="btn-primary" style={{ flex: 1, padding: '10px' }}>View in Deals</button>
                )}
                {res.reservation_status === 'Pending' && (
                  <button 
                    onClick={() => handleCancel(res.reservation_id)}
                    className="btn-secondary" 
                    style={{ flex: 1, padding: '10px', color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.2)' }}
                  >
                    <Trash2 size={18} />
                    Cancel
                  </button>
                )}
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}
