import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../api/context/AuthContext';
import { MapPage } from '../components/MapPage';
import { CandidatesModal } from '../components/CandidatesModal';
import { Icon } from '../components/Icon';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [candidateOrder, setCandidateOrder] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);

  // Функция для преобразования данных с бэкенда в формат карты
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
      position: [40 + Math.random() * 20, 40 + Math.random() * 20], 
      state: order.status === 'Pending' ? 'Ищет исполнителя' : 
             order.status === 'Assigned' ? 'Исполнитель назначен' : order.status,
      applicationCount: order.applicationCount || 0,
      applicationStatus: order.applicationStatus
    };
  };

  const fetchOrders = async () => {
    try {
      if (!user?.publicId) return;
      const { data } = await apiClient.get(`/Orders/owner/${user.publicId}`);
      setOrders(data.map(toViewOrder));
      if (data.length > 0 && !selectedId) setSelectedId(data[0].id);
    } catch (err) {
      console.error('Ошибка загрузки заказов', err);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [user]);

  const handleReview = async (order) => {
    setCandidateOrder(order);
    setCandidates([]);
    setLoading(true);
    try {
      const { data } = await apiClient.get(`/Orders/${order.id}/applications`);
      setCandidates(data);
    } catch (err) {
      alert('Не удалось загрузить отклики');
      setCandidateOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async (candidate) => {
    try {
      await apiClient.put(`/Orders/${candidateOrder.id}/assign/${candidate.walkerId}`);
      setCandidateOrder(null);
      fetchOrders(); // Обновляем список
      alert('Исполнитель назначен!');
    } catch (err) {
      alert('Ошибка при назначении');
    }
  };

  return (
    <div style={{ padding: '0 20px' }}>
      <MapPage
        role="owner"
        orders={orders}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onCreate={() => navigate('/create-order')}
        onReview={handleReview}
        responses={[]}
      />
      
      {candidateOrder && (
        <CandidatesModal
          order={candidateOrder}
          candidates={candidates}
          onClose={() => setCandidateOrder(null)}
          onAssign={handleAssign}
          loading={loading}
        />
      )}
    </div>
  );
}