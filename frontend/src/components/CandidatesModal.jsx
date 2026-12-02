import { useState } from 'react';
import { Icon } from './Icon';
import { UserProfileModal } from './UserProfileModal';

export function CandidatesModal({ order, candidates, onClose, onAssign, loading }) {
  const [viewUser, setViewUser] = useState(null); // Стейт для просмотра профиля

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="order-modal candidates-modal" style={{ width: 'min(600px, 100%)' }}>
        
        <div className="modal-heading">
          <div>
            <p className="eyebrow">ОТКЛИКИ НА ЗАКАЗ</p>
            <h2>{order.serviceType === 'Boarding' ? 'Передержка' : 'Выгул'} · {order.dog?.name || 'Собака'}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Закрыть">
            <Icon name="close" />
          </button>
        </div>

        {candidates.length ? (
          <div className="candidate-list">
            {candidates.map((candidate) => (
              <article className="candidate-card" key={candidate.walkerId} style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '15px', border: '1px solid #eee', borderRadius: '12px', marginBottom: '10px' }}>
                
                {/* Кликабельная аватарка */}
                <div 
                  onClick={() => setViewUser(candidate.walkerId)}
                  style={{ cursor: 'pointer', flexShrink: 0 }}
                  title="Посмотреть профиль"
                >
                  <div className="dog-avatar avatar-green" style={{ width: '45px', height: '45px', overflow: 'hidden', fontSize: '18px' }}>
                    {candidate.walkerPhotoBase64 ? (
                      <img src={candidate.walkerPhotoBase64} alt={candidate.walkerName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      candidate.walkerName?.[0] || 'И'
                    )}
                  </div>
                </div>

                <div style={{ flex: 1 }}>
                  <strong style={{ display: 'block', fontSize: '15px', color: 'var(--ink)' }}>{candidate.walkerName || 'Исполнитель'}</strong>
                  <span style={{ fontSize: '12px', color: '#8a948b' }}>
                    Откликнулся {new Date(candidate.createdAt).toLocaleDateString('ru-RU')}
                  </span>
                </div>

                <button 
                  className="button button-primary" 
                  disabled={loading || candidate.status !== 'Pending'} 
                  onClick={() => onAssign(candidate)}
                >
                  {candidate.status === 'Accepted' ? 'Назначен' : candidate.status === 'Rejected' ? 'Не выбран' : 'Выбрать'}
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon"><Icon name="user" size={22} /></span>
            <h3>Откликов пока нет</h3>
            <p>Когда исполнитель откликнется, его карточка появится здесь.</p>
          </div>
        )}
      </section>

      {/* Вызов модалки профиля при клике на аватарку */}
      {viewUser && <UserProfileModal userId={viewUser} onClose={() => setViewUser(null)} />}
    </div>
  );
}