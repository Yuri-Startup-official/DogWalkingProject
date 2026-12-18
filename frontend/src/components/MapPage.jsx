import { useState, useMemo } from 'react';
import { Icon } from './Icon';
import { LeafletMap } from './LeafletMap';
import { OrderCard } from './OrderCard';
import { OrderDetailsModal } from './OrderDetailsModal';

export function MapPage({ role, orders, selectedId, onSelect, onCreate, onRespond, onReview, responses }) {
  const [serviceFilter, setServiceFilter] = useState('Все услуги');
  const [cityFilter, setCityFilter] = useState('Все города');
  const [query, setQuery] = useState('');
  const [detailsOrder, setDetailsOrder] = useState(null);

  const cities = useMemo(() => {
    const set = new Set();
    orders.forEach(o => { if (o.city) set.add(o.city); });
    return ['Все города', ...Array.from(set)];
  }, [orders]);

  const visibleOrders = useMemo(() => orders.filter((order) => {
    const matchesService = serviceFilter === 'Все услуги' || order.service === serviceFilter;
    const matchesCity = cityFilter === 'Все города' || order.city === cityFilter;
    const text = `${order.dog} ${order.city || ''} ${order.street || ''} ${order.service}`.toLowerCase();
    return matchesService && matchesCity && text.includes(query.toLowerCase());
  }), [orders, query, serviceFilter, cityFilter]);

  const selectedOrder = visibleOrders.find((order) => order.id === selectedId) || visibleOrders[0];

  const openDetails = (viewOrder) => {
    setDetailsOrder(viewOrder);
    onSelect(viewOrder.id);
  };

  const handleMarkerSelect = (id) => {
    onSelect(id);
    const found = visibleOrders.find(o => o.id === id);
    if (found) setDetailsOrder(found);
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">{role === 'owner' ? 'ВАШИ ЗАКАЗЫ' : 'РЯДОМ С ВАМИ'}</p>
          <h1>{role === 'owner' ? 'Карта заказов' : 'Найдите заказ рядом'}</h1>
          <p className="page-subtitle">
            {role === 'owner'
              ? 'Следите за заявками и находите помощь для питомца.'
              : 'Выберите подходящую услугу и откликнитесь.'}
          </p>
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
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Район или кличка собаки"
          />
        </label>
        <div className="filter-group" role="group" aria-label="Фильтр по услуге">
          {['Все услуги', 'Выгул', 'Передержка'].map((filter) => (
            <button
              key={filter}
              className={serviceFilter === filter ? 'filter-chip selected' : 'filter-chip'}
              onClick={() => setServiceFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        <select
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '13px' }}
        >
          {cities.map(city => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>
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
                onClick={() => openDetails(order)}
                onRespond={onRespond}
                onReview={onReview}
                responded={responses.includes(order.id) || order.raw?.applicationStatus === 'Pending'}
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
          <LeafletMap
            orders={visibleOrders}
            selectedId={selectedOrder?.id}
            onSelect={handleMarkerSelect}
          />
        </section>
      </div>

      {detailsOrder && (
        <OrderDetailsModal
          order={detailsOrder.raw || detailsOrder}
          isOwner={role === 'owner'}
          onClose={() => setDetailsOrder(null)}
          onReview={onReview ? () => { setDetailsOrder(null); onReview(detailsOrder); } : undefined}
          onRespond={onRespond ? () => { onRespond(detailsOrder); setDetailsOrder(null); } : undefined}
          responded={responses.includes(detailsOrder.id) || detailsOrder.raw?.applicationStatus === 'Pending'}
        />
      )}
    </>
  );
}