import { useState, useEffect } from 'react';
import { useAuth } from '../api/context/AuthContext';
import apiClient from '../api/client';
import { useToast } from '../App';
import { Icon } from '../components/Icon';

export default function Profile() {
  const { user, login } = useAuth();
  const showToast = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '', photoBase64: '', birthDate: '', gender: '', city: '', about: ''
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await apiClient.get('/Users/profile');
        setFormData({
          name: data.name || '',
          photoBase64: data.photoBase64 || '',
          birthDate: data.birthDate ? data.birthDate.split('T')[0] : '',
          gender: data.gender || '',
          city: data.city || '',
          about: data.about || ''
        });
        if (login) login({ ...user, ...data }, localStorage.getItem('accessToken'));
      } catch (err) {
        showToast('Не удалось загрузить профиль', 'error');
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData(prev => ({ ...prev, photoBase64: reader.result }));
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    
    const payload = {
      ...formData,
      birthDate: formData.birthDate ? formData.birthDate : null,
      gender: formData.gender ? formData.gender : null,
      city: formData.city ? formData.city : null,
      about: formData.about ? formData.about : null,
    };

    try {
      await apiClient.put('/Users/profile', payload);
      showToast('Профиль успешно обновлен!');
      if(login && user) login({ ...user, ...payload }, localStorage.getItem('accessToken'));
    } catch (err) {
      console.error(err.response?.data);
      showToast('Ошибка при сохранении. Проверьте формат даты.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div style={{ padding: '40px', textAlign: 'center' }}>Загрузка профиля...</div>;

  return (
    <div className="content-page" style={{ maxWidth: '600px' }}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ВАШ АККАУНТ</p>
          <h1>Профиль</h1>
        </div>
      </div>

      <div className="table-card" style={{ padding: '25px' }}>
                <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* ФОТО */}
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#eee', overflow: 'hidden' }}>
              {formData.photoBase64 ? <img src={formData.photoBase64} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ textAlign: 'center', lineHeight: '80px', fontSize: '30px' }}>👤</div>}
            </div>
            <div>
              <label className="button button-quiet" style={{ cursor: 'pointer', display: 'inline-block' }}>
                Загрузить фото
                <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
              </label>
              <p style={{ fontSize: '12px', color: '#888', marginTop: '5px' }}>
                Роль: {user?.role?.toLowerCase() === 'owner' ? 'Владелец' : 'Исполнитель'}
              </p>
            </div>
          </div>

          {/* СТИЛИЗОВАННЫЕ ПОЛЯ ВВОДА */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#666' }}>Имя</label>
            <input name="name" value={formData.name} onChange={handleChange} required style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px' }} />
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#666' }}>Дата рождения</label>
              <input type="date" name="birthDate" value={formData.birthDate} onChange={handleChange} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#666' }}>Пол</label>
              <select name="gender" value={formData.gender} onChange={handleChange} style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px' }}>
                <option value="">Не указан</option>
                <option value="Мужской">Мужской</option>
                <option value="Женский">Женский</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#666' }}>Город</label>
            <input name="city" value={formData.city} onChange={handleChange} placeholder="Москва" style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#666' }}>О себе</label>
            <textarea name="about" value={formData.about} onChange={handleChange} rows="3" placeholder="Расскажите немного о себе..." style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px', resize: 'vertical' }} />
          </div>

          <button type="submit" className="button button-primary" disabled={isSaving} style={{ marginTop: '10px' }}>
            {isSaving ? 'Сохранение...' : 'Сохранить изменения'}
          </button>
        </form>
      </div>
    </div>
  );
}