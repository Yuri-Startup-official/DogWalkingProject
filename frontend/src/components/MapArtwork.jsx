import { Icon } from './Icon';

export function MapArtwork({ orders, selectedId, onSelect, role }) {
  return (
    <div className="map-canvas" aria-label="Карта заказов">
      <svg className="map-drawing" viewBox="0 0 800 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="800" height="620" fill="#edf1e8" />
        <path d="M-20 460C120 390 170 460 300 410S500 330 820 390v250H-20Z" fill="#dce8df" />
        <path d="M-30 155 820 540M-50 365 740-30M145 660 525-25M480 680 830 50M-20 35 690 640" stroke="#fffdf8" strokeWidth="27" fill="none" />
        <path d="M-30 155 820 540M-50 365 740-30M145 660 525-25M480 680 830 50M-20 35 690 640" stroke="#d9ddd5" strokeWidth="2" fill="none" />
        <path d="M40 288 780 285M95 510 770 130M285 620 285 0M580 625 580 0M0 82 800 490" stroke="#fffdf8" strokeWidth="15" fill="none" />
        <path d="M40 288 780 285M95 510 770 130M285 620 285 0M580 625 580 0M0 82 800 490" stroke="#e2e2db" strokeWidth="1.5" fill="none" />
        <path d="M78 74h110v75H78zm430 94h116v80H508zM318 420h143v88H318zM620 390h105v91H620z" fill="#e4ebdd" />
        <path d="M210 190c22-40 72-45 98-14 22 27 12 68-17 84-35 20-99-18-81-70Zm340 270c18-37 61-45 90-22 34 27 22 70-13 83-37 14-92-21-77-61Z" fill="#d7e5d1" />
        <g fill="#a1aa9e" fontFamily="Arial, sans-serif" fontSize="12" letterSpacing="1.3">
          <text x="83" y="270">ХАМОВНИКИ</text><text x="510" y="330">ПРЕСНЕНСКИЙ</text><text x="322" y="105">АРБАТ</text>
          <text x="100" y="424">ПАРК КУЛЬТУРЫ</text><text x="603" y="512">ПАТРИАРШИЕ</text>
        </g>
        <g fill="#b5bcb2" fontFamily="Arial, sans-serif" fontSize="10">
          <text x="153" y="231">Зубовский бульвар</text><text x="484" y="121">Садовое кольцо</text><text x="323" y="550">Комсомольский проспект</text>
        </g>
      </svg>
      <div className="map-watermark"><Icon name="pin" size={14} /> Москва</div>
      <div className="map-controls"><button aria-label="Увеличить карту">+</button><button aria-label="Уменьшить карту">−</button></div>
      
      {/* Точки на карте */}
      {orders.filter((order) => order.position).map((order) => (
        <button
          key={order.id}
          className={`map-pin ${order.service === 'Передержка' ? 'is-boarding' : ''} ${selectedId === order.id ? 'is-selected' : ''} ${role === 'owner' ? 'owner-pin' : ''}`}
          style={{ left: `${order.position[0]}%`, top: `${order.position[1]}%` }}
          onClick={() => onSelect(order.id)}
          aria-label={`${order.service}, ${order.area}`}
        >
          {role === 'owner' ? <span className="pin-dot" /> : order.price}
        </button>
      ))}
      
      {orders.length > 0 && !orders.some((order) => order.position) && (
        <div className="map-geocode-note">
          <Icon name="pin" size={18} /><strong>Заказы по району</strong>
          <span>Точные точки появятся после подключения геокодирования.</span>
        </div>
      )}
    </div>
  );
}