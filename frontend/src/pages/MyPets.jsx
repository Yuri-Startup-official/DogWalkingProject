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

    const fetchPets = async () => {
    try {
      setIsLoading(true);
      setError('');
      const { data } = await apiClient.get('/Dogs'); 
      setPets(data);
    } catch (err) {
      console.error(err);
      setError('Не удалось загрузить питомцев.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPets();
  }, [user]);

    const handleAddPet = async (dogData) => {
    try {
      const payload = { ...dogData, ownerPublicId: user?.publicId };
      await apiClient.post('/Dogs', payload);
      
      setIsModalOpen(false); 
      fetchPets(); 
    } catch (err) {
      console.error(err.response?.data || err);
      alert('Ошибка при добавлении питомца.');
    }
  };

  return (
    <div>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ЗАБОТА С ХАРАКТЕРОМ</p>
          <h1>Мои собаки</h1>
          <p className="page-subtitle">Важные детали помогают исполнителю лучше подготовиться.</p>
        </div>
        <button className="button button-primary" onClick={() => setIsModalOpen(true)}>
          <Icon name="plus" size={17} /> Добавить собаку
        </button>
      </div>

      {error && <div className="load-error">{error}</div>}
      
      {isLoading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#8a948b' }}>Загрузка питомцев...</div>
      ) : pets.length === 0 ? (
        <div className="placeholder-card">
          <div className="placeholder-icon"><Icon name="paw" size={24} /></div>
          <h2>Добавьте первую собаку</h2>
          <p>Карточка собаки понадобится при создании заказа.</p>
          <button className="button button-primary" onClick={() => setIsModalOpen(true)}>
            <Icon name="plus" size={17} /> Добавить собаку
          </button>
        </div>
      ) : (
        <div className="dog-grid">
          {pets.map((dog, index) => (
            <article className="pet-card" key={dog.id}>
              <div className={`pet-photo ${index % 2 ? 'avatar-green' : 'avatar-peach'}`}>
                <span>🐕</span>
              </div>
              <div className="pet-info">
                <div>
                  <h2>{dog.name}</h2>
                  <span>{dog.breed || 'Порода не указана'}{dog.age ? ` · ${dog.age} лет` : ''}</span>
                </div>
                <div className="pet-tags"><span>Карточка собаки</span></div>
              </div>
            </article>
          ))}
        </div>
      )}

      {isModalOpen && (
        <CreateDogModal 
          onClose={() => setIsModalOpen(false)} 
          onCreate={handleAddPet} 
        />
      )}
    </div>
  );
}