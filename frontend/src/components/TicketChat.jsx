import { useEffect, useState } from 'react';
import apiClient from '../api/client';

export default function TicketChat({ ticketId, onClose }) {
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);

    const fetchMessages = async () => {
        try {
            const res = await apiClient.get(`/Support/tickets/${ticketId}/messages`);
            setMessages(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages();
    }, [ticketId]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!text.trim()) return;
        setIsSending(true);
        try {
            await apiClient.post(`/Support/tickets/${ticketId}/messages`, { text });
            setText('');
            await fetchMessages();
        } catch (err) {
            alert('Ошибка при отправке сообщения');
        } finally {
            setIsSending(false);
        }
    };

    if (loading) return <div style={{ padding: '10px' }}>Загрузка сообщений...</div>;

    return (
        <div style={{ marginTop: '15px', borderTop: '1px solid #eee', paddingTop: '10px' }}>
            <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '10px' }}>
                {messages.length === 0 ? (
                    <p style={{ color: '#888', fontSize: '0.9em' }}>Сообщений пока нет. Начните диалог.</p>
                ) : (
                    messages.map((msg) => (
                        <div
                            key={msg.id}
                            style={{
                                marginBottom: '8px',
                                padding: '8px 12px',
                                borderRadius: '12px',
                                background: msg.isSupportMessage ? '#e8f5e9' : '#f5f5f5',
                                marginLeft: msg.isSupportMessage ? 'auto' : '0',
                                maxWidth: '80%',
                                textAlign: msg.isSupportMessage ? 'right' : 'left',
                            }}
                        >
                            <div style={{ fontSize: '0.75em', color: '#888', marginBottom: '2px' }}>
                                {msg.userName} · {new Date(msg.createdAt).toLocaleString()}
                            </div>
                            <div>{msg.text}</div>
                        </div>
                    ))
                )}
            </div>
            <form onSubmit={handleSend} style={{ display: 'flex', gap: '8px' }}>
                <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Введите сообщение..."
                    style={{ flex: 1, padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
                />
                <button type="submit" disabled={isSending} style={{ padding: '8px 16px', background: '#5d9468', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    {isSending ? '...' : 'Отправить'}
                </button>
            </form>
            {onClose && (
                <button onClick={onClose} style={{ marginTop: '8px', background: 'none', border: 'none', color: '#888', cursor: 'pointer' }}>
                    Скрыть чат
                </button>
            )}
        </div>
    );
}