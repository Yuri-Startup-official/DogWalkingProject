import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../api/context/AuthContext';
import { Icon } from '../components/Icon';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.publicId) return;
    
    apiClient.get(`/Orders/owner/${user.publicId}`)
      .then(res => setOrders(res.data))
      .catch(err => {
        console.error(err);
        setError('Не удалось загрузить заказы.');
      });
  }, [user]);

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Кабинет Владельца</h1>
      
      <div style={{ display: 'flex', gap: '15px', marginBottom: '30px', flexWrap: 'wrap' }}>
        <Link to="/pets" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 20px', background: '#2196F3', color: 'white', textDecoration: 'none', borderRadius: '8px', fontWeight: 'bold' }}>
          <Icon name="paw" size={18} /> Мои питомцы
        </Link>
        <Link to="/create-order" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 20px', background: '#4CAF50', color: 'white', textDecoration: 'none', borderRadius: '8px', fontWeight: 'bold' }}>
          <Icon name="plus" size={18} /> Создать заказ
        </Link>
      </div>

      <h2>Мои заказы</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      
      {orders.length === 0 && !error ? (
        <p style={{ color: '#666' }}>Заказов пока нет.</p>
      ) : (
        <div style={{ display: 'grid', gap: '15px' }}>
          {orders.map(o => (
            <div key={o.id} style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px', background: '#fafafa' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span style={{ fontWeight: 'bold', fontSize: '1.1em' }}>
                  {o.serviceType === 'Boarding' ? 'Передержка' : 'Выгул'}
                </span>
                <span style={{ 
                  padding: '4px 10px', 
                  borderRadius: '20px', 
                  fontSize: '0.85em',
                  background: o.status === 'Pending' ? '#fff3e0' : '#e8f5e9',
                  color: o.status === 'Pending' ? '#ef6c00' : '#2e7d32'
                }}>
                  {o.status}
                </span>
              </div>
              <p style={{ margin: '5px 0' }}><strong>Дата начала:</strong> {new Date(o.startAt).toLocaleString('ru-RU')}</p>
              <p style={{ margin: '5px 0' }}><strong>Адрес:</strong> {o.locationAddress || 'Не указан'}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}