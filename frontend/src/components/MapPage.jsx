import { useState, useMemo } from 'react';
import { Icon } from './Icon';
import { MapArtwork } from './MapArtwork';
import { OrderCard } from './OrderCard';

export function MapPage({ role, orders, selectedId, onSelect, onCreate, onRespond, onReview, responses }) {
  const [serviceFilter, setServiceFilter] = useState('Все услуги');
  const [query, setQuery] = useState('');

  const visibleOrders = useMemo(() => orders.filter((order) => {
    const matchesService = serviceFilter === 'Все услуги' || order.service === serviceFilter;
    const text = `${order.dog} ${order.area} ${order.service}`.toLowerCase();
    return matchesService && text.includes(query.toLowerCase());
  }), [orders, query, serviceFilter]);

  const selectedOrder = visibleOrders.find((order) => order.id === selectedId) || visibleOrders[0];

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">{role === 'owner' ? 'ВАШИ ЗАКАЗЫ' : 'РЯДОМ С ВАМИ'}</p>
          <h1>{role === 'owner' ? 'Карта заказов' : 'Найдите заказ рядом'}</h1>
          <p className="page-subtitle">{role === 'owner' ? 'Следите за заявками и находите помощь для питомца.' : 'Выберите подходящую услугу и откликнитесь.'}</p>
        </div>
        {role === 'owner' && (
          <button className="button button-primary" onClick={onCreate}>
            <Icon name="plus" size={17} /> Разместить заказ
          </button>
        )}
      </div>

      <div className="map-toolbar">
        <label className="search-field">
          <Icon name="search" size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Район или кличка собаки" />
        </label>
        <div className="filter-group" role="group" aria-label="Фильтр по услуге">
          {['Все услуги', 'Выгул', 'Передержка'].map((filter) => (
            <button key={filter} className={serviceFilter === filter ? 'filter-chip selected' : 'filter-chip'} onClick={() => setServiceFilter(filter)}>
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="map-layout">
        <section className="map-results">
          <div className="results-heading">
            <div>
              <strong>{visibleOrders.length} заказа</strong>
              <span>Москва</span>
            </div>
          </div>
          <div className="order-list">
            {visibleOrders.length ? visibleOrders.map((order) => (
              <OrderCard 
                key={order.id} 
                order={order} 
                role={role} 
                selected={selectedOrder?.id === order.id} 
                onClick={() => onSelect(order.id)} 
                onRespond={onRespond} 
                onReview={onReview} 
                responded={responses.includes(order.id) || order.applicationStatus === 'Pending'} 
              />
            )) : (
              <div className="empty-state">
                <span className="empty-icon"><Icon name="search" size={23} /></span>
                <h3>Ничего не нашлось</h3>
                <p>Попробуйте изменить район или фильтр услуги.</p>
              </div>
            )}
          </div>
        </section>
        <section className="map-panel">
          <MapArtwork orders={visibleOrders} selectedId={selectedOrder?.id} onSelect={onSelect} role={role} />
        </section>
      </div>
    </>
  );
}