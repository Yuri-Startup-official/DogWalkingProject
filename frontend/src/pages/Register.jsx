import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../api/context/AuthContext';
import apiClient from '../api/client';

export default function Register() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'owner',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await apiClient.post('/Users/register', {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
      });
      login(data.user, data.token);
      navigate(data.user.role === 'owner' ? '/owner' : '/walker', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Не удалось зарегистрироваться.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '80px auto', padding: 24 }}>
      <h1>Регистрация</h1>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 12 }}>
          <input name="name" placeholder="Имя" value={form.name}
                 onChange={handleChange} required
                 style={{ width: '100%', padding: 8 }} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <input name="email" type="email" placeholder="Email" value={form.email}
                 onChange={handleChange} required
                 style={{ width: '100%', padding: 8 }} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <input name="password" type="password" placeholder="Пароль (от 8 символов)"
                 value={form.password} onChange={handleChange} required minLength={8}
                 style={{ width: '100%', padding: 8 }} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <select name="role" value={form.role} onChange={handleChange}
                  style={{ width: '100%', padding: 8 }}>
            <option value="owner">Владелец питомца</option>
            <option value="walker">Выгульщик / ситтер</option>
          </select>
        </div>
        {error && <p style={{ color: 'crimson' }}>{error}</p>}
        <button type="submit" disabled={loading} style={{ width: '100%', padding: 10 }}>
          {loading ? 'Регистрация…' : 'Создать аккаунт'}
        </button>
      </form>
      <p style={{ marginTop: 16 }}>
        Уже есть аккаунт? <Link to="/login">Войти</Link>
      </p>
    </div>
  );
}