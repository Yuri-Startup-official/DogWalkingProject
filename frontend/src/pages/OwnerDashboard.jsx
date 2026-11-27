import { useEffect, useState } from 'react';
import { useAuth } from '../api/context/AuthContext';
import apiClient from '../api/client';

export default function OwnerDashboard() {
  const { user, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient.get('/Users')
      .then(({ data }) => setUsers(data))
      .catch((err) => setError(err.response?.data?.message || 'Не удалось загрузить список.'));
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <h1>Кабинет владельца</h1>
      <p>Вы вошли как <b>{user?.name}</b> ({user?.email}), роль: {user?.role}</p>
      <button onClick={logout}>Выйти</button>
      <h2 style={{ marginTop: 24 }}>Пользователи (тест защищённого эндпоинта)</h2>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}
      <ul>
        {users.map((u) => (
          <li key={u.publicId}>{u.name} — {u.email} — {u.role}</li>
        ))}
      </ul>
    </div>
  );
}