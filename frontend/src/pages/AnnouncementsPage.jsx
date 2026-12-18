import { useState, useEffect } from 'react';
import apiClient from '../api/client';
import { useAuth } from '../api/context/AuthContext';
import { useToast } from '../App';
import { Icon } from '../components/Icon';
import { CreateAnnouncementModal } from '../components/CreateAnnouncementModal';
import { AnnouncementDetailsModal } from '../components/AnnouncementDetailsModal';
import { UserProfileModal } from '../components/UserProfileModal';
import { ANNOUNCEMENT_CATEGORIES, getCategory } from '../constants/announcementCategories';

const PAGE_SIZE = 12;

export default function AnnouncementsPage() {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [categoryCounts, setCategoryCounts] = useState({});
  const [cities, setCities] = useState([]);
  const [cityFilter, setCityFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [selected, setSelected] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sort, setSort] = useState('newest');
  const [refreshKey, setRefreshKey] = useState(0);
  const [viewUser, setViewUser] = useState(null);
  const showToast = useToast();

  const isModerator = user?.role?.toLowerCase() === 'support' || user?.role?.toLowerCase() === 'admin';

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setIsLoading(true);
        const { data } = await apiClient.get('/Announcements', {
          params: {
            category: activeCategory === 'all' ? undefined : activeCategory,
            search: searchQuery || undefined,
            city: cityFilter || undefined,
            sort,
            page,
            pageSize: PAGE_SIZE
          }
        });
        if (!cancelled) {
          setAnnouncements(data.items || []);
          setTotal(data.total || 0);
          setCategoryCounts(data.categoryCounts || {});
          setCities(data.cities || []);
        }
      } catch (err) {
        if (!cancelled) showToast('Не удалось загрузить ленту', 'error');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [activeCategory, searchQuery, cityFilter, sort, page, refreshKey]);

  const handleSuccess = () => {
    setPage(1);
    setRefreshKey(k => k + 1);
  };

  const handleModerate = async (id, action) => {
    try {
      await apiClient.put(`/Announcements/${id}/moderate`, { action });
      showToast(action === 'approve' ? 'Объявление одобрено' : 'Объявление отклонено');
      setSelected(null);
      handleSuccess();
    } catch (err) {
      showToast('Ошибка модерации', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Удалить объявление? Это действие нельзя отменить.')) return;
    try {
      await apiClient.delete(`/Announcements/${id}`);
      showToast('Объявление удалено');
      setSelected(null);
      handleSuccess();
    } catch (err) {
      showToast('Ошибка удаления', 'error');
    }
  };

  const handleEdit = (post) => {
    setSelected(null);
    setEditingAnnouncement(post);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingAnnouncement(null);
    setIsModalOpen(true);
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="content-page" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">СООБЩЕСТВО</p>
          <h1>Доска объявлений</h1>
          <p className="page-subtitle">Новости, советы и объявления пользователей.</p>
        </div>
        <button className="button button-primary" onClick={openCreateModal}>
          <Icon name="plus" size={17} /> Создать
        </button>
      </div>

      {/* Категории-чипы со счётчиками */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '15px' }}>
        <button
          className={`button ${activeCategory === 'all' ? 'button-primary' : 'button-quiet'}`}
          onClick={() => { setActiveCategory('all'); setPage(1); }}
          style={{ fontSize: '13px' }}
        >
          Все {categoryCounts.all != null ? `(${categoryCounts.all})` : ''}
        </button>
        {ANNOUNCEMENT_CATEGORIES.map(cat => (
          <button
            key={cat.code}
            onClick={() => { setActiveCategory(cat.code); setPage(1); }}
            className={`button ${activeCategory === cat.code ? 'button-primary' : 'button-quiet'}`}
            style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Icon name={cat.icon} size={15} />
            {cat.label}
            {categoryCounts[cat.code] != null && ` (${categoryCounts[cat.code]})`}
          </button>
        ))}
      </div>

      {/* Поиск, сортировка, город */}
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Что Вас интересует?"
            style={{
              width: '100%',
              padding: '10px 12px 10px 36px',
              borderRadius: '8px',
              border: '1px solid #ddd'
            }}
          />
          <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#888' }}>
            <Icon name="search" size={16} />
          </span>
        </div>

        <select
          value={cityFilter}
          onChange={(e) => { setCityFilter(e.target.value); setPage(1); }}
          style={{ padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
        >
          <option value="">Все города</option>
          {cities.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        <select
          value={sort}
          onChange={(e) => { setSort(e.target.value); setPage(1); }}
          style={{ padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
        >
          <option value="newest">Сначала новые</option>
          <option value="oldest">Сначала старые</option>
        </select>

        {searchInput && (
          <button className="button button-quiet" onClick={() => { setSearchInput(''); setSearchQuery(''); setPage(1); }}>
            Очистить
          </button>
        )}
      </div>

      {isLoading ? (
        <div style={{ padding: '40px', textAlign: 'center' }}>Загрузка...</div>
      ) : announcements.length === 0 ? (
        <div className="placeholder-card">
          <div className="placeholder-icon"><Icon name="chat" size={24} /></div>
          <h2>Ничего не найдено</h2>
          <p>Попробуйте изменить фильтр или поисковый запрос.</p>
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
            {announcements.map((post) => {
              const cat = getCategory(post.category);
              return (
                <article
                  key={post.id}
                  onClick={() => setSelected(post)}
                  style={{ border: '1px solid #eee', borderRadius: '16px', overflow: 'hidden', background: '#fff', cursor: 'pointer', transition: 'transform 0.2s', display: 'flex', flexDirection: 'column' }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  {post.imageUrls && post.imageUrls.length > 0 && (
                    <div style={{ width: '100%', height: '180px', background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <img
                        src={`http://localhost:5199/api/Announcements/image/${post.imageUrls[0]}`}
                        alt={post.title}
                        style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center' }}
                      />
                    </div>
                  )}
                  <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', gap: '8px' }}>
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: '4px',
                        fontSize: '11px', padding: '3px 8px', borderRadius: '8px',
                        background: cat.color, color: cat.textColor, fontWeight: 'bold'
                      }}>
                        <Icon name={cat.icon} size={12} /> {cat.label}
                      </span>
                      {isModerator && post.status !== 'Approved' && (
                        <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '6px', background: post.status === 'Pending' ? '#fff3e0' : '#ffebee', color: post.status === 'Pending' ? '#ef6c00' : '#c62828' }}>
                          {post.status === 'Pending' ? 'На модерации' : 'Отклонено'}
                        </span>
                      )}
                    </div>
                    <h3 style={{ margin: '0 0 8px', fontSize: '18px', lineHeight: '1.3' }}>{post.title}</h3>
                    <p style={{ margin: 0, fontSize: '13px', color: '#555', lineHeight: '1.5', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', flex: 1 }}>
                      {post.content}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div
                          className="mini-avatar"
                          style={{ width: '28px', height: '28px', fontSize: '12px', cursor: 'pointer' }}
                          onClick={(e) => { e.stopPropagation(); setViewUser(post.authorId); }}
                        >
                          {post.authorPhoto
                            ? <img src={post.authorPhoto} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                            : '👤'}
                        </div>
                        <span style={{ fontSize: '12px', color: '#666' }}>{post.authorName}</span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        {post.city && <div style={{ fontSize: '11px', color: '#888' }}>{post.city}</div>}
                        <span style={{ fontSize: '11px', color: '#888' }}>{new Date(post.createdAt).toLocaleDateString('ru-RU')}</span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Пагинация */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '15px', marginTop: '25px' }}>
            <button
              className="button button-quiet"
              disabled={page <= 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
            >
              ← Назад
            </button>
            <span style={{ fontSize: '13px', color: '#666' }}>
              Страница {page} из {totalPages} (всего: {total})
            </span>
            <button
              className="button button-quiet"
              disabled={page >= totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            >
              Вперёд →
            </button>
          </div>
        </>
      )}

      {isModalOpen && (
        <CreateAnnouncementModal
          onClose={() => { setIsModalOpen(false); setEditingAnnouncement(null); }}
          onSuccess={handleSuccess}
          initialData={editingAnnouncement}
        />
      )}

      {selected && (
        <AnnouncementDetailsModal
          announcement={selected}
          onClose={() => setSelected(null)}
          isModerator={isModerator}
          onModerate={handleModerate}
          canManage={isModerator || selected.authorId === user?.id}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onViewUser={setViewUser}
        />
      )}

      {viewUser && (
        <UserProfileModal userId={viewUser} onClose={() => setViewUser(null)} />
      )}
    </div>
  );
}