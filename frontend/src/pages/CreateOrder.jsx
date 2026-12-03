import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../api/context/AuthContext';
import { CreateOrderModal } from '../components/CreateOrderModal';

export default function CreateOrder() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dogs, setDogs] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
    const fetchDogs = async () => {
      try {
        // Используем новый маршрут, который сам берет ID из токена
        const { data } = await apiClient.get('/Dogs'); 
        setDogs(data);
      } catch (err) {
        setError('Не удалось загрузить список питомцев.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDogs();
  }, []);
  
    const handleOrderSubmit = async (orderData) => {
    setError('');
    try {
      const payload = {
        dogId: orderData.dogId,
        serviceType: orderData.service === 'Передержка' ? 'Boarding' : 'Walk',
        startAt: new Date(`${orderData.date}T${orderData.time}`).toISOString(),
        endAt: orderData.service === 'Передержка' && orderData.endDate ? new Date(`${orderData.endDate}T${orderData.endTime}`).toISOString() : null,
        durationMinutes: orderData.service === 'Выгул' ? parseInt(orderData.duration, 10) : null,
        
        city: orderData.city,
        street: orderData.street,
        houseNumber: orderData.houseNumber,
        
        description: orderData.description
      };

      await apiClient.post('/Orders', payload);
      
      alert('Заказ успешно создан!');
      navigate('/owner');
    } catch (err) {
      setError('Ошибка при создании заказа. Проверьте данные.');
      console.error(err.response?.data || err);
    }
  };

  if (isLoading) return <div style={{ padding: '20px' }}>Загрузка...</div>;

  if (!isLoading && dogs.length === 0) {
    return (
      <div style={{ padding: '20px' }}>
        <h2>Создать заказ</h2>
        <p>Сначала вам нужно добавить хотя бы одного питомца в разделе <b>«Мои питомцы»</b>.</p>
        <button onClick={() => navigate('/pets')} style={{ padding: '10px', marginTop: '10px' }}>Перейти к питомцам</button>
      </div>
    );
  }

  return (
    <div>
      {error && <div style={{ color: 'red', textAlign: 'center', marginTop: '20px' }}>{error}</div>}
      <CreateOrderModal 
        dogs={dogs} 
        onCreate={handleOrderSubmit} 
        onClose={() => navigate('/owner')} 
      />
    </div>
  );
}