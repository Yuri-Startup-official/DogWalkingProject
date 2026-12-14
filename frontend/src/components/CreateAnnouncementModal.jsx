import { useState, useEffect } from 'react';
import apiClient from '../api/client';
import { useToast } from '../App';
import { Icon } from './Icon';

export function CreateAnnouncementModal({ onClose, onSuccess }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const showToast = useToast();

  // Очистка URL превью при размонтировании, чтобы не было утечек памяти
  useEffect(() => {
    return () => previews.forEach(url => URL.revokeObjectURL(url));
  }, [previews]);

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    if (newFiles.length === 0) return;

    setFiles(prev => [...prev, ...newFiles]);
    
    const newPreviews = newFiles.map(file => URL.createObjectURL(file));
    setPreviews(prev => [...prev, ...newPreviews]);
    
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
      
      files.forEach((file) => {
        formData.append('files', file); // Ключ должен совпадать с параметром в C# [FromForm] List<IFormFile>? files
      });

      await apiClient.post('/Announcements', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      showToast('Объявление успешно опубликовано!');
      onSuccess();
      onClose();
    } catch (err) {
      console.error("Ошибка API:", err.response?.data);
      
      let errorMsg = 'Ошибка при создании объявления';
      
      if (err.response?.data?.errors) {
        errorMsg = Object.values(err.response.data.errors).flat().join(' ');
      } 
      else if (typeof err.response?.data === 'string') {
        errorMsg = err.response.data;
      }
      else if (err.response?.data?.title) {
        errorMsg = err.response.data.title;
      }

      showToast(errorMsg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="order-modal" style={{ width: 'min(500px, 100%)' }}>
        <div className="modal-heading">
          <h2>Новое объявление</h2>
          <button className="icon-button" onClick={onClose}><Icon name="close" /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '15px' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '13px', fontWeight: 'bold' }}>
            Заголовок
            <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={150} placeholder="Например: котята в добрые руки" style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontWeight: 'normal' }} />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '13px', fontWeight: 'bold' }}>
            Текст объявления
            <textarea value={content} onChange={(e) => setContent(e.target.value)} required maxLength={2000} rows="3" placeholder="Подробности..." style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontWeight: 'normal', resize: 'vertical' }} />
          </label>

          {/* Превью картинок */}
          {previews.length > 0 && (
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', background: '#f9f9f9', padding: '10px', borderRadius: '8px' }}>
              {previews.map((url, index) => (
                <div key={index} style={{ position: 'relative', width: '80px', height: '80px' }}>
                  <img src={url} alt="Превью" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '6px' }} />
                  <button 
                    type="button" 
                    onClick={() => removeImage(index)}
                    style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'red', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          <div>
            <label className="button button-quiet" style={{ cursor: 'pointer', display: 'inline-block' }}>
              <Icon name="plus" size={16} /> Добавить фото
              <input type="file" accept="image/*" multiple onChange={handleFileChange} style={{ display: 'none' }} />
            </label>
          </div>

          <div className="modal-actions" style={{ marginTop: '10px' }}>
            <button type="button" className="button button-quiet" onClick={onClose}>Отмена</button>
            <button type="submit" className="button button-primary" disabled={isLoading}>
              {isLoading ? 'Публикация...' : 'Опубликовать'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}