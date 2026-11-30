import { useState } from 'react';
import { Icon } from './Icon';

export function CreateOrderModal({ onClose, onCreate, dogs }) {
  const [service, setService] = useState('Выгул');
  const [dogId, setDogId] = useState(String(dogs[0]?.id ?? ''));
  const [description, setDescription] = useState('');
  const [area, setArea] = useState('');
  const [locationAddress, setLocationAddress] = useState('');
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
    onCreate({ service, dogId: Number(dogId), dog, description, area, locationAddress, date, endDate, time, endTime, duration });
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <form className="order-modal" onSubmit={submit}>
        <div className="modal-heading">
          <div><p className="eyebrow">НОВАЯ ЗАЯВКА · ШАГ {step} ИЗ 2</p><h2>{step === 1 ? 'Расскажите, какая помощь нужна' : 'Проверьте детали заказа'}</h2></div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Закрыть"><Icon name="close" /></button>
        </div>
        
        {dogs.length === 0 ? (
          <div className="empty-state">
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
              {service === 'Передержка' && <><label>Дата выезда<input type="date" required min={date || undefined} value={endDate} onChange={(event) => setEndDate(event.target.value)} /></label><label>Время выезда<input type="time" required min={endDate === date ? time : undefined} value={endTime} onChange={(event) => setEndTime(event.target.value)} /></label></>}
              <label>Район<input required maxLength="120" value={area} onChange={(event) => setArea(event.target.value)} placeholder="Например, Хамовники" /></label>
              <label>Точный адрес<input required maxLength="300" value={locationAddress} onChange={(event) => setLocationAddress(event.target.value)} placeholder="Улица и дом" /></label>
              <label className="full-field">Что важно знать исполнителю?<textarea required value={description} onChange={(event) => setDescription(event.target.value)} rows="3" /></label>
            </div>
          </>
        ) : (
          <div className="order-review">
             <p>Заказ для <b>{dogs.find((item) => String(item.id) === String(dogId))?.name}</b></p>
             <p>Услуга: {service} ({date} {time})</p>
             <p>Адрес: {area}, {locationAddress}</p>
          </div>
        )}
        
        <div className="modal-actions">
          <button type="button" className="button button-quiet" onClick={step === 2 ? () => setStep(1) : onClose}>{step === 2 ? 'Назад' : 'Отмена'}</button>
          <button type="submit" className="button button-primary">{step === 1 ? 'Проверить заказ' : 'Опубликовать заказ'} <Icon name={step === 1 ? 'arrow' : 'check'} size={16} /></button>
        </div>
      </form>
    </div>
  );
}