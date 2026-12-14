import { useState, useEffect } from 'react';
import apiClient from '../api/client';
import { useAuth } from '../api/context/AuthContext';
import { useToast } from '../App';
import { Icon } from '../components/Icon';
import { CreateAnnouncementModal } from '../components/CreateAnnouncementModal';

export default function AnnouncementsPage() {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const showToast = useToast();

  const fetchAnnouncements = async () => {
    try {
      setIsLoading(true);
      const { data } = await apiClient.get('/Announcements');
      setAnnouncements(data);
    } catch (err) {
      showToast('Не удалось загрузить ленту', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  // Функция модерации (появится только у админов)
  const handleModerate = async (id, action) => {
    try {
      await apiClient.put(`/Announcements/${id}/moderate`, { action });
      showToast(action === 'approve' ? 'Объявление одобрено' : 'Объявление отклонено');
      fetchAnnouncements();
    } catch (err) {
      showToast('Ошибка модерации', 'error');
    }
  };

  const isModerator = user?.role?.toLowerCase() === 'admin' || user?.role?.toLowerCase() === 'support';

  return (
    <div className="content-page" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">СООБЩЕСТВО</p>
          <h1>Доска объявлений</h1>
          <p className="page-subtitle">Новости, полезные советы и объявления от пользователей.</p>
        </div>
        <button className="button button-primary" onClick={() => setIsModalOpen(true)}>
          <Icon name="plus" size={17} /> Создать объявление
        </button>
      </div>

      {isLoading ? (
        <div style={{ padding: '40px', textAlign: 'center' }}>Загрузка ленты...</div>
      ) : announcements.length === 0 ? (
        <div className="placeholder-card">
          <div className="placeholder-icon"><Icon name="chat" size={24} /></div>
          <h2>Пока нет объявлений</h2>
          <p>Станьте первым, кто поделится новостью!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {announcements.map((post) => (
            <article key={post.id} className="pet-card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className="mini-avatar" style={{ width: '40px', height: '40px' }}>
                    {post.authorPhoto ? <img src={post.authorPhoto} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : '👤'}
                  </div>
                  <div>
                    <strong style={{ display: 'block', fontSize: '14px' }}>{post.authorName}</strong>
                    <span style={{ fontSize: '11px', color: '#888' }}>{new Date(post.createdAt).toLocaleString('ru-RU')}</span>
                  </div>
                </div>
                
                {/* Статус для модераторов и автора */}
                {(isModerator || (post.status !== 'Approved' && post.authorName === user?.name)) && (
                  <span style={{ 
                    padding: '4px 8px', borderRadius: '8px', fontSize: '11px', fontWeight: 'bold',
                    background: post.status === 'Rejected' ? '#ffebee' : '#fff3e0',
                    color: post.status === 'Rejected' ? '#c62828' : '#ef6c00'
                  }}>
                    {post.status === 'Pending' ? 'На модерации' : post.status === 'Rejected' ? 'Отклонено' : post.status}
                  </span>
                )}
              </div>

              <h2 style={{ margin: '0 0 10px', fontSize: '20px' }}>{post.title}</h2>
              
              {/* Вывод картинок*/}
              {post.imageUrls && post.imageUrls.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '15px' }}>
                  {post.imageUrls.map((fileName, idx) => (
                    <img 
                      key={idx} 
                      src={`http://localhost:5199/api/Announcements/image/${fileName}`} 
                      alt="Медиа" 
                      style={{ 
                        width: '100%', 
                        height: 'auto',
                        maxHeight: '600px', 
                        objectFit: 'contain',
                        borderRadius: '12px',
                        background: '#f5f5f5'
                      }} 
                    />
                  ))}
                </div>
              )}
              
              <p style={{ fontSize: '14px', lineHeight: '1.6', color: '#444', whiteSpace: 'pre-wrap' }}>{post.content}</p>

              {/* Кнопки модерации (только для Pending и модераторов) */}
              {isModerator && post.status === 'Pending' && (
                <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #eee', display: 'flex', gap: '10px' }}>
                  <button className="button button-primary" onClick={() => handleModerate(post.id, 'approve')}>Одобрить</button>
                  <button className="button" style={{ background: '#ffebee', color: '#c62828' }} onClick={() => handleModerate(post.id, 'reject')}>Отклонить</button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {isModalOpen && (
        <CreateAnnouncementModal 
          onClose={() => setIsModalOpen(false)} 
          onSuccess={fetchAnnouncements} 
        />
      )}
    </div>
  );
}