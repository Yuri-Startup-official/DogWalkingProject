import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import { useAuth } from '../api/context/AuthContext';

export default function WalkerDashboard() {
  const { user } = useAuth();
  const [availableOrders, setAvailableOrders] = useState([]);

  const fetchOrders = () => {
    apiClient.get('/orders/available')
      .then(res => setAvailableOrders(res.data))
      .catch(err => console.error(err));
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleAccept = async (orderId) => {
    try {
      // Выгульщик берет заказ (передаем его ID)
      await apiClient.post(`/orders/${orderId}/accept`, { walkerId: user.id });
      alert('Вы приняли заказ!');
      fetchOrders(); // Обновляем список
    } catch (err) {
      alert('Не удалось взять заказ.');
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Кабинет Выгульщика</h1>
      <p>Добро пожаловать, {user.name}!</p>

      <h2>Доступные заказы</h2>
      {availableOrders.length === 0 ? <p>Свободных заказов пока нет.</p> : (
        <div style={{ display: 'grid', gap: '10px' }}>
          {availableOrders.map(o => (
            <div key={o.id} style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '5px', background: '#f9f9f9' }}>
              <p><strong>Услуга:</strong> {o.serviceType}</p>
              <p><strong>Дата:</strong> {new Date(o.startDate).toLocaleString()}</p>
              <button onClick={() => handleAccept(o.id)} style={{ padding: '8px 15px', background: '#4CAF50', color: 'white', border: 'none', cursor: 'pointer' }}>
                Принять заказ
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}