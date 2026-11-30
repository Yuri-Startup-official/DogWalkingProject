import { useState, useEffect } from 'react';
import apiClient from '../api/client';
import { useAuth } from '../api/context/AuthContext';
import { Icon } from '../components/Icon';

export default function MyOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        // Запрос заказов текущего пользователя (владельца или выгульщика)
        // В бэкенде должен быть метод GET /Orders/mine или /Orders/owner/{id}
        const { data } = await apiClient.get('/Orders/mine'); 
        setOrders(data);
      } catch (err) {
        console.error(err);
        setError('Не удалось загрузить список заказов.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrders();
  }, []);

  // Подсчет статистики
  const openCount = orders.filter(o => o.status === 'Pending').length;
  const activeCount = orders.filter(o => ['Assigned', 'InProgress'].includes(o.status)).length;
  const completedCount = orders.filter(o => o.status === 'Completed').length;

  return (
    <div className="content-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ЛИЧНЫЙ КАБИНЕТ</p>
          <h1>Мои заказы</h1>
          <p className="page-subtitle">Все заявки и услуги в одном месте.</p>
        </div>
      </div>

      <div className="stat-row">
        <div className="stat-card">
          <span>Открытые</span>
          <strong>{openCount}</strong>
          <small>Ждут исполнителя</small>
        </div>
        <div className="stat-card">
          <span>В работе</span>
          <strong>{activeCount}</strong>
          <small>Назначенные и текущие</small>
        </div>
        <div className="stat-card">
          <span>Завершённые</span>
          <strong>{completedCount}</strong>
          <small>Услуги выполнены</small>
        </div>
      </div>

      <div className="table-card">
        <div className="table-title">
          <div>
            <h2>Заказы</h2>
            <p>Статус и следующее действие по каждой заявке.</p>
          </div>
        </div>

        {error && <div style={{ padding: '20px', color: 'red' }}>{error}</div>}
        
        {isLoading ? (
          <div style={{ padding: '20px', textAlign: 'center' }}>Загрузка заказов...</div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon"><Icon name="calendar" size={22} /></span>
            <h3>Пока нет заказов</h3>
            <p>Новые заявки и услуги появятся здесь.</p>
          </div>
        ) : (
          orders.map((order) => (
            <div className="table-order" key={order.id}>
              <div className="dog-avatar avatar-peach">С</div> {/* Заглушка аватара */}
              <div className="table-main">
                <strong>{order.serviceType === 'Boarding' ? 'Передержка' : 'Выгул'} · {order.dog?.name || 'Собака'}</strong>
                <span>{new Date(order.startAt).toLocaleString('ru-RU')} · {order.area}</span>
              </div>
              <span className={`table-status ${order.status === 'Pending' ? '' : 'has-replies'}`}>
                {order.status === 'Pending' ? 'Ищет исполнителя' : order.status}
              </span>
              <strong className="table-price">По договорённости</strong>
            </div>
          ))
        )}
      </div>
    </div>
  );
}