import { useState, useEffect } from 'react';
import apiClient from '../api/client';
import { useAuth } from '../api/context/AuthContext';
import { MapPage } from '../components/MapPage';

export default function WalkerDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [responses, setResponses] = useState([]); 

  // Преобразование данных для карты
  const toViewOrder = (order) => {
    return {
      id: order.id,
      dog: order.dog?.name || 'Собака',
      detail: [order.dog?.breed, order.dog?.age ? `${order.dog.age} лет` : null].filter(Boolean).join(' · '),
      service: order.serviceType === 'Boarding' ? 'Передержка' : 'Выгул',
      area: order.area,
      date: new Date(order.startAt).toLocaleString('ru-RU'),
      price: 'По договорённости',
      note: order.description,
      position: [30 + Math.random() * 40, 30 + Math.random() * 40], 
      state: order.status,
    };
  };

  const fetchOrders = async () => {
    try {
      const { data } = await apiClient.get('/Orders/available');
      const mapped = data.map(toViewOrder);
      setOrders(mapped);
      if (mapped.length > 0) setSelectedId(mapped[0].id);
    } catch (err) {
      console.error('Ошибка загрузки доступных заказов', err);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleRespond = async (order) => {
    try {
      await apiClient.post(`/Orders/${order.id}/applications`);
      setResponses((prev) => [...prev, order.id]);
      alert('Отклик отправлен!');
    } catch (err) {
      alert('Не удалось отправить отклик');
    }
  };

  return (
    <div>
      <MapPage
        role="walker"
        orders={orders}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onRespond={handleRespond}
        responses={responses}
      />
    </div>
  );
}