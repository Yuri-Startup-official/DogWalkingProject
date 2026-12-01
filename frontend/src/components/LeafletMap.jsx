import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

export function LeafletMap({ orders, selectedId, onSelect }) {
  const center = [55.7558, 37.6173]; 

  return (
    <div style={{ height: '100%', width: '100%', borderRadius: '15px', overflow: 'hidden' }}>
      <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Метки на карте */}
        {orders.map((order) => (
          // Сейчас мы используем случайные координаты, 
          // так как в базе пока нет реальных широты и долготы.
          // Позже мы научим бэкенд сохранять реальные координаты.
          <Marker 
            key={order.id} 
            position={[55.75 + (Math.random() - 0.5) * 0.1, 37.61 + (Math.random() - 0.5) * 0.1]}
            eventHandlers={{
              click: () => onSelect(order.id),
            }}
          >
            <Popup>
              <strong>{order.service}</strong> <br />
              {order.dog} <br />
              {order.area}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}