import { useState } from 'react';
import apiClient from '../api/client';
import { useToast } from '../App';
import { Icon } from './Icon';

export function SupportTicketModal({ order, onClose, onCreated }) {
  // Предзаполняем тему
  const defaultSubject = order 
    ? `Проблема с заказом #${order.id} (${order.serviceType === 'Boarding' ? 'Передержка' : 'Выгул'})`
    : '';
    
  const [subject, setSubject] = useState(defaultSubject);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const showToast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      // Внимание: убедись, что на бэкенде в SupportController 
      // метод принимает поля subject и message!
      await apiClient.post('/Support/tickets', { 
        subject: subject, 
        message: message 
      });
      
            showToast('Обращение отправлено! Служба поддержки свяжется с вами.');
      onCreated?.();
      onClose();
    } catch (err) {
      console.error(err.response?.data);
      showToast(err.response?.data || 'Не удалось отправить обращение', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }} style={{ zIndex: 1000 }}>
      <div className="order-modal" style={{ width: 'min(500px, 100%)' }}>
        
        <div className="modal-heading">
          <div>
            <p className="eyebrow">СЛУЖБА ПОДДЕРЖКИ</p>
            <h2>Новое обращение</h2>
          </div>
          <button className="icon-button" onClick={onClose}><Icon name="close" /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '15px' }}>
          
          <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '13px', fontWeight: 'bold' }}>
            Тема обращения
            <input 
              value={subject} 
              onChange={(e) => setSubject(e.target.value)} 
              required 
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontWeight: 'normal' }} 
            />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '13px', fontWeight: 'bold' }}>
            Опишите проблему подробнее
            <textarea 
              value={message} 
              onChange={(e) => setMessage(e.target.value)} 
              required 
              rows="4" 
              placeholder="Что случилось? Опишите ситуацию..."
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontWeight: 'normal', resize: 'vertical' }} 
            />
          </label>

          <div className="modal-actions" style={{ marginTop: '10px' }}>
            <button type="button" className="button button-quiet" onClick={onClose}>Отмена</button>
            <button type="submit" className="button button-primary" disabled={isLoading}>
              {isLoading ? 'Отправка...' : 'Отправить в поддержку'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}