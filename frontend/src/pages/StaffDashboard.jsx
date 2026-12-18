import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../api/context/AuthContext';
import { useToast } from '../App';
import { Icon } from '../components/Icon';

export default function StaffDashboard() {
  const { user } = useAuth();
  const showToast = useToast();
  const [tab, setTab] = useState('tickets');
  const isStaff = user?.role?.toLowerCase() === 'support' || user?.role?.toLowerCase() === 'admin';

  // Тикеты
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [filter, setFilter] = useState('All'); // 'All', 'New', 'InProgress', 'Closed'

  // Объявления
  const [announcements, setAnnouncements] = useState([]);

  // Пользователи
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5; // сколько тикетов показывать на одной странице

  const fetchTickets = async () => {
    try {
      const { data } = await apiClient.get('/Support/tickets');
      setTickets(data);
    } catch { showToast('Ошибка загрузки тикетов', 'error'); }
  };

  const fetchAnnouncements = async () => {
    try {
      const { data } = await apiClient.get('/Announcements');
      setAnnouncements(data);
    } catch { showToast('Ошибка загрузки объявлений', 'error'); }
  };

  const fetchUsers = async () => {
    try {
      const { data } = await apiClient.get(`/Users/staff/list?search=${encodeURIComponent(search)}`);
      setUsers(data);
    } catch { showToast('Ошибка загрузки пользователей', 'error'); }
  };

  useEffect(() => {
    if (tab === 'tickets') fetchTickets();
    if (tab === 'announcements') fetchAnnouncements();
    if (tab === 'users') fetchUsers();
  }, [tab]);

  const openTicket = async (ticket) => {
    setSelectedTicket(ticket);
    try {
      const { data } = await apiClient.get(`/Support/tickets/${ticket.id}/messages`);
      setMessages(data);
    } catch { showToast('Ошибка загрузки сообщений', 'error'); }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedTicket) return;
    try {
      await apiClient.post(`/Support/tickets/${selectedTicket.id}/messages`, { text: newMessage });
      setNewMessage('');
      const { data } = await apiClient.get(`/Support/tickets/${selectedTicket.id}/messages`);
      setMessages(data);
    } catch { showToast('Ошибка отправки', 'error'); }
  };

  const updateTicketStatus = async (status) => {
    if (!selectedTicket) return;
    try {
      await apiClient.put(`/Support/tickets/${selectedTicket.id}/status`, { status });
      showToast('Статус обновлен');
      fetchTickets();
    } catch { showToast('Ошибка смены статуса', 'error'); }
  };

  const moderate = async (id, action) => {
    try {
      await apiClient.put(`/Announcements/${id}/moderate`, { action });
      showToast('Готово');
      fetchAnnouncements();
    } catch { showToast('Ошибка модерации', 'error'); }
  };

  const warnUser = async (id) => {
    const message = prompt('Текст предупреждения:');
    if (!message) return;
    try {
      await apiClient.post(`/Users/${id}/warn`, { message });
      showToast('Предупреждение отправлено');
      fetchUsers();
    } catch { showToast('Ошибка', 'error'); }
  };

  const blockUser = async (id) => {
    const reason = prompt('Причина блокировки:');
    if (!reason) return;
    try {
      await apiClient.post(`/Users/${id}/block`, { reason });
      showToast('Пользователь заблокирован');
      fetchUsers();
    } catch { showToast('Ошибка', 'error'); }
  };

  const unblockUser = async (id) => {
    try {
      await apiClient.post(`/Users/${id}/unblock`);
      showToast('Разблокирован');
      fetchUsers();
    } catch { showToast('Ошибка', 'error'); }
  };

  const filteredTickets = tickets.filter(t => {
    if (filter === 'All') return true;
    return t.status === filter;
  });

  // Пагинация
  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / pageSize));
  const paginatedTickets = filteredTickets.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize
  );
  
  if (!isStaff) return <Navigate to="/" replace />;

  return (
    <div className="content-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ПАНЕЛЬ СОТРУДНИКА</p>
          <h1>Центр управления</h1>
        </div>
      </div>

      {/* Вкладки */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        {['tickets', 'announcements', 'users'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`button ${tab === t ? 'button-primary' : 'button-quiet'}`}>
            {t === 'tickets' ? 'Тикеты' : t === 'announcements' ? 'Объявления' : 'Пользователи'}
          </button>
        ))}
      </div>

      {/* ТИКЕТЫ */}
      {tab === 'tickets' && (
        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '20px' }}>
          <div>
          <div style={{ display: 'flex', gap: '6px', marginBottom: '10px', flexWrap: 'wrap' }}>
            {[
              { key: 'All', label: 'Все' },
              { key: 'New', label: 'Новые' },
              { key: 'InProgress', label: 'В работе' },
              { key: 'Closed', label: 'Закрытые' }
            ].map(btn => (
                <button
                    key={btn.key}
                    onClick={() => { setFilter(btn.key); setCurrentPage(1); }}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '12px',
                      border: '1px solid #ddd',
                      background: filter === btn.key ? '#5d9468' : '#fff',
                      color: filter === btn.key ? '#fff' : '#333',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                >
                  {btn.label}
                </button>
            ))}
          </div>
          <div className="table-card" style={{ padding: '10px' }}>
            {paginatedTickets.map(t => (
              <div key={t.id} onClick={() => openTicket(t)}
                style={{ padding: '10px', cursor: 'pointer', borderBottom: '1px solid #eee', background: selectedTicket?.id === t.id ? '#f0f7f2' : 'transparent' }}>
                <strong style={{ display: 'block', fontSize: '13px' }}>{t.subject}</strong>
                <span style={{ fontSize: '11px', color: '#888' }}>{t.userName} · {t.status}</span>
              </div>
            ))}
          </div>
            {totalPages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                  <button
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      style={{ padding: '4px 10px', borderRadius: '6px', border: '1px solid #ddd', background: currentPage === 1 ? '#f5f5f5' : '#fff', cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
                  >
                    ←
                  </button>
                  <span style={{ fontSize: '12px', color: '#666' }}>
      {currentPage} / {totalPages}
    </span>
                  <button
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      style={{ padding: '4px 10px', borderRadius: '6px', border: '1px solid #ddd', background: currentPage === totalPages ? '#f5f5f5' : '#fff', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer' }}
                  >
                    →
                  </button>
                </div>
            )}
          </div>
          <div className="table-card" style={{ padding: '20px' }}>
            {selectedTicket ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                  <h3>{selectedTicket.subject}</h3>
                  <div style={{ display: 'flex', gap: '5px' }}>
                    <button className="button button-quiet" onClick={() => updateTicketStatus('InProgress')}>В работу</button>
                    <button className="button button-quiet" onClick={() => updateTicketStatus('Closed')}>Закрыть</button>
                  </div>
                </div>
                <div style={{ maxHeight: '300px', overflowY: 'auto', background: '#f9f9f9', padding: '10px', borderRadius: '8px', marginBottom: '15px' }}>
                  {messages.map(m => (
                    <div key={m.id} style={{ marginBottom: '10px', textAlign: m.isSupportMessage ? 'right' : 'left' }}>
                      <div style={{ display: 'inline-block', padding: '8px 12px', borderRadius: '12px', background: m.isSupportMessage ? 'var(--green)' : '#fff', color: m.isSupportMessage ? '#fff' : '#333', fontSize: '13px' }}>
                        {m.text}
                      </div>
                      <div style={{ fontSize: '10px', color: '#888' }}>{m.userName}</div>
                    </div>
                  ))}
                </div>
                <form onSubmit={sendMessage} style={{ display: 'flex', gap: '10px' }}>
                  <input value={newMessage} onChange={e => setNewMessage(e.target.value)} placeholder="Ответ..." style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }} />
                  <button type="submit" className="button button-primary">Отправить</button>
                </form>
              </>
            ) : <div style={{ textAlign: 'center', color: '#888' }}>Выберите тикет</div>}
          </div>
        </div>
      )}

      {/* ОБЪЯВЛЕНИЯ */}
      {tab === 'announcements' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {announcements.map(a => (
            <div key={a.id} className="table-card" style={{ padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>{a.title}</strong>
                <div style={{ fontSize: '12px', color: '#888' }}>{a.authorName} · {a.status}</div>
              </div>
              {a.status === 'Pending' && (
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button className="button button-primary" onClick={() => moderate(a.id, 'approve')}>Одобрить</button>
                  <button className="button" style={{ background: '#ffebee', color: '#c62828' }} onClick={() => moderate(a.id, 'reject')}>Отклонить</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ПОЛЬЗОВАТЕЛИ */}
      {tab === 'users' && (
        <div>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск по имени или email" style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }} />
            <button className="button button-primary" onClick={fetchUsers}>Найти</button>
          </div>
          <div className="table-card">
            {users.map(u => (
              <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', borderBottom: '1px solid #eee' }}>
                <div>
                  <strong>{u.name}</strong> <span style={{ color: '#888', fontSize: '12px' }}>{u.email}</span>
                  <div style={{ fontSize: '11px', color: u.isBlocked ? '#c62828' : '#2e7d32' }}>
                    {u.role} · {u.isBlocked ? 'ЗАБЛОКИРОВАН' : 'Активен'} · Предупреждений: {u.warningCount}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '5px' }}>
                  <button className="button button-quiet" onClick={() => warnUser(u.id)}>⚠️</button>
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
    </div>
  );
}