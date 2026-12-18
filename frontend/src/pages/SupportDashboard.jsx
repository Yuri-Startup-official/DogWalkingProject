import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../api/context/AuthContext';
import { useToast } from '../App';
import { Icon } from '../components/Icon';
import { getCategory } from '../constants/announcementCategories';
import { UserProfileModal } from '../components/UserProfileModal';

export default function SupportDashboard() {
  const { user } = useAuth();
  const showToast = useToast();

  const [tab, setTab] = useState('tickets');

  // Тикеты
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [filter, setFilter] = useState('All');

  // Объявления
  const [announcements, setAnnouncements] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);

  // Пользователи
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');

  const [viewUser, setViewUser] = useState(null);

  const role = user?.role?.toLowerCase();
  const isStaff = role === 'support' || role === 'admin';

  const fetchTickets = async () => {
    try {
      const { data } = await apiClient.get('/Support/tickets');
      setTickets(data);
    } catch {
      showToast('Ошибка загрузки тикетов', 'error');
    }
  };

  const fetchPendingCount = async () => {
    try {
      const { data } = await apiClient.get('/Announcements/pending-count');
      setPendingCount(data.count || 0);
    } catch {}
  };

  const fetchAnnouncements = async () => {
    try {
      const { data } = await apiClient.get('/Announcements', { params: { pageSize: 50 } });
      setAnnouncements(data.items || []);
      if (typeof data.pendingCount === 'number') setPendingCount(data.pendingCount);
    } catch {
      showToast('Ошибка загрузки объявлений', 'error');
    }
  };

  const fetchUsers = async () => {
    try {
      const { data } = await apiClient.get(`/Users/staff/list?search=${encodeURIComponent(search)}`);
      setUsers(data);
    } catch {
      showToast('Ошибка загрузки пользователей', 'error');
    }
  };

  useEffect(() => {
    if (tab === 'tickets') fetchTickets();
    if (tab === 'announcements') fetchAnnouncements();
    if (tab === 'users') fetchUsers();
  }, [tab]);

  useEffect(() => {
    if (!isStaff) return;
    fetchPendingCount();
    const id = setInterval(fetchPendingCount, 30000);
    return () => clearInterval(id);
  }, [isStaff]);

  const openTicket = async (ticket) => {
    setSelectedTicket(ticket);
    try {
      const { data } = await apiClient.get(`/Support/tickets/${ticket.id}/messages`);
      setMessages(data);
    } catch {
      showToast('Ошибка загрузки сообщений', 'error');
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedTicket) return;
    try {
      await apiClient.post(`/Support/tickets/${selectedTicket.id}/messages`, { text: newMessage });
      setNewMessage('');
      const { data } = await apiClient.get(`/Support/tickets/${selectedTicket.id}/messages`);
      setMessages(data);
    } catch {
      showToast('Ошибка отправки', 'error');
    }
  };

  const updateTicketStatus = async (status) => {
    if (!selectedTicket) return;
    try {
      await apiClient.patch(`/Support/tickets/${selectedTicket.id}/status`, { status });
      showToast('Статус обновлён');
      fetchTickets();
    } catch {
      showToast('Ошибка смены статуса', 'error');
    }
  };

  const moderate = async (id, action) => {
    try {
      await apiClient.put(`/Announcements/${id}/moderate`, { action });
      showToast(action === 'approve' ? 'Объявление одобрено' : 'Объявление отклонено');
      fetchAnnouncements();
      fetchPendingCount();
    } catch {
      showToast('Ошибка модерации', 'error');
    }
  };

  const warnUser = async (id) => {
    const message = prompt('Текст предупреждения:');
    if (!message) return;
    try {
      await apiClient.post(`/Users/${id}/warn`, { message });
      showToast('Предупреждение отправлено');
      fetchUsers();
    } catch {
      showToast('Ошибка', 'error');
    }
  };

  const blockUser = async (id) => {
    const reason = prompt('Причина блокировки:');
    if (!reason) return;
    try {
      await apiClient.post(`/Users/${id}/block`, { reason });
      showToast('Пользователь заблокирован');
      fetchUsers();
    } catch {
      showToast('Ошибка', 'error');
    }
  };

  const unblockUser = async (id) => {
    try {
      await apiClient.post(`/Users/${id}/unblock`);
      showToast('Пользователь разблокирован');
      fetchUsers();
    } catch {
      showToast('Ошибка', 'error');
    }
  };

  const filteredTickets = tickets.filter(t => filter === 'All' || t.status === filter);

  if (!isStaff) return <Navigate to="/" replace />;

  return (
    <div className="content-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ПАНЕЛЬ СОТРУДНИКА</p>
          <h1>Поддержка и модерация</h1>
          <p className="page-subtitle">Обращения пользователей, объявления и управление аккаунтами.</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button className={`button ${tab === 'tickets' ? 'button-primary' : 'button-quiet'}`} onClick={() => setTab('tickets')}>
          <Icon name="chat" size={16} /> Обращения
        </button>
        <button className={`button ${tab === 'announcements' ? 'button-primary' : 'button-quiet'}`} onClick={() => setTab('announcements')}>
          <Icon name="calendar" size={16} /> Объявления
          {pendingCount > 0 && <span className="nav-badge" style={{ marginLeft: '6px' }}>{pendingCount}</span>}
        </button>
        <button className={`button ${tab === 'users' ? 'button-primary' : 'button-quiet'}`} onClick={() => setTab('users')}>
          <Icon name="user" size={16} /> Пользователи
        </button>
      </div>

      {tab === 'tickets' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(240px, 320px) 1fr', gap: '20px' }}>
          <div>
            <div style={{ display: 'flex', gap: '6px', marginBottom: '10px', flexWrap: 'wrap' }}>
              {[
                { key: 'All', label: 'Все' },
                { key: 'New', label: 'Новые' },
                { key: 'InProgress', label: 'В работе' },
                { key: 'Closed', label: 'Закрытые' }
              ].map(btn => (
                <button key={btn.key} onClick={() => setFilter(btn.key)}
                  style={{
                    padding: '4px 10px', borderRadius: '12px', border: '1px solid #ddd',
                    background: filter === btn.key ? '#5d9468' : '#fff',
                    color: filter === btn.key ? '#fff' : '#333', cursor: 'pointer', fontSize: '12px'
                  }}>
                  {btn.label}
                </button>
              ))}
            </div>
            <div className="table-card" style={{ padding: '10px' }}>
              {filteredTickets.length === 0 ? (
                <div style={{ padding: '20px', color: '#888' }}>Обращений нет</div>
              ) : filteredTickets.map(t => (
                <div key={t.id} onClick={() => openTicket(t)}
                  style={{ padding: '10px', cursor: 'pointer', borderBottom: '1px solid #eee', background: selectedTicket?.id === t.id ? '#f0f7f2' : 'transparent' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                    <div
                      className="mini-avatar"
                      style={{ width: '22px', height: '22px', fontSize: '10px', cursor: 'pointer' }}
                      onClick={(e) => { e.stopPropagation(); setViewUser(t.userId); }}
                    >
                      {t.userPhoto
                        ? <img src={t.userPhoto} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                        : '👤'}
                    </div>
                    <strong style={{ fontSize: '13px' }}>{t.subject}</strong>
                  </div>
                  <span style={{ fontSize: '11px', color: '#888' }}>{t.userName} · {t.status}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="table-card" style={{ padding: '20px' }}>
            {selectedTicket ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                  <div>
                    <h3 style={{ margin: 0 }}>{selectedTicket.subject}</h3>
                    <span style={{ fontSize: '12px', color: '#888' }}>Статус: {selectedTicket.status}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '5px' }}>
                    <button className="button button-quiet" onClick={() => updateTicketStatus('InProgress')}>В работу</button>
                    <button className="button button-quiet" onClick={() => updateTicketStatus('Closed')}>Закрыть</button>
                  </div>
                </div>

                <div style={{ maxHeight: '320px', overflowY: 'auto', background: '#f9f9f9', padding: '12px', borderRadius: '10px', marginBottom: '15px' }}>
                  {messages.map(m => (
                    <div key={m.id} style={{ marginBottom: '10px', display: 'flex', flexDirection: 'column', alignItems: m.isSupportMessage ? 'flex-end' : 'flex-start' }}>
                      <div style={{
                        display: 'inline-block', padding: '8px 12px', borderRadius: '12px',
                        background: m.isSupportMessage ? 'var(--green)' : '#fff',
                        color: m.isSupportMessage ? '#fff' : '#333', fontSize: '13px'
                      }}>
                        {m.text}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                        <div
                          className="mini-avatar"
                          style={{ width: '18px', height: '18px', fontSize: '9px', cursor: 'pointer' }}
                          onClick={() => setViewUser(m.userId)}
                        >
                          {m.userPhoto
                            ? <img src={m.userPhoto} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                            : '👤'}
                        </div>
                        <span style={{ fontSize: '10px', color: '#888' }}>{m.userName}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={sendMessage} style={{ display: 'flex', gap: '10px' }}>
                  <input
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    placeholder="Написать ответ..."
                    style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
                  />
                  <button type="submit" className="button button-primary">Отправить</button>
                </form>
              </>
            ) : (
              <div style={{ textAlign: 'center', color: '#888', padding: '30px' }}>Выберите обращение слева</div>
            )}
          </div>
        </div>
      )}

      {tab === 'announcements' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {announcements.length === 0 ? (
            <div className="placeholder-card">Объявлений нет</div>
          ) : announcements.map(a => (
            <div key={a.id} className="table-card" style={{ padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '15px' }}>
              <div style={{ flex: 1 }}>
                <strong>{a.title}</strong>{' '}
                <span style={{ fontSize: '11px', color: '#888' }}>{getCategory(a.category).label}</span>
                {a.city && <span style={{ fontSize: '11px', color: '#888' }}> · {a.city}</span>}
                <div style={{ fontSize: '12px', color: '#888' }}>
                  {a.authorName} · {new Date(a.createdAt).toLocaleString('ru-RU')} ·{' '}
                  <span style={{ color: a.status === 'Approved' ? '#2e7d32' : a.status === 'Rejected' ? '#c62828' : '#ef6c00' }}>
                    {a.status === 'Pending' ? 'На модерации' : a.status === 'Approved' ? 'Одобрено' : 'Отклонено'}
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {a.status !== 'Approved' && (
                  <button className="button button-primary" onClick={() => moderate(a.id, 'approve')}>Одобрить</button>
                )}
                {a.status !== 'Rejected' && (
                  <button className="button" style={{ background: '#ffebee', color: '#c62828' }} onClick={() => moderate(a.id, 'reject')}>Отклонить</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Поиск по имени или email"
              style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
            />
            <button className="button button-primary" onClick={fetchUsers}>Найти</button>
          </div>

          <div className="table-card">
            {users.map(u => (
              <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 15px', borderBottom: '1px solid #eee' }}>
                <div>
                  <strong>{u.name}</strong>{' '}
                  <span style={{ color: '#888', fontSize: '12px' }}>{u.email}</span>
                  <div style={{ fontSize: '11px', color: u.isBlocked ? '#c62828' : '#2e7d32' }}>
                    {u.role} · {u.isBlocked ? 'ЗАБЛОКИРОВАН' : 'Активен'} · Предупреждений: {u.warningCount}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button className="button button-quiet" onClick={() => warnUser(u.id)} title="Предупредить">⚠️</button>
                  {u.isBlocked ? (
                    <button className="button button-quiet" onClick={() => unblockUser(u.id)}>Разблокировать</button>
                  ) : (
                    <button className="button" style={{ background: '#ffebee', color: '#c62828' }} onClick={() => blockUser(u.id)}>Заблокировать</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {viewUser && <UserProfileModal userId={viewUser} onClose={() => setViewUser(null)} />}
    </div>
  );
}