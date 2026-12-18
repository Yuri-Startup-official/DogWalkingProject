import { useState } from 'react';
import { Icon } from './Icon';
import { UserProfileModal } from './UserProfileModal';
import { PetProfileModal } from './PetProfileModal';
import { ChatBox } from './ChatBox';
import { SupportTicketModal } from './SupportTicketModal';

export function OrderDetailsModal({
  order,
  isOwner,
  onClose,
  onCancel,
  onStart,
  onComplete,
  onReview,
  onRespond,
  responded,
}) {
  const [viewUser, setViewUser] = useState(null);
  const [viewPet, setViewPet] = useState(null);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  if (!order) return null;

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
  <div
    className="modal-backdrop"
    role="presentation"
    style={{ zIndex: 2000 }}
    onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
  >
    <div className="order-modal" style={{ width: 'min(600px, 100%)' }}>
        <div className="modal-heading">
          <div>
            <p className="eyebrow">ДЕТАЛИ ЗАКАЗА</p>
            <h2>{order.serviceType === 'Boarding' ? 'Передержка' : 'Выгул'}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Закрыть">
            <Icon name="close" />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', padding: '15px', background: '#f9f9f9', borderRadius: '12px', marginBottom: '20px' }}>
          <div style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => setViewPet(order.dog)}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#eee', overflow: 'hidden', margin: '0 auto 5px', border: '2px solid #fff', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
              {order.dog?.photoBase64
                ? <img src={order.dog.photoBase64} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <div style={{ lineHeight: '60px', fontSize: '25px' }}>{order.dog?.species === 'Кошка' ? '🐈' : '🐕'}</div>}
            </div>
            <strong style={{ fontSize: '13px' }}>{order.dog?.name || 'Питомец'}</strong>
            <div style={{ fontSize: '11px', color: '#888' }}>Питомец</div>
          </div>

          <div style={{ fontSize: '20px', color: '#ccc' }}>⇄</div>

          <div style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => setViewUser(order.ownerId)}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#eee', overflow: 'hidden', margin: '0 auto 5px', border: '2px solid #fff', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
              {order.ownerPhotoBase64
                ? <img src={order.ownerPhotoBase64} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <div style={{ lineHeight: '60px', fontSize: '25px' }}>👤</div>}
            </div>
            <strong style={{ fontSize: '13px' }}>{order.ownerName || 'Владелец'}</strong>
            <div style={{ fontSize: '11px', color: '#888' }}>Заказчик</div>
          </div>

          {order.walkerId && (
            <>
              <div style={{ fontSize: '20px', color: '#ccc' }}>⇄</div>
              <div style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => setViewUser(order.walkerId)}>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#eee', overflow: 'hidden', margin: '0 auto 5px', border: '2px solid #fff', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                  {order.walkerPhotoBase64
                    ? <img src={order.walkerPhotoBase64} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <div style={{ lineHeight: '60px', fontSize: '25px' }}>👤</div>}
                </div>
                <strong style={{ fontSize: '13px' }}>{order.walkerName || 'Исполнитель'}</strong>
                <div style={{ fontSize: '11px', color: '#888' }}>Исполнитель</div>
              </div>
            </>
          )}
        </div>

        <div className="order-review">
          <div className="review-row">
            <span>Статус</span>
            <strong style={{ color: order.status === 'Pending' ? '#ef6c00' : '#2e7d32' }}>{getStatusText(order.status)}</strong>
          </div>
          <div className="review-row">
            <span>Дата и время</span>
            <strong>{new Date(order.startAt).toLocaleString('ru-RU')}</strong>
          </div>
          <div className="review-row">
            <span>Город</span>
            <strong>{order.city}</strong>
          </div>
          <div className="review-row">
            <span>Адрес</span>
            <strong>{order.street}, {order.houseNumber}</strong>
          </div>

          <div className="review-description">
            <span>Описание от владельца</span>
            <p>{order.description || 'Описание отсутствует'}</p>
          </div>

          {order.reportText && (
            <div className="review-description" style={{ background: '#eaf3ec', padding: '10px', borderRadius: '8px', marginTop: '10px' }}>
              <span style={{ color: 'var(--green)' }}>Отчёт исполнителя</span>
              <p style={{ margin: 0 }}>{order.reportText}</p>
            </div>
          )}
        </div>

        {order.walkerId && ['Assigned', 'InProgress', 'Completed'].includes(order.status) && (
          <ChatBox orderId={order.id} />
        )}

        <div className="modal-actions">
          <button
            type="button"
            className="button button-quiet"
            onClick={() => setIsSupportOpen(true)}
            style={{ marginRight: 'auto', borderColor: '#ddd' }}
          >
            <Icon name="chat" size={16} /> Связаться с поддержкой
          </button>

          <button type="button" className="button button-quiet" onClick={onClose}>Закрыть</button>

          {!isOwner && order.status === 'Pending' && onRespond && (
            <button
              type="button"
              className={`button ${responded ? 'button-soft' : 'button-primary'}`}
              onClick={() => onRespond(order)}
              disabled={responded}
            >
              {responded
                ? <><Icon name="check" size={16} /> Отклик отправлен</>
                : <>Откликнуться <Icon name="arrow" size={16} /></>}
            </button>
          )}

          {isOwner && onReview && order.status === 'Pending' && order.applicationCount > 0 && (
            <button type="button" className="button button-primary" onClick={() => onReview(order)}>
              Отклики ({order.applicationCount})
            </button>
          )}

          {isOwner && onCancel && ['Pending', 'Assigned'].includes(order.status) && (
            <button type="button" className="button" style={{ background: '#ffebee', color: '#c62828' }} onClick={() => onCancel(order.id)}>
              Отменить заказ
            </button>
          )}

          {!isOwner && onCancel && ['Assigned', 'InProgress'].includes(order.status) && (
            <button type="button" className="button" style={{ background: '#ffebee', color: '#c62828' }} onClick={() => onCancel(order.id)}>
              Отказаться от заказа
            </button>
          )}

          {!isOwner && onStart && order.status === 'Assigned' && (
            <button type="button" className="button button-primary" onClick={() => onStart(order.id)}>
              Начать выполнение
            </button>
          )}

          {!isOwner && onComplete && order.status === 'InProgress' && (
            <button type="button" className="button button-primary" onClick={() => onComplete(order.id)}>
              Завершить заказ
            </button>
          )}
        </div>
      </div>

      {viewUser && <UserProfileModal userId={viewUser} onClose={() => setViewUser(null)} />}
      {viewPet && <PetProfileModal petId={viewPet.id} onClose={() => setViewPet(null)} />}
      {isSupportOpen && <SupportTicketModal order={order} onClose={() => setIsSupportOpen(false)} />}
    </div>
  );
}