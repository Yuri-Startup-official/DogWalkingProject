import { useState } from 'react';
import apiClient from '../api/client';
import { useToast } from '../App';
import { Icon } from './Icon';

export function CreateReviewModal({ orderId, onClose, onSuccess }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const showToast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await apiClient.post(`/Reviews/order/${orderId}`, { rating, comment });
      showToast('Спасибо за ваш отзыв!');
      onSuccess();
      onClose();
    } catch (err) {
      showToast(err.response?.data || 'Ошибка при отправке отзыва', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="order-modal" style={{ width: 'min(400px, 100%)' }}>
        <div className="modal-heading">
          <h2>Оставить отзыв</h2>
          <button className="icon-button" onClick={onClose}><Icon name="close" /></button>
        </div>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '20px' }}>
          <div style={{ textAlign: 'center' }}>
            <p style={{ marginBottom: '10px', fontWeight: 'bold' }}>Оцените заказ</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', fontSize: '30px', cursor: 'pointer' }}>
              {[1, 2, 3, 4, 5].map(star => (
                <span key={star} onClick={() => setRating(star)} style={{ color: star <= rating ? '#ffb400' : '#ddd', transition: '0.2s' }}>★</span>
              ))}
            </div>
          </div>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '13px', fontWeight: 'bold' }}>
            Комментарий
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows="3" placeholder="Расскажите, как все прошло..." style={{ padding: '10px', borderRadius: '8px', border: '1px solid #ddd', fontWeight: 'normal' }} />
          </label>

          <button type="submit" className="button button-primary" disabled={isLoading}>
            {isLoading ? 'Отправка...' : 'Отправить отзыв'}
          </button>
        </form>
      </div>
    </div>
  );
}