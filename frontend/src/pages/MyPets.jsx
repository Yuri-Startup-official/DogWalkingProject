import { useState, useEffect } from 'react';
import apiClient from '../api/client';
import { useToast } from '../App';
import { PetFormModal } from '../components/PetFormModal';
import { Icon } from '../components/Icon';

export default function MyPets() {
  const [pets, setPets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPet, setSelectedPet] = useState(null);
  
  const showToast = useToast();

  const fetchPets = async () => {
    try {
      setIsLoading(true);
      const { data } = await apiClient.get('/Dogs');
      setPets(data);
    } catch (err) {
      showToast('Не удалось загрузить питомцев.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchPets(); }, []);

  const handleSave = async (formData) => {
    try {
      if (selectedPet) {
        await apiClient.put(`/Dogs/${selectedPet.id}`, formData);
        showToast('Данные обновлены!');
      } else {
        await apiClient.post('/Dogs', formData);
        showToast('Питомец добавлен!');
      }
      setIsModalOpen(false);
      setSelectedPet(null);
      fetchPets();
    } catch (err) {
      showToast('Ошибка при сохранении.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Вы уверены, что хотите удалить питомца?')) return;
    try {
      await apiClient.delete(`/Dogs/${id}`);
      showToast('Питомец удален');
      setIsModalOpen(false);
      setSelectedPet(null);
      fetchPets();
    } catch (err) {
      showToast('Ошибка при удалении.', 'error');
    }
  };

  const calculateAge = (birthDate) => {
    if (!birthDate) return null;
    const diff = Date.now() - new Date(birthDate).getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
  };

  return (
    <div className="content-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ЗАБОТА С ХАРАКТЕРОМ</p>
          <h1>Мои питомцы</h1>
        </div>
        <button className="button button-primary" onClick={() => { setSelectedPet(null); setIsModalOpen(true); }}>
          <Icon name="plus" size={17} /> Добавить
        </button>
      </div>

      {isLoading ? (
        <div style={{ padding: '40px', textAlign: 'center' }}>Загрузка...</div>
      ) : pets.length === 0 ? (
        <div className="placeholder-card">
          <div className="placeholder-icon"><Icon name="paw" size={24} /></div>
          <h2>Добавьте первого питомца</h2>
          <button className="button button-primary" onClick={() => setIsModalOpen(true)}>Добавить</button>
        </div>
      ) : (
        <div className="dog-grid">
          {pets.map((pet) => (
            <article 
              className="pet-card" 
              key={pet.id} 
              onClick={() => { setSelectedPet(pet); setIsModalOpen(true); }} // Клик по всей карточке
              style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              
              <div className="pet-photo avatar-peach" style={{ minHeight: '180px', overflow: 'hidden' }}>
                {pet.photoBase64 ? (
                  <img src={pet.photoBase64} alt={pet.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span style={{ fontSize: '60px' }}>{pet.species === 'Кошка' ? '🐈' : pet.species === 'Собака' ? '🐕' : '🐾'}</span>
                )}
              </div>
              
              <div className="pet-info">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h2>{pet.name}</h2>
                    <span>{pet.species} {pet.breed ? `· ${pet.breed}` : ''}</span>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '12px', color: '#666' }}>
                    {pet.sex} {pet.birthDate && `· ${calculateAge(pet.birthDate)} лет`}
                  </div>
                </div>

                <div className="pet-tags" style={{ marginTop: '15px' }}>
                  {pet.vaccinated && <span style={{ background: '#e3f2fd', color: '#1565c0' }}>💉 Привит</span>}
                  {pet.sterilized && <span style={{ background: '#f3e5f5', color: '#7b1fa2' }}>Стерилизован</span>}
                  {pet.weightKg && <span>{pet.weightKg} кг</span>}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {isModalOpen && (
        <PetFormModal 
          onClose={() => setIsModalOpen(false)} 
          onSave={handleSave} 
          onDelete={handleDelete}
          initialData={selectedPet}
        />
      )}
    </div>
  );
}