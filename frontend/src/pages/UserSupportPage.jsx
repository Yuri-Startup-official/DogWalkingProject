import { useState, useEffect } from 'react';
import apiClient from '../api/client';
import { useToast } from '../App';
import { Icon } from '../components/Icon';
import { SupportTicketModal } from '../components/SupportTicketModal';
import TicketChat from '../components/TicketChat';

export default function UserSupportPage() {
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const showToast = useToast();

  const fetchTickets = async (silent = false) => {
    try {
      if (!silent) setIsLoading(true);
      const { data } = await apiClient.get('/Support/tickets');
      setTickets(data);

      // Обновляем выбранный тикет, чтобы не тащить старый объект
      setSelectedTicket(prev => prev ? (data.find(t => t.id === prev.id) || prev) : null);
    } catch {
      showToast('Не удалось загрузить обращения', 'error');
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const statusText = (status) => {
    switch (status) {
      case 'New': return 'Новое';
      case 'InProgress': return 'В работе';
      case 'Closed': return 'Закрыто';
      default: return status;
    }
  };

  return (
    <div className="content-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ПОДДЕРЖКА</p>
          <h1>Обращения в службу поддержки</h1>
          <p className="page-subtitle">Задайте вопрос или опишите проблему — мы ответим в чате.</p>
        </div>
        <button className="button button-primary" onClick={() => setIsModalOpen(true)}>
          <Icon name="plus" size={17} /> Новое обращение
        </button>
      </div>

      {isLoading && tickets.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center' }}>Загрузка...</div>
      ) : tickets.length === 0 ? (
        <div className="placeholder-card">
          <div className="placeholder-icon"><Icon name="chat" size={24} /></div>
          <h2>Обращений пока нет</h2>
          <p>Если возник вопрос — создайте первое обращение.</p>
          <button className="button button-primary" onClick={() => setIsModalOpen(true)}>
            <Icon name="plus" size={17} /> Создать обращение
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(240px, 320px) 1fr', gap: '20px' }}>
          <div className="table-card" style={{ padding: '10px' }}>
            {tickets.map(t => (
              <div
                key={t.id}
                onClick={() => setSelectedTicket(t)}
                style={{
                  padding: '10px',
                  cursor: 'pointer',
                  borderBottom: '1px solid #eee',
                  background: selectedTicket?.id === t.id
                    ? '#f0f7f2'
                    : t.unreadCount > 0
                      ? '#e3f2e7'
                      : 'transparent',
                  borderLeft: t.unreadCount > 0 ? '3px solid var(--green)' : '3px solid transparent'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <strong style={{ display: 'block', fontSize: '13px' }}>{t.subject}</strong>
                  {t.unreadCount > 0 && (
                    <span className="nav-badge" style={{ background: 'var(--green)', color: '#fff' }}>
                      {t.unreadCount}
                    </span>
                  )}
                </div>
                <span style={{ fontSize: '11px', color: '#888' }}>
                  {new Date(t.createdAt).toLocaleString('ru-RU')} · {statusText(t.status)}
                </span>
              </div>
            ))}
          </div>

          <div className="table-card" style={{ padding: '20px' }}>
            {selectedTicket ? (
              <>
                <div style={{ marginBottom: '10px' }}>
                  <h3 style={{ margin: 0 }}>{selectedTicket.subject}</h3>
                  <span style={{ fontSize: '12px', color: '#888' }}>
                    Статус: {statusText(selectedTicket.status)}
                  </span>
                </div>
                <TicketChat
                  ticketId={selectedTicket.id}
                  onRead={() => fetchTickets(true)}
                />
              </>
            ) : (
              <div style={{ textAlign: 'center', color: '#888', padding: '30px' }}>
                Выберите обращение слева, чтобы открыть чат
              </div>
            )}
          </div>
        </div>
      )}

      {isModalOpen && (
        <SupportTicketModal
          onClose={() => setIsModalOpen(false)}
          onCreated={() => {
            setIsModalOpen(false);
            fetchTickets();
          }}
        />
      )}
    </div>
  );
}