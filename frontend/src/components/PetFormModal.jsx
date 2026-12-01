import { useState, useEffect } from 'react';
import { Icon } from './Icon';

export function PetFormModal({ onClose, onSave, onDelete, initialData = null }) {
  const isEditing = !!initialData;
  
  const [formData, setFormData] = useState({
    name: '', species: 'Собака', breed: '', birthDate: '',
    weightKg: '', sex: 'Мальчик', sterilized: false, vaccinated: false,
    medicalNotes: '', behaviorNotes: '', photoBase64: ''
  });

  // Заполняем форму, если редактируем
  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        species: initialData.species || 'Собака',
        breed: initialData.breed || '',
        birthDate: initialData.birthDate || '',
        weightKg: initialData.weightKg || '',
        sex: initialData.sex || 'Мальчик',
        sterilized: initialData.sterilized || false,
        vaccinated: initialData.vaccinated || false,
        medicalNotes: initialData.medicalNotes || '',
        behaviorNotes: initialData.behaviorNotes || '',
        photoBase64: initialData.photoBase64 || ''
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Конвертация фото в Base64
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photoBase64: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      weightKg: formData.weightKg ? parseFloat(formData.weightKg) : null,
      birthDate: formData.birthDate || null
    };
    onSave(submitData);
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form className="order-modal" onSubmit={handleSubmit} style={{ maxHeight: '90vh', overflowY: 'auto' }}>
        
        <div className="modal-heading">
          <div>
            <p className="eyebrow">{isEditing ? 'ПРОФИЛЬ ПИТОМЦА' : 'НОВЫЙ ПИТОМЕЦ'}</p>
            <h2>{isEditing ? formData.name : 'Добавить питомца'}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose}><Icon name="close" /></button>
        </div>

        {/* Блок загрузки фото */}
        <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', alignItems: 'center' }}>
          <div style={{ 
            width: '100px', height: '100px', borderRadius: '50%', background: '#f0f0f0', 
            display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden',
            border: '2px dashed #ccc'
          }}>
            {formData.photoBase64 ? (
              <img src={formData.photoBase64} alt="Питомец" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span style={{ fontSize: '40px' }}>📷</span>
            )}
          </div>
          <div>
            <label className="button button-quiet" style={{ cursor: 'pointer', display: 'inline-block' }}>
              Загрузить фото
              <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
            </label>
            <p style={{ fontSize: '11px', color: '#888', marginTop: '5px' }}>JPG или PNG, до 2 МБ</p>
          </div>
        </div>

        <div className="form-grid">
          <label>Кличка *<input name="name" value={formData.name} onChange={handleChange} required placeholder="Например, Ричи" /></label>
          
          <div>
            <label style={{ display: 'block', marginBottom: '8px' }}>Кто это?</label>
            <select name="species" value={formData.species} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }}>
              <option value="Собака">Собака</option>
              <option value="Кошка">Кошка</option>
              <option value="Птица">Птица</option>
              <option value="Другое">Другое животное</option>
            </select>
          </div>

          <label>Порода {formData.species === 'Другое' && '(Укажите вид)'}
            <input name="breed" value={formData.breed} onChange={handleChange} placeholder={formData.species === 'Другое' ? 'Хомяк, попугай...' : 'Корги, Метис...'} />
          </label>

          <label>Дата рождения
            <input type="date" name="birthDate" value={formData.birthDate} onChange={handleChange} />
          </label>

          <label>Вес (кг)
            <input type="number" step="0.1" name="weightKg" value={formData.weightKg} onChange={handleChange} placeholder="12.5" />
          </label>

          <label>Пол
            <select name="sex" value={formData.sex} onChange={handleChange} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc' }}>
              <option value="Мальчик">Мальчик</option>
              <option value="Девочка">Девочка</option>
            </select>
          </label>
        </div>

        <div style={{ display: 'flex', gap: '20px', margin: '15px 0' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
            <input type="checkbox" name="sterilized" checked={formData.sterilized} onChange={handleChange} /> Стерилизован(а)
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
            <input type="checkbox" name="vaccinated" checked={formData.vaccinated} onChange={handleChange} /> Есть прививки
          </label>
        </div>

        <div className="form-grid">
          <label className="full-field">Особенности поведения
            <textarea name="behaviorNotes" value={formData.behaviorNotes} onChange={handleChange} rows="2" placeholder="Ладит с детьми, боится громких звуков..." />
          </label>
          <label className="full-field">Медицинские заметки
            <textarea name="medicalNotes" value={formData.medicalNotes} onChange={handleChange} rows="2" placeholder="Аллергия на курицу, принимает таблетки..." />
          </label>
        </div>

        <div className="modal-actions" style={{ justifyContent: 'space-between' }}>
          {isEditing ? (
            <button type="button" className="button" style={{ background: '#ffebee', color: '#c62828' }} onClick={() => onDelete(initialData.id)}>
              Удалить питомца
            </button>
          ) : <div></div>}

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" className="button button-quiet" onClick={onClose}>Отмена</button>
            <button type="submit" className="button button-primary">Сохранить</button>
          </div>
        </div>

      </form>
    </div>
  );
}