import { useState, useEffect } from 'react';
import apiClient from '../api/client';
import { useAuth } from '../api/context/AuthContext';
import { CreateDogModal } from '../components/CreateDogModal';
import { Icon } from '../components/Icon';

export default function MyPets() {
  const { user } = useAuth();
  const [pets, setPets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Выносим загрузку в отдельную функцию, чтобы вызывать после добавления
  const fetchPets = async () => {
    if (!user?.publicId) return;
    try {
      setIsLoading(true);
      // Бэкенд ожидает publicId владельца
      const { data } = await apiClient.get(`/Dogs/owner/${user.publicId}`);
      setPets(data);
    } catch (err) {
      setError('Не удалось загрузить список питомцев.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPets();
  }, [user]);

  const handleAddPet = async (dogData) => {
    setError('');
    try {
      // Данные приходят из модалки: { name, breed, age }
      await apiClient.post('/Dogs', dogData);
      setIsModalOpen(false); 
      fetchPets(); 
    } catch (err) {
      setError('Ошибка при добавлении питомца.');
      console.error(err);
    }
  };

  if (isLoading && pets.length === 0) return <div style={{ padding: '20px' }}>Загрузка питомцев...</div>;

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Мои питомцы</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          style={{ padding: '10px 15px', background: '#2196F3', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
        >
          <Icon name="plus" size={16} /> Добавить питомца
        </button>
      </div>
      
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <div style={{ display: 'grid', gap: '15px', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))' }}>
        {pets.length === 0 ? (
          <p>У вас пока нет добавленных питомцев.</p>
        ) : (
          pets.map((pet) => (
            <div key={pet.id} style={{ border: '1px solid #eee', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
              <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>{pet.name}</h3>
              <p style={{ margin: '5px 0', color: '#666' }}><strong>Порода:</strong> {pet.breed || 'Не указана'}</p>
              <p style={{ margin: '5px 0', color: '#666' }}><strong>Возраст:</strong> {pet.age} г.</p>
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <CreateDogModal 
          onClose={() => setIsModalOpen(false)} 
          onCreate={handleAddPet} 
        />
      )}
    </div>
  );
}