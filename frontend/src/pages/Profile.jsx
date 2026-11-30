import { useState } from 'react';
import { useAuth } from '../api/context/AuthContext';
import { Icon } from '../components/Icon';

export default function Profile() {
  const { user } = useAuth();
  const [isSaved, setIsSaved] = useState(false);

  // Пока бэкенд может не поддерживать обновление профиля, показываем форму и делаем заглушку сохранения.
  const handleSave = (e) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="content-page" style={{ maxWidth: '600px' }}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ВАШ АККАУНТ</p>
          <h1>Профиль</h1>
          <p className="page-subtitle">Личные данные и контакты для связи.</p>
        </div>
      </div>

      <div className="table-card" style={{ padding: '25px' }}>
        <form onSubmit={handleSave} className="auth-form" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
            <div className="mini-avatar" style={{ width: '60px', height: '60px', fontSize: '24px' }}>
              {user?.name?.[0] || 'U'}
            </div>
            <div>
              <h3 style={{ margin: '0 0 5px' }}>{user?.name}</h3>
              <span style={{ color: '#8a948b', fontSize: '12px' }}>
  Роль: {user?.role?.toLowerCase() === 'owner' ? 'Владелец' : 'Исполнитель'}
</span>
            </div>
          </div>

          <label style={{ display: 'grid', gap: '8px', fontSize: '13px', fontWeight: 600 }}>
            Имя
            <input type="text" defaultValue={user?.name} disabled style={{ padding: '12px', border: '1px solid #e2e7df', borderRadius: '10px', background: '#f9f9f9' }} />
          </label>
          
          <label style={{ display: 'grid', gap: '8px', fontSize: '13px', fontWeight: 600 }}>
            Email
            <input type="email" defaultValue={user?.email} disabled style={{ padding: '12px', border: '1px solid #e2e7df', borderRadius: '10px', background: '#f9f9f9' }} />
          </label>

          <label style={{ display: 'grid', gap: '8px', fontSize: '13px', fontWeight: 600 }}>
            Номер телефона
            <input type="tel" placeholder="+7 (999) 000-00-00" style={{ padding: '12px', border: '1px solid #e2e7df', borderRadius: '10px' }} />
            <small style={{ fontWeight: 'normal', color: '#8a948b', fontSize: '11px' }}>Будет виден исполнителю только после принятия заказа</small>
          </label>

          <label style={{ display: 'grid', gap: '8px', fontSize: '13px', fontWeight: 600 }}>
            Адрес выгула по умолчанию
            <input type="text" placeholder="Улица, дом, квартира" style={{ padding: '12px', border: '1px solid #e2e7df', borderRadius: '10px' }} />
          </label>

          <button type="submit" className="button button-primary" style={{ marginTop: '10px' }}>
            <Icon name="check" size={16} /> Сохранить изменения
          </button>

          {isSaved && (
            <div style={{ color: 'var(--green)', background: 'var(--green-soft)', padding: '10px', borderRadius: '8px', fontSize: '13px', textAlign: 'center' }}>
              ✅ Изменения сохранены (в разработке)
            </div>
          )}
        </form>
      </div>
    </div>
  );
}