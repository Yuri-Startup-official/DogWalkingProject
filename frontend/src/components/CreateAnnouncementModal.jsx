import { useState, useEffect } from 'react';
import apiClient from '../api/client';
import { useToast } from '../App';
import { Icon } from './Icon';
import { ANNOUNCEMENT_CATEGORIES } from '../constants/announcementCategories';

export function CreateAnnouncementModal({ onClose, onSuccess, initialData = null }) {
  const isEditing = !!initialData;

  const [title, setTitle] = useState(initialData?.title || '');
  const [content, setContent] = useState(initialData?.content || '');
  const [category, setCategory] = useState(initialData?.category || 'other');
  const [city, setCity] = useState(initialData?.city || '');
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const showToast = useToast();

  useEffect(() => {
    return () => previews.forEach(url => URL.revokeObjectURL(url));
  }, [previews]);

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    if (newFiles.length === 0) return;
    setFiles(prev => [...prev, ...newFiles]);
    setPreviews(prev => [...prev, ...newFiles.map(file => URL.createObjectURL(file))]);
    e.target.value = null;
  };

  const removeImage = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('content', content);
      formData.append('category', category);
      formData.append('city', city);
      files.forEach(file => formData.append('files', file));

      if (isEditing) {
        await apiClient.put(`/Announcements/${initialData.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showToast('Объявление обновлено!');
      } else {
        await apiClient.post('/Announcements', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showToast('Объявление отправлено на модерацию!');
      }
      onSuccess();
      onClose();
    } catch (err) {
      console.error('Ошибка API:', err.response?.data);
      let errorMsg = 'Ошибка при сохранении объявления';
      if (err.response?.data?.errors) errorMsg = Object.values(err.response.data.errors).flat().join(' ');
      else if (typeof err.response?.data === 'string') errorMsg = err.response.data;
      else if (err.response?.data?.title) errorMsg = err.response.data.title;
      showToast(errorMsg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="order-modal" style={{ width: 'min(500px, 100%)' }}>
        <div className="modal-heading">
          <h2>{isEditing ? 'Редактировать объявление' : 'Новое объявление'}</h2>
          <button className="icon-button" onClick={onClose}><Icon name="close" /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '15px' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '13px', fontWeight: 'bold' }}>
            Категория
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontWeight: 'normal' }}
            >
              {ANNOUNCEMENT_CATEGORIES.map(c => (
                <option key={c.code} value={c.code}>{c.label}</option>
              ))}
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '13px', fontWeight: 'bold' }}>
            Город
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              maxLength={100}
              placeholder="Например: Москва"
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontWeight: 'normal' }}
            />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '13px', fontWeight: 'bold' }}>
            Заголовок
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={150}
              placeholder="Например: Ищу передержку"
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontWeight: 'normal' }}
            />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '13px', fontWeight: 'bold' }}>
            Текст объявления
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              maxLength={2000}
              rows="3"
              placeholder="Подробности..."
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontWeight: 'normal', resize: 'vertical' }}
            />
          </label>

          {isEditing && initialData?.imageUrls?.length > 0 && (
            <div>
              <p style={{ fontSize: '12px', color: '#888', margin: '0 0 6px' }}>Текущие фото:</p>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {initialData.imageUrls.map((fileName, idx) => (
                  <img key={idx} src={`http://localhost:5199/api/Announcements/image/${fileName}`} alt="Текущее"
                    style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '6px' }} />
                ))}
              </div>
              <p style={{ fontSize: '11px', color: '#888', margin: '6px 0 0' }}>
                Если загрузите новые фото — они заменят текущие.
              </p>
            </div>
          )}

          {previews.length > 0 && (
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', background: '#f9f9f9', padding: '10px', borderRadius: '8px' }}>
              {previews.map((url, index) => (
                <div key={index} style={{ position: 'relative', width: '80px', height: '80px' }}>
                  <img src={url} alt="Превью" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '6px' }} />
                  <button type="button" onClick={() => removeImage(index)}
                    style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'red', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          <div>
            <label className="button button-quiet" style={{ cursor: 'pointer', display: 'inline-block' }}>
              <Icon name="plus" size={16} /> {isEditing ? 'Заменить фото' : 'Добавить фото'}
              <input type="file" accept="image/*" multiple onChange={handleFileChange} style={{ display: 'none' }} />
            </label>
          </div>

          <p style={{ fontSize: '11px', color: '#888', textAlign: 'center', marginTop: '10px' }}>
  Размещая объявление, вы соглашаетесь с <a href="/rules" target="_blank" rel="noreferrer">правилами</a>.
</p>

          <div className="modal-actions" style={{ marginTop: '10px' }}>
            <button type="button" className="button button-quiet" onClick={onClose}>Отмена</button>
            <button type="submit" className="button button-primary" disabled={isLoading}>
              {isLoading ? 'Сохранение...' : isEditing ? 'Сохранить изменения' : 'Опубликовать'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}