import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';
import { Icon } from './Icon';

export function NotificationBell() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const unreadNotifications = notifications.filter(n => !n.isRead);

  const handleClick = async (n) => {
    if (!n.isRead) await markRead(n.id);
    if (n.link) navigate(n.link);
    setOpen(false);
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        className="notification-button"
        onClick={() => setOpen(o => !o)}
        aria-label="Уведомления"
      >
        <Icon name="bell" size={19} />
        {unreadCount > 0 && (
          <i
            style={{
              position: 'absolute',
              right: '-2px',
              top: '-2px',
              width: 'auto',
              minWidth: '16px',
              height: '16px',
              padding: '0 4px',
              fontSize: '9px',
              display: 'grid',
              placeItems: 'center',
              color: '#fff',
              background: '#df8058',
              borderRadius: '10px',
              border: '1px solid #fff',
            }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </i>
        )}
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: '110%',
            width: '320px',
            maxHeight: '400px',
            overflowY: 'auto',
            background: '#fff',
            border: '1px solid var(--line)',
            borderRadius: '12px',
            boxShadow: '0 8px 26px rgba(30,57,38,.14)',
            zIndex: 100,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '10px 12px',
              borderBottom: '1px solid #eee',
            }}
          >
            <strong style={{ fontSize: '13px' }}>Уведомления</strong>
            {unreadCount > 0 && (
              <button className="text-button" onClick={markAllRead}>
                Прочитать все
              </button>
            )}
          </div>

          {unreadNotifications.length === 0 ? (
            <div style={{ padding: '16px', color: '#888', fontSize: '13px' }}>
              Нет новых уведомлений
            </div>
          ) : (
            unreadNotifications.map(n => (
              <div
                key={n.id}
                onClick={() => handleClick(n)}
                style={{
                  padding: '10px 12px',
                  borderBottom: '1px solid #f2f2f2',
                  cursor: 'pointer',
                  background: '#f0f7f2',
                }}
              >
                <strong style={{ fontSize: '12px' }}>{n.title}</strong>
                <div style={{ fontSize: '12px', color: '#444', marginTop: '2px' }}>{n.message}</div>
                <div style={{ fontSize: '10px', color: '#999', marginTop: '4px' }}>
                  {new Date(n.createdAt).toLocaleString('ru-RU')}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}