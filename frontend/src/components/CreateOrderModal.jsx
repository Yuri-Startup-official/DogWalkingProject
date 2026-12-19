import { useState } from 'react';
import { Icon } from './Icon';

export function CreateOrderModal({ onClose, onCreate, dogs }) {
  const [service, setService] = useState('Выгул');
  const [dogId, setDogId] = useState(String(dogs[0]?.id ?? ''));
  const [description, setDescription] = useState('');
  
  const [city, setCity] = useState('');
  const [street, setStreet] = useState('');
  const [houseNumber, setHouseNumber] = useState('');
  
  const [date, setDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [time, setTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [duration, setDuration] = useState('45 минут');
  const [step, setStep] = useState(1);

  const submit = (event) => {
    event.preventDefault();
    if (step === 1) {
      setStep(2);
      return;
    }
    const dog = dogs.find((item) => String(item.id) === String(dogId));
  
    onCreate({ 
      service, 
      dogId: Number(dogId), 
      dog, 
      description, 
      city, 
      street, 
      houseNumber, 
      date, 
      endDate, 
      time, 
      endTime, 
      duration 
    });
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <form className="order-modal" onSubmit={submit} style={{ maxHeight: '90vh', overflowY: 'auto' }}>
        <div className="modal-heading">
          <div><p className="eyebrow">НОВАЯ ЗАЯВКА · ШАГ {step} ИЗ 2</p><h2>{step === 1 ? 'Расскажите, какая помощь нужна' : 'Проверьте детали заказа'}</h2></div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Закрыть"><Icon name="close" /></button>
        </div>
        
        {dogs.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon"><Icon name="paw" size={22} /></span>
            <h3>Сначала добавьте собаку</h3>
            <p>Каждый заказ должен быть привязан к карточке питомца.</p>
          </div>
        ) : step === 1 ? (
          <>
            <div className="service-choice">
              {['Выгул', 'Передержка'].map((item) => (
                <button type="button" key={item} className={service === item ? 'service-choice-button active' : 'service-choice-button'} onClick={() => setService(item)}>
                  <Icon name={item === 'Выгул' ? 'paw' : 'heart'} size={18} />
                  <span>{item}</span>
                </button>
              ))}
            </div>
            
            <div className="form-grid">
              <label>Собака<select value={dogId} onChange={(event) => setDogId(event.target.value)} required>{dogs.map((dog) => <option key={dog.id} value={dog.id}>{dog.name}</option>)}</select></label>
              {service === 'Выгул' && <label>Длительность<select value={duration} onChange={(event) => setDuration(event.target.value)}><option>30 минут</option><option>45 минут</option><option>60 минут</option></select></label>}
              <label>{service === 'Выгул' ? 'Дата прогулки' : 'Дата заезда'}<input type="date" required min={new Date().toISOString().slice(0, 10)} value={date} onChange={(event) => setDate(event.target.value)} /></label>
              <label>{service === 'Выгул' ? 'Время прогулки' : 'Время заезда'}<input type="time" required value={time} onChange={(event) => setTime(event.target.value)} /></label>
              
              {service === 'Передержка' && (
                <>
                  <label>Дата выезда<input type="date" required min={date || undefined} value={endDate} onChange={(event) => setEndDate(event.target.value)} /></label>
                  <label>Время выезда<input type="time" required min={endDate === date ? time : undefined} value={endTime} onChange={(event) => setEndTime(event.target.value)} /></label>
                </>
              )}
              
              {/* НОВЫЕ ПОЛЯ АДРЕСА */}
              <label>Город<input required value={city} onChange={(event) => setCity(event.target.value)} placeholder="Например, Москва" /></label>
              <label>Улица<input required value={street} onChange={(event) => setStreet(event.target.value)} placeholder="ул. Ленина" /></label>
              <label>Дом<input required value={houseNumber} onChange={(event) => setHouseNumber(event.target.value)} placeholder="д. 1, кв. 2" /></label>

              <label className="full-field">Что важно знать исполнителю?<textarea required value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Расскажите о характере собаки и пожеланиях" rows="3" /></label>
            </div>
          </>
        ) : (
          <div className="order-review">
            <div className="review-service">
              <span className="service-icon"><Icon name={service === 'Выгул' ? 'paw' : 'heart'} /></span>
              <div><strong>{service} для {dogs.find((item) => String(item.id) === String(dogId))?.name}</strong><span>{service === 'Выгул' ? duration : `${date} — ${endDate}`}</span></div>
            </div>
            <div className="review-row"><span>{service === 'Выгул' ? 'Когда' : 'Период'}</span><strong>{service === 'Выгул' ? `${date} · ${time}` : `${date} ${time} — ${endDate} ${endTime}`}</strong></div>
            
            {/* ОТОБРАЖЕНИЕ НОВОГО АДРЕСА */}
            <div className="review-row"><span>Город</span><strong>{city}</strong></div>
            <div className="review-row"><span>Точный адрес</span><strong>{street}, {houseNumber}</strong></div>
            
            <div className="review-description"><span>Описание</span><p>{description}</p></div>
          </div>
        )}
        
<p className="privacy-note" style={{ marginTop: '10px' }}>
  <Icon name="shield" size={16} />
  <span>
    Пожалуйста, ознакомьтесь с{' '}
    <a href="/rules" target="_blank" rel="noreferrer" style={{ color: 'var(--green)', fontWeight: 'bold' }}>
      правилами
    </a>{' '}
    для владельцев и исполнителей.
  </span>
</p>

        <div className="modal-actions">
          <button type="button" className="button button-quiet" onClick={step === 2 ? () => setStep(1) : onClose}>{step === 2 ? 'Назад' : 'Отмена'}</button>
          <button type="submit" className="button button-primary">{step === 1 ? 'Проверить заказ' : 'Опубликовать заказ'} <Icon name={step === 1 ? 'arrow' : 'check'} size={16} /></button>
        </div>
      </form>
    </div>
  );
}