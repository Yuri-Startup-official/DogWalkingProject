import { useState, useEffect } from 'react';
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
  const [geocodedOrders, setGeocodedOrders] = useState([]);
  const center = [55.7558, 37.6173]; // Москва

  const getCoordinates = async (address) => {
    try {
      // Добавляем "Россия" для точности
      const query = encodeURIComponent(`${address}, Россия`);
      const res = await fetch(`https://photon.komoot.io/api/?q=${query}&limit=1`);
      const data = await res.json();
      
      if (data.features && data.features.length > 0) {
        const [lon, lat] = data.features[0].geometry.coordinates;
        console.log(`✅ Адрес найден: ${address} -> [${lat}, ${lon}]`);
        return [lat, lon];
      } else {
        console.warn(`❌ Адрес не найден API: ${address}`);
      }
    } catch (error) {
      console.error('Ошибка геокодирования:', error);
    }
    return null; // Если не нашли — возвращаем null (точка не появится)
  };

  useEffect(() => {
    const geocodeAll = async () => {
      const updated = await Promise.all(
        orders.map(async (order) => {
          // Проверяем, есть ли вообще данные
          if (!order.city || !order.street) {
            console.warn('⚠️ В заказе нет города или улицы:', order);
            return { ...order, position: null };
          }

          const address = `${order.city}, ${order.street}, ${order.houseNumber || ''}`.trim();
          const position = await getCoordinates(address);
          return { ...order, position };
        })
      );
      setGeocodedOrders(updated);
    };

    if (orders.length > 0) {
      geocodeAll();
    } else {
      setGeocodedOrders([]);
    }
  }, [orders]);

  return (
    <div style={{ height: '100%', width: '100%', borderRadius: '15px', overflow: 'hidden' }}>
      <MapContainer center={center} zoom={11} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {geocodedOrders.map((order) => (
          order.position && (
            <Marker 
              key={order.id} 
              position={order.position}
              eventHandlers={{
                click: () => onSelect(order.id),
              }}
            >
              <Popup>
                <strong>{order.service}</strong> <br />
                {order.dog?.name || 'Питомец'} <br />
                {order.city}
              </Popup>
            </Marker>
          )
        ))}
      </MapContainer>
    </div>
  );
}