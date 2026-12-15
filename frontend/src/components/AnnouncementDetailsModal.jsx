import { Icon } from './Icon';

export function AnnouncementDetailsModal({ announcement, onClose, isModerator, onModerate, canManage, onEdit, onDelete }) {
  if (!announcement) return null;

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }} style={{ zIndex: 1000 }}>
      <div className="order-modal" style={{ width: 'min(700px, 100%)', maxHeight: '90vh', overflowY: 'auto' }}>
        <div className="modal-heading">
          <div>
            <p className="eyebrow">ОБЪЯВЛЕНИЕ</p>
            <h2>{announcement.title}</h2>
          </div>
          <button className="icon-button" onClick={onClose}><Icon name="close" /></button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
          <div className="mini-avatar" style={{ width: '40px', height: '40px' }}>
            {announcement.authorPhoto
              ? <img src={announcement.authorPhoto} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
              : '👤'}
          </div>
          <div>
            <strong style={{ display: 'block' }}>{announcement.authorName}</strong>
            <span style={{ fontSize: '12px', color: '#888' }}>{new Date(announcement.createdAt).toLocaleString('ru-RU')}</span>
          </div>
        </div>

        {announcement.imageUrls && announcement.imageUrls.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '15px' }}>
            {announcement.imageUrls.map((fileName, idx) => (
              <img
                key={idx}
                src={`http://localhost:5199/api/Announcements/image/${fileName}`}
                alt="Медиа"
                style={{ width: '100%', height: 'auto', maxHeight: '500px', objectFit: 'contain', borderRadius: '12px', background: '#f5f5f5' }}
              />
            ))}
          </div>
        )}

        <p style={{ fontSize: '15px', lineHeight: '1.6', color: '#333', whiteSpace: 'pre-wrap' }}>{announcement.content}</p>

        {(canManage || (isModerator && announcement.status === 'Pending')) && (
          <div className="modal-actions" style={{ marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '15px', flexWrap: 'wrap' }}>
            {isModerator && announcement.status === 'Pending' && (
              <>
                <button className="button button-primary" onClick={() => onModerate(announcement.id, 'approve')}>
                  ✅ Одобрить
                </button>
                <button className="button" style={{ background: '#ffebee', color: '#c62828' }} onClick={() => onModerate(announcement.id, 'reject')}>
                  ❌ Отклонить
                </button>
              </>
            )}

            {canManage && (
              <>
                <button className="button button-quiet" onClick={() => onEdit(announcement)}>
                  ✏️ Редактировать
                </button>
                <button className="button" style={{ background: '#ffebee', color: '#c62828' }} onClick={() => onDelete(announcement.id)}>
                  🗑 Удалить
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}