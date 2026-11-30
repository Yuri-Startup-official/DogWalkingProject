import { Icon } from './Icon';

export function CandidatesModal({ order, candidates, onClose, onAssign, loading }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="order-modal candidates-modal">
        <div className="modal-heading">
          <div>
            <p className="eyebrow">ОТКЛИКИ НА ЗАКАЗ</p>
            <h2>{order.service} · {order.dog}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Закрыть"><Icon name="close" /></button>
        </div>
        {candidates.length ? (
          <div className="candidate-list">
            {candidates.map((candidate) => (
              <article className="candidate-card" key={candidate.walkerId || candidate.id}>
                <div className="dog-avatar avatar-green">{candidate.walkerName?.[0] || 'И'}</div>
                <div className="candidate-info">
                  <strong>{candidate.walkerName || 'Исполнитель'}</strong>
                  <span>Откликнулся {new Date(candidate.createdAt).toLocaleDateString('ru-RU')}</span>
                </div>
                <button className="button button-primary" disabled={loading || candidate.status !== 'Pending'} onClick={() => onAssign(candidate)}>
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
    </div>
  );
}