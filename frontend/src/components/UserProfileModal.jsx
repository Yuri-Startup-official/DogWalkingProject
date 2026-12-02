import { useState, useEffect } from 'react';
import apiClient from '../api/client';
import { Icon } from './Icon';

export function UserProfileModal({ userId, onClose }) {
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reviewsData, setReviewsData] = useState({ reviews: [], averageRating: 0 });

  useEffect(() => {
    apiClient.get(`/Users/${userId}`)
      .then(res => setProfile(res.data))
      .catch(() => alert('Не удалось загрузить профиль'))
      .finally(() => setIsLoading(false));
      apiClient.get(`/Reviews/user/${userId}`).then(res => setReviewsData(res.data));

  }, [userId]);

  const calculateAge = (date) => {
    if (!date) return null;
    return Math.floor((Date.now() - new Date(date).getTime()) / (1000 * 60 * 60 * 24 * 365.25));
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="order-modal" style={{ width: 'min(500px, 100%)' }}>
        <div className="modal-heading">
          <h2>Профиль пользователя</h2>
          <button className="icon-button" onClick={onClose}><Icon name="close" /></button>
        </div>

        {isLoading ? <div>Загрузка...</div> : profile && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ width: '120px', height: '120px', borderRadius: '50%', background: '#f0f0f0', margin: '0 auto 15px', overflow: 'hidden' }}>
              {profile.photoBase64 ? (
                <img src={profile.photoBase64} alt="Аватар" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : <span style={{ fontSize: '50px', lineHeight: '120px' }}>👤</span>}
            </div>
            <h2 style={{ margin: '0 0 5px' }}>{profile.name}</h2>
            <span style={{ color: 'var(--green)', fontWeight: 'bold' }}>
              {profile.role?.toLowerCase() === 'owner' ? 'Владелец' : 'Исполнитель'}
            </span>

            <div style={{ color: '#ffb400', fontSize: '18px', marginTop: '5px' }}>
  {reviewsData.averageRating > 0 ? (
    <>
      {'★'.repeat(Math.round(reviewsData.averageRating))}
      {'☆'.repeat(5 - Math.round(reviewsData.averageRating))}
      <span style={{ color: '#666', fontSize: '13px', marginLeft: '5px' }}>
        ({reviewsData.averageRating.toFixed(1)}) • {reviewsData.reviews.length} отзывов
      </span>
    </>
  ) : (
    <span style={{ color: '#999', fontSize: '13px' }}>Нет отзывов</span>
  )}
</div>
            
            <div style={{ marginTop: '20px', textAlign: 'left', background: '#f9f9f9', padding: '15px', borderRadius: '10px' }}>
              {profile.city && <p><strong>Город:</strong> {profile.city}</p>}
              {profile.birthDate && <p><strong>Возраст:</strong> {calculateAge(profile.birthDate)} лет</p>}
              {profile.gender && <p><strong>Пол:</strong> {profile.gender}</p>}
              {profile.about && <p style={{ marginBottom: 0 }}><strong>О себе:</strong> {profile.about}</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}