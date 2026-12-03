import { useState, useEffect } from 'react';
import apiClient from '../api/client';
import { Icon } from './Icon';

export function PetProfileModal({ petId, onClose }) {
  const [pet, setPet] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!petId) return;
    apiClient.get(`/Dogs/${petId}`)
      .then(res => setPet(res.data))
      .catch(() => alert('Не удалось загрузить профиль питомца'))
      .finally(() => setIsLoading(false));
  }, [petId]);

  const calculateAge = (date) => {
    if (!date) return null;
    return Math.floor((Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24 * 365.25));
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="order-modal" style={{ width: 'min(450px, 100%)' }}>
        <div className="modal-heading">
          <h2>Профиль питомца</h2>
          <button className="icon-button" onClick={onClose}><Icon name="close" /></button>
        </div>

        {isLoading ? (
          <div style={{ padding: '20px', textAlign: 'center' }}>Загрузка...</div>
        ) : pet ? (
          <div style={{ textAlign: 'center', padding: '10px 0 20px' }}>
            <div style={{ width: '120px', height: '120px', borderRadius: '50%', background: '#f0f0f0', margin: '0 auto 15px', overflow: 'hidden' }}>
              {pet.photoBase64 ? (
                <img src={pet.photoBase64} alt={pet.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : <span style={{ fontSize: '50px', lineHeight: '120px' }}>🐾</span>}
            </div>
            
            <h2 style={{ margin: '0 0 5px' }}>{pet.name}</h2>
            <span style={{ color: 'var(--green)', fontWeight: 'bold' }}>
              {pet.species} {pet.breed && `· ${pet.breed}`}
            </span>
            
            <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginTop: '15px', fontSize: '13px', color: '#666' }}>
              {pet.sex && <span><b>Пол:</b> {pet.sex}</span>}
              {pet.birthDate && <span><b>Возраст:</b> {calculateAge(pet.birthDate)} лет</span>}
              {pet.weightKg && <span><b>Вес:</b> {pet.weightKg} кг</span>}
            </div>

            <div style={{ marginTop: '20px', textAlign: 'left', background: '#f9f9f9', padding: '15px', borderRadius: '10px', fontSize: '13px' }}>
              {pet.behaviorNotes && (
                <p style={{ margin: '0 0 10px' }}>
                  <strong style={{ color: 'var(--green)' }}>Характер:</strong> {pet.behaviorNotes}
                </p>
              )}
              {pet.medicalNotes && (
                <p style={{ margin: '0 0 10px', color: '#c62828' }}>
                  <strong>Здоровье:</strong> {pet.medicalNotes}
                </p>
              )}
              <div style={{ display: 'flex', gap: '15px', marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #eee' }}>
                <span>{pet.vaccinated ? '✅ Привит' : '❌ Без прививок'}</span>
                <span>{pet.sterilized ? '✅ Стерилизован' : '❌ Не стерилизован'}</span>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ padding: '20px', textAlign: 'center' }}>Данные не найдены</div>
        )}
      </div>
    </div>
  );
}