import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const geocodeCache = new Map();

function MapUpdater({ orders }) {
  const map = useMap();

  useEffect(() => {
    const positions = orders
      .filter(o => Array.isArray(o.position) && o.position.length === 2)
      .map(o => o.position);

    if (positions.length === 1) {
      map.setView(positions[0], 13);
    } else if (positions.length > 1) {
      map.fitBounds(positions, { padding: [50, 50] });
    }
  }, [orders, map]);

  return null;
}

export function LeafletMap({ orders, selectedId, onSelect }) {
  const [geocodedOrders, setGeocodedOrders] = useState([]);
  const defaultCenter = [55.7558, 37.6173];

  const getCoordinates = async (address) => {
    if (geocodeCache.has(address)) return geocodeCache.get(address);

    try {
      const query = encodeURIComponent(`${address}, Россия`);
      const res = await fetch(`https://photon.komoot.io/api/?q=${query}&limit=1`);
      const data = await res.json();

      if (data.features && data.features.length > 0) {
        const [lon, lat] = data.features[0].geometry.coordinates;
        const pos = [lat, lon];
        geocodeCache.set(address, pos);
        return pos;
      }
    } catch (e) {
      console.error('Ошибка геокодинга:', e);
    }
    return null;
  };

  useEffect(() => {
    let cancelled = false;

    const geocodeAll = async () => {
      const updated = await Promise.all(
        orders.map(async (order) => {
          if (Array.isArray(order.position) && order.position.length === 2) {
            return order;
          }

          const fullAddress = [order.city, order.street, order.houseNumber]
            .filter(Boolean)
            .join(', ');

          let position = null;

          if (order.city && order.street) {
            position = await getCoordinates(fullAddress);
          }

          if (!position && order.city) {
            position = await getCoordinates(order.city);
          }

          return { ...order, position };
        })
      );

      if (!cancelled) setGeocodedOrders(updated);
    };

    if (orders.length > 0) {
      geocodeAll();
    } else {
      setGeocodedOrders([]);
    }

    return () => { cancelled = true; };
  }, [orders]);

  return (
    <div
    style={{
      height: '100%',
      width: '100%',
      borderRadius: '15px',
      overflow: 'hidden',
      position: 'relative',
      zIndex: 0,
      isolation: 'isolate',
    }}
  >
      <MapContainer center={defaultCenter} zoom={11} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapUpdater orders={geocodedOrders} />

        {geocodedOrders.map(order => (
          order.position && (
            <Marker
              key={order.id}
              position={order.position}
              eventHandlers={{
                click: () => onSelect?.(order.id),
              }}
            />
          )
        ))}
      </MapContainer>
    </div>
  );
}