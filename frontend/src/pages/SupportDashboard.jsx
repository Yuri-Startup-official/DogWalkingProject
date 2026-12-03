import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import { useAuth } from '../api/context/AuthContext';

export default function SupportDashboard() {
    const [tickets, setTickets] = useState([]);
    const [count, setCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useAuth(); // если нужно проверить роль

    useEffect(() => {
        const fetchData = async () => {
            try {
                // apiClient сам подставит токен, если он настроен в interceptor
                const [ticketsRes, countRes] = await Promise.all([
                    apiClient.get('/Support/tickets'),
                    apiClient.get('/Support/tickets/count')
                ]);

                setTickets(ticketsRes.data);
                setCount(countRes.data.count);
            } catch (err) {
                console.error(err);
                setError(err.response?.data?.message || 'Ошибка загрузки данных. Убедитесь, что у вас есть права (Admin/Support).');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) return <div style={{ padding: '20px' }}>Загрузка...</div>;
    if (error) return <div style={{ padding: '20px', color: 'red' }}>Ошибка: {error}</div>;

    return (
        <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
            <h1>Панель поддержки</h1>

            <div style={{ marginBottom: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <strong style={{ fontSize: '1.2em' }}>Новых обращений:</strong>
                <span style={{
                    color: count > 0 ? '#d32f2f' : '#388e3c',
                    fontSize: '1.5em',
                    fontWeight: 'bold'
                }}>
          {count}
        </span>
            </div>

            <h2>Все обращения</h2>
            {tickets.length === 0 ? (
                <p>Обращений пока нет.</p>
            ) : (
                <ul style={{ listStyle: 'none', padding: 0 }}>
                    {tickets.map((ticket) => (
                        <li key={ticket.id} style={{ border: '1px solid #ddd', padding: '15px', marginBottom: '15px', borderRadius: '8px', background: '#fff' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                <h3 style={{ margin: 0 }}>{ticket.subject}</h3>
                                <span style={{
                                    padding: '3px 8px',
                                    borderRadius: '12px',
                                    fontSize: '0.8em',
                                    background: ticket.status === 'New' ? '#ffebee' : '#e8f5e9',
                                    color: ticket.status === 'New' ? '#c62828' : '#2e7d32'
                                }}>
                  {ticket.status}
                </span>
                            </div>
                            <p style={{ margin: '0 0 10px 0', color: '#555' }}>{ticket.message}</p>
                            <small style={{ color: '#888' }}>
                                От: {ticket.user?.name || 'Пользователь'} |
                                Дата: {new Date(ticket.createdAt).toLocaleString()}
                            </small>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}