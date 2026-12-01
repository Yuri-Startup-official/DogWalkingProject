import { useState } from 'react';
import { Icon } from './Icon';
import { UserProfileModal } from './UserProfileModal';

export function OrderDetailsModal({ order, isOwner, onClose, onCancel, onStart, onComplete }) {
  if (!order) return null;

const [viewUser, setViewUser] = useState(null);

  const getStatusText = (status) => {
    const map = {
      'Pending': 'Ожидает исполнителя',
      'Assigned': 'Исполнитель назначен',
      'InProgress': 'В процессе выполнения',
      'Completed': 'Завершён',
      'Cancelled': 'Отменён',
    };
    return map[status] || status;
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="order-modal" style={{ width: 'min(600px, 100%)' }}>
        
        <div className="modal-heading">
          <div>
            <p className="eyebrow">ДЕТАЛИ ЗАКАЗА</p>
            <h2>{order.serviceType === 'Boarding' ? 'Передержка' : 'Выгул'} · {order.dog?.name || 'Собака'}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Закрыть">
            <Icon name="close" />
          </button>
        </div>

        <div className="order-review">
          <div className="review-row">
            <span>Статус</span>
            <strong>{getStatusText(order.status)}</strong>
          </div>
          <div className="review-row">
            <span>Дата и время</span>
            <strong>{new Date(order.startAt).toLocaleString('ru-RU')}</strong>
          </div>
          {order.endAt && (
            <div className="review-row">
              <span>Окончание</span>
              <strong>{new Date(order.endAt).toLocaleString('ru-RU')}</strong>
            </div>
          )}
          <div className="review-row">
            <span>Город</span>
            <strong>{order.area}</strong>
          </div>
          {order.locationAddress && (
            <div className="review-row">
              <span>Точный адрес</span>
              <strong>{order.locationAddress}</strong>
            </div>
            
          )}
          
          {order.ownerId && (
            <div className="review-row">
              <span>Заказчик</span>
              <button className="text-button" onClick={() => setViewUser(order.ownerId)}>
                {order.ownerName || 'Посмотреть профиль'} <Icon name="user" size={14} />
              </button>
            </div>
          )}
          {order.walkerId && (
            <div className="review-row">
              <span>Исполнитель</span>
              <button className="text-button" onClick={() => setViewUser(order.walkerId)}>
                {order.walkerName || 'Посмотреть профиль'} <Icon name="user" size={14} />
              </button>
            </div>
          )}

          <div className="review-description">
            <span>Описание от владельца</span>
            <p>{order.description}</p>
          </div>

          {order.reportText && (
            <div className="review-description" style={{ background: '#eaf3ec', padding: '10px', borderRadius: '8px', marginTop: '10px' }}>
              <span style={{ color: 'var(--green)' }}>Отчёт исполнителя</span>
              <p style={{ margin: 0 }}>{order.reportText}</p>
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button type="button" className="button button-quiet" onClick={onClose}>Закрыть</button>
          
          {isOwner && ['Pending', 'Assigned'].includes(order.status) && (
            <button type="button" className="button" style={{ background: '#ffebee', color: '#c62828' }} onClick={() => onCancel(order.id)}>
              Отменить заказ
            </button>
          )}

          {!isOwner && ['Assigned', 'InProgress'].includes(order.status) && (
            <button type="button" className="button" style={{ background: '#ffebee', color: '#c62828' }} onClick={() => onCancel(order.id)}>
              Отказаться от заказа
            </button>
          )}

          {!isOwner && order.status === 'Assigned' && (
            <button type="button" className="button button-primary" onClick={() => onStart(order.id)}>
              Начать выполнение
            </button>
          )}
          {!isOwner && order.status === 'InProgress' && (
            <button type="button" className="button button-primary" onClick={() => onComplete(order.id)}>
              Завершить заказ
            </button>
          )}
        </div>
      </div>
            {viewUser && <UserProfileModal userId={viewUser} onClose={() => setViewUser(null)} />}
    </div>
  );
}