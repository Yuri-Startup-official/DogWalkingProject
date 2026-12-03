import { useState, useEffect } from 'react';
import { useAuth } from '../api/context/AuthContext';
import apiClient from '../api/client';
import { useToast } from '../App';
import { Icon } from '../components/Icon';
import { OrderDetailsModal } from '../components/OrderDetailsModal';
import { CandidatesModal } from '../components/CandidatesModal';
import { CreateReviewModal } from '../components/CreateReviewModal';

export default function MyOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  
  const [candidateOrder, setCandidateOrder] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [isLoadingCandidates, setIsLoadingCandidates] = useState(false);

  const isOwner = user?.role?.toLowerCase() === 'owner';
  const showToast = useToast();

  const [reviewOrderId, setReviewOrderId] = useState(null);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const { data } = await apiClient.get('/Orders/mine');
      setOrders(data);
    } catch (err) {
      showToast('Ошибка загрузки заказов', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Действия с заказом
  const handleAction = async (action, orderId) => {
    try {
      if (action === 'cancel') await apiClient.put(`/Orders/${orderId}/cancel`);
      if (action === 'start') await apiClient.put(`/Orders/${orderId}/start`);
      if (action === 'complete') await apiClient.put(`/Orders/${orderId}/complete`, { reportText: "Выполнено!" });
      
      setSelectedOrder(null);
      fetchOrders();
      showToast('Статус заказа обновлен!');
    } catch (err) {
      showToast(err.response?.data || 'Ошибка при выполнении действия', 'error');
    }
  };

  const handleReviewApplications = async (order) => {
    setSelectedOrder(null);
    setCandidateOrder(order);
    setCandidates([]);
    setIsLoadingCandidates(true);
    try {
      const { data } = await apiClient.get(`/Orders/${order.id}/applications`);
      setCandidates(data);
    } catch (err) {
      showToast('Не удалось загрузить отклики', 'error');
      setCandidateOrder(null);
    } finally {
      setIsLoadingCandidates(false);
    }
  };

  const handleAssignCandidate = async (candidate) => {
    try {
      await apiClient.put(`/Orders/${candidateOrder.id}/assign/${candidate.walkerId}`);
      setCandidateOrder(null);
      fetchOrders();
      showToast(`${candidate.walkerName} назначен исполнителем!`);
    } catch (err) {
      showToast('Ошибка при назначении', 'error');
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      'Pending': { text: 'Ожидает', bg: '#fff3e0', color: '#ef6c00' },
      'Assigned': { text: 'Принят', bg: '#e3f2fd', color: '#1565c0' },
      'InProgress': { text: 'В процессе', bg: '#e8f5e9', color: '#2e7d32' },
      'Completed': { text: 'Завершён', bg: '#f5f5f5', color: '#616161' },
      'Cancelled': { text: 'Отменён', bg: '#ffebee', color: '#c62828' },
    };
    return map[status] || { text: status, bg: '#eee', color: '#333' };
  };

  return (
    <div className="content-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ИСТОРИЯ</p>
          <h1>Мои заказы</h1>
          <p className="page-subtitle">Управление вашими заказами и их статусами.</p>
        </div>
      </div>

      <div className="table-card">
        {isLoading ? (
          <div style={{ padding: '20px', textAlign: 'center' }}>Загрузка...</div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon"><Icon name="calendar" size={22} /></span>
            <h3>Пока нет заказов</h3>
            <p>Здесь появятся ваши заказы.</p>
          </div>
        ) : (
          orders.map((order) => {
            const badge = getStatusBadge(order.status);
            return (
              <div className="table-order" key={order.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 20px', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flex: 1 }}>
                  <div className="dog-avatar avatar-peach">
                    {order.dog?.name?.[0] || 'С'}
                  </div>
                  <div>
                    <strong style={{ display: 'block', fontSize: '14px', marginBottom: '4px' }}>
                      {order.serviceType === 'Boarding' ? 'Передержка' : 'Выгул'} · {order.dog?.name || 'Собака'}
                    </strong>
                    <span style={{ color: '#8a948b', fontSize: '12px' }}>
                      {new Date(order.startAt).toLocaleString('ru-RU')} · {order.area}
                    </span>
                  </div>
                </div>
                
                  {order.status === 'Completed' && (
  <button className="button" style={{ background: '#fff3e0', color: '#ef6c00', border: 'none' }} onClick={() => setReviewOrderId(order.id)}>
    ★ Оставить отзыв
  </button>
)}
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  {/* Индикатор откликов в списке */}
                  {isOwner && order.status === 'Pending' && order.applicationCount > 0 && (
                    <span style={{ fontSize: '12px', color: 'var(--green)', fontWeight: 'bold' }}>
                      Откликов: {order.applicationCount}
                    </span>
                  )}
                  <span style={{ padding: '6px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', background: badge.bg, color: badge.color }}>
                    {badge.text}
                  </span>
                  <button className="button button-quiet" onClick={() => setSelectedOrder(order)}>
                    Подробнее
                  </button>

                </div>
              </div>
            );
          })
        )}
      </div>

      {selectedOrder && (
        <OrderDetailsModal 
          order={selectedOrder} 
          isOwner={isOwner} 
          onClose={() => setSelectedOrder(null)} 
          onCancel={(id) => handleAction('cancel', id)}
          onStart={(id) => handleAction('start', id)}
          onComplete={(id) => handleAction('complete', id)}
          onReview={handleReviewApplications} 
        />
      )}

      {candidateOrder && (
        <CandidatesModal
          order={candidateOrder}
          candidates={candidates}
          loading={isLoadingCandidates}
          onClose={() => setCandidateOrder(null)}
          onAssign={handleAssignCandidate}
        />
      )}

      {reviewOrderId && <CreateReviewModal orderId={reviewOrderId} onClose={() => setReviewOrderId(null)} onSuccess={fetchOrders} />}
    </div>
  );
}