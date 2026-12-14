import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import { useAuth } from '../api/context/AuthContext';
import { useToast } from '../App';
import TicketChat from '../components/TicketChat';

export default function SupportDashboard() {
    const { user } = useAuth(); // Получаем пользователя
    const showToast = useToast();

    const [tickets, setTickets] = useState([]);
    const [count, setCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('All');
    const [openChatTicketId, setOpenChatTicketId] = useState(null);

    // Состояния для формы
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isSupport = user?.role === 'Admin' || user?.role === 'Support';

    // Загрузка данных
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [ticketsRes, countRes] = await Promise.all([
                    apiClient.get('/Support/tickets'),
                    apiClient.get('/Support/tickets/count').catch(() => ({ data: { count: 0 } })) // Счетчик может быть недоступен обычному юзеру
                ]);
                setTickets(ticketsRes.data);
                setCount(countRes.data?.count || 0);
            } catch (err) {
                console.error(err);
                setError('Ошибка загрузки данных.');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // Отправка нового тикета
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await apiClient.post('/Support/tickets', { subject, message });
            setSubject('');
            setMessage('');

            // Обновляем список после отправки
            const res = await apiClient.get('/Support/tickets');
            setTickets(res.data);

            showToast('Обращение создано!');
        } catch (err) {
            showToast('Ошибка при создании обращения.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleStatusChange = async (ticketId, newStatus) => {
        try {
            await apiClient.patch(`/Support/tickets/${ticketId}/status`, { status: newStatus });
            // Обновляем список после смены статуса
            const res = await apiClient.get('/Support/tickets');
            setTickets(res.data);
            showToast('Статус обновлен!', 'success');
        } catch (err) {
            showToast('Ошибка при смене статуса.');
        }
    };

    // Фильтруем тикеты в зависимости от выбранного статуса
    const filteredTickets = tickets.filter(ticket => {
        if (filter === 'All') return true;
        return ticket.status === filter;
    });

    if (loading) return <div style={{ padding: '20px' }}>Загрузка...</div>;
    if (error) return <div style={{ padding: '20px', color: 'red' }}>{error}</div>;

    return (
        <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
            <h1>{isSupport ? 'Панель поддержки' : 'Мои обращения'}</h1>

            {/* Счётчик (показываем только админам) */}
            {isSupport && (
                <div style={{ marginBottom: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px' }}>
                    <strong>Новых обращений: </strong>
                    <span style={{ color: count > 0 ? 'red' : 'green', fontSize: '1.2em', fontWeight: 'bold' }}>
            {count}
          </span>
                </div>
            )}

            {/* Форма создания тикета (доступна всем) */}
            <form onSubmit={handleSubmit} className="auth-form" style={{ marginBottom: '30px', padding: '20px', background: '#fff', borderRadius: '8px', border: '1px solid #e0e0e0' }}>
                <h3 style={{ marginTop: 0, marginBottom: '15px' }}>Создать обращение</h3>

                <label>
                    Тема
                    <input
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        required
                        placeholder="Например, проблема с заказом"
                    />
                </label>

                <label>
                    Сообщение
                    <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        required
                        rows="3"
                        placeholder="Опишите проблему..."
                        style={{ 
                            resize: 'vertical',
                            width: '100%',
                            padding: '10px',
                            border: '1px solid #ccc',
                            borderRadius: '4px',
                            fontFamily: 'inherit',
                            fontSize: 'inherit',
                            boxSizing: 'border-box'
                        }}
                    />
                </label>

                <button className="auth-submit" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Отправка...' : 'Отправить'} <span>→</span>
                </button>
            </form>

            {/* Список тикетов */}
            <h2>{isSupport ? 'Все обращения' : 'История моих обращений'}</h2>

            {/* Панель фильтров */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
                {[
                    { key: 'All', label: 'Все' },
                    { key: 'New', label: 'Новые' },
                    { key: 'InProgress', label: 'В работе' },
                    { key: 'Closed', label: 'Закрытые' }
                ].map((btn) => (
                    <button
                        key={btn.key}
                        onClick={() => setFilter(btn.key)}
                        style={{
                            padding: '6px 12px',
                            borderRadius: '20px',
                            border: '1px solid #ccc',
                            background: filter === btn.key ? '#5d9468' : '#fff',
                            color: filter === btn.key ? '#fff' : '#333',
                            cursor: 'pointer',
                            fontWeight: filter === btn.key ? 'bold' : 'normal',
                            transition: 'all 0.2s'
                        }}
                    >
                        {btn.label}
                    </button>
                ))}
            </div>
            
            {filteredTickets.length === 0 ? (
                <p>Обращений пока нет.</p>
            ) : (
                <ul style={{ listStyle: 'none', padding: 0 }}>
                    {filteredTickets.map((ticket) => (
                        <li key={ticket.id} style={{ border: '1px solid #ddd', padding: '15px', marginBottom: '15px', borderRadius: '8px', background: '#fff' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                <h3 style={{ margin: 0 }}>{ticket.subject}</h3>
                                <span style={{
                                    padding: '3px 8px', borderRadius: '12px', fontSize: '0.8em', fontWeight: 'bold',
                                    background: ticket.status === 'New' ? '#ffebee' : (ticket.status === 'InProgress' ? '#fff3e0' : '#e8f5e9'),
                                    color: ticket.status === 'New' ? '#c62828' : (ticket.status === 'InProgress' ? '#ef6c00' : '#2e7d32')
                                }}>
                  {ticket.status}
                </span>
                            </div>
                            <p style={{ margin: '0 0 10px 0', color: '#555' }}>{ticket.message}</p>
                            <small style={{ color: '#888' }}>
                                {isSupport && ticket.user && `От: ${ticket.user.name} | `}
                                Дата: {new Date(ticket.createdAt).toLocaleString()}
                            </small>
                            <div style={{ marginTop: '10px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                {isSupport && ticket.status !== 'Closed' && (
                                    <>
                                        {ticket.status === 'New' && (
                                            <button
                                                onClick={() => handleStatusChange(ticket.id, 'InProgress')}
                                                style={{ padding: '5px 10px', cursor: 'pointer', background: '#fff3e0', border: '1px solid #ef6c00', color: '#ef6c00', borderRadius: '4px' }}
                                            >
                                                Взять в работу
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleStatusChange(ticket.id, 'Closed')}
                                            style={{ padding: '5px 10px', cursor: 'pointer', background: '#e8f5e9', border: '1px solid #2e7d32', color: '#2e7d32', borderRadius: '4px' }}
                                        >
                                            Закрыть
                                        </button>
                                    </>
                                )}
                                <button
                                    onClick={() => setOpenChatTicketId(openChatTicketId === ticket.id ? null : ticket.id)}
                                    style={{ padding: '5px 10px', cursor: 'pointer', background: '#e3f2fd', border: '1px solid #1976d2', color: '#1976d2', borderRadius: '4px' }}
                                >
                                    {openChatTicketId === ticket.id ? 'Скрыть чат' : 'Чат'}
                                </button>
                            </div>
                            {openChatTicketId === ticket.id && (
                                <TicketChat ticketId={ticket.id} onClose={() => setOpenChatTicketId(null)} />
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}