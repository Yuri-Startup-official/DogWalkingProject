import { useState, useEffect, useRef } from 'react';
import * as signalR from '@microsoft/signalr';
import apiClient from '../api/client';
import { useAuth } from '../api/context/AuthContext';

export function ChatBox({ orderId }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef(null);
  const connectionRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!user) return;

    let isMounted = true;

    setMessages([]);
    setIsConnected(false);

    const init = async () => {
      // 1. Загружаем историю сообщений из БД
      try {
        const { data } = await apiClient.get(`/Orders/${orderId}/messages`);
        if (isMounted) {
          setMessages(
            data.map((m) => ({
              userId: m.senderId,
              text: m.text,
              date: m.createdAt,
            }))
          );
        }
      } catch (err) {
        if (isMounted) console.error('Не удалось загрузить историю чата:', err);
      }

      if (!isMounted) return;

      // 2. Подключаемся к SignalR
      const newConnection = new signalR.HubConnectionBuilder()
        .withUrl('http://localhost:5199/chatHub', {
          withCredentials: true,
        })
        .withAutomaticReconnect()
        .build();

      connectionRef.current = newConnection;

      newConnection.on('ReceiveMessage', (userId, text, date) => {
        if (isMounted) {
          setMessages((prev) => [...prev, { userId, text, date }]);
        }
      });

      newConnection.onclose(() => {
        if (isMounted) setIsConnected(false);
      });

      try {
        await newConnection.start();
        if (isMounted) {
          setIsConnected(true);
          await newConnection.invoke('JoinOrderGroup', String(orderId));
        }
      } catch (err) {
        if (isMounted) console.error('Ошибка подключения SignalR:', err);
      }
    };

    init();

    return () => {
      isMounted = false;
      const conn = connectionRef.current;
      if (conn && conn.state !== signalR.HubConnectionState.Disconnected) {
        conn.stop().catch(() => {});
      }
    };
  }, [orderId, user]);

  if (!user) return null;

  const sendMessage = async (e) => {
    e.preventDefault();
    if (input.trim() && connectionRef.current && isConnected) {
      try {
        // Новая сигнатура хаба: (orderId, text)
        await connectionRef.current.invoke('SendMessage', String(orderId), input);
        setInput('');
      } catch (err) {
        console.error('Ошибка отправки', err);
      }
    }
  };

  return (
    <div style={{ border: '1px solid #eee', borderRadius: '12px', padding: '15px', marginTop: '20px' }}>
      <h4 style={{ margin: '0 0 10px', color: 'var(--green)', display: 'flex', justifyContent: 'space-between' }}>
        Чат по заказу
        <span style={{ fontSize: '10px', color: isConnected ? 'green' : 'orange' }}>
          {isConnected ? '● Онлайн' : '○ Подключение...'}
        </span>
      </h4>

      <div
        style={{
          height: '150px',
          overflowY: 'auto',
          background: '#f9f9f9',
          borderRadius: '8px',
          padding: '10px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        {messages.length === 0 && (
          <span style={{ color: '#999', fontSize: '12px', textAlign: 'center' }}>
            История сообщений (пока пусто)
          </span>
        )}
        {messages.map((msg, i) => {
          const isMe = String(msg.userId) === String(user.id);
          return (
            <div
              key={i}
              style={{
                alignSelf: isMe ? 'flex-end' : 'flex-start',
                background: isMe ? 'var(--green)' : '#fff',
                color: isMe ? '#fff' : '#333',
                padding: '8px 12px',
                borderRadius: '12px',
                maxWidth: '80%',
                fontSize: '13px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              }}
            >
              {msg.text}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={sendMessage} style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isConnected ? 'Написать сообщение...' : 'Ожидание подключения...'}
          disabled={!isConnected}
          style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #ddd' }}
        />
        <button
          type="submit"
          className="button button-primary"
          disabled={!isConnected || !input.trim()}
          style={{ padding: '0 15px' }}
        >
          Отправить
        </button>
      </form>
    </div>
  );
}