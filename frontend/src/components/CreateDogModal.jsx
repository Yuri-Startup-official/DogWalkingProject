import { useState } from 'react';
import { Icon } from './Icon';

export function CreateDogModal({ onClose, onCreate }) {
  const [name, setName] = useState('');
  const [breed, setBreed] = useState('');
  const [age, setAge] = useState('');
  
  const submit = (event) => { 
      event.preventDefault(); 
      onCreate({ name, breed, age: Number(age) }); 
  };
  
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <form className="order-modal dog-modal" onSubmit={submit}>
        <div className="modal-heading">
          <div><p className="eyebrow">КАРТОЧКА ПИТОМЦА</p><h2>Добавить собаку</h2></div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Закрыть"><Icon name="close" /></button>
        </div>
        <div className="form-grid">
          <label>Кличка<input required maxLength="80" value={name} onChange={(event) => setName(event.target.value)} placeholder="Например, Ричи" /></label>
          <label>Порода<input maxLength="100" value={breed} onChange={(event) => setBreed(event.target.value)} placeholder="Можно оставить пустым" /></label>
          <label>Возраст, лет<input type="number" required min="0" max="40" value={age} onChange={(event) => setAge(event.target.value)} /></label>
        </div>
        <div className="modal-actions">
          <button type="button" className="button button-quiet" onClick={onClose}>Отмена</button>
          <button type="submit" className="button button-primary">Сохранить собаку <Icon name="check" size={16} /></button>
        </div>
      </form>
    </div>
  );
}