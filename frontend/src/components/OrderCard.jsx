import { Icon } from './Icon';

export function OrderCard({ order, role, selected, onClick, onRespond, onReview, responded }) {
  return (
    <article className={`order-card ${selected ? 'is-active' : ''}`} onClick={onClick}>
      <div className="order-card-top">
        <span className={`service-label ${order.service === 'Передержка' ? 'boarding' : ''}`}>
          {order.service === 'Выгул' ? <Icon name="paw" size={13} /> : <Icon name="heart" size={13} />}
          {order.service}
        </span>
        <span className="order-price">{order.price || 'По договорённости'}</span>
      </div>

      <div className="dog-row">
        <div className={`dog-avatar ${order.id % 2 ? 'avatar-peach' : 'avatar-green'}`}>
          {order.dog ? order.dog[0] : 'С'}
        </div>
        <div>
          <h3>{order.dog || 'Собака'}</h3>
          <p>{order.detail}</p>
        </div>
      </div>

      <div className="order-meta">
        <span>
          <Icon name="pin" size={14} />
          {order.city || 'Город не указан'}
          {order.street ? `, ${order.street}` : ''}
        </span>
        <span><Icon name="calendar" size={14} />{order.date}</span>
      </div>

      <p className="order-note">{order.note}</p>

      {role === 'walker' ? (
        <button
          className={`button ${responded ? 'button-soft' : 'button-primary'} button-full`}
          onClick={(event) => { event.stopPropagation(); onRespond(order); }}
          disabled={responded}
        >
          {responded
            ? <><Icon name="check" size={16} /> Отклик отправлен</>
            : <>Откликнуться <Icon name="arrow" size={16} /></>}
        </button>
      ) : (
        <>
          <div className={`status-line ${order.state?.includes('Откликнулись') ? 'status-waiting' : ''}`}>
            <span />{order.state}
          </div>
          {order.applicationCount > 0 && (
            <button
              className="text-button review-applications"
              onClick={(event) => { event.stopPropagation(); onReview(order); }}
            >
              Посмотреть отклики <Icon name="arrow" size={14} />
            </button>
          )}
        </>
      )}
    </article>
  );
}