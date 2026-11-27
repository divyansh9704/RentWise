import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Listing } from '../../types';
import L from 'leaflet';

// Fix Leaflet's default icon paths issue with Webpack/Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const collegeIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface PropertyMapProps {
  listings: Listing[];
  center?: [number, number];
  collegeMarker?: { lat: number; lng: number; title: string };
}

function isValidCoordinate(lat: unknown, lng: unknown): boolean {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function MapUpdater({ center, zoom }: { center: [number, number], zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

export default function PropertyMap({ listings, center, collegeMarker }: PropertyMapProps) {
  // Default to Pune center if no valid center is provided
  const defaultCenter: [number, number] =
    center && isValidCoordinate(center[0], center[1]) ? center : [18.5204, 73.8567]
  const mappableListings = listings.filter((listing) =>
    isValidCoordinate(listing.latitude, listing.longitude)
  )

  return (
    <MapContainer center={defaultCenter} zoom={13} style={{ height: '100%', width: '100%', borderRadius: '0.5rem', zIndex: 0 }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapUpdater center={defaultCenter} zoom={13} />
      
      {collegeMarker && isValidCoordinate(collegeMarker.lat, collegeMarker.lng) && (
        <Marker position={[collegeMarker.lat, collegeMarker.lng]} icon={collegeIcon}>
          <Popup>
            <strong>{collegeMarker.title}</strong>
            <br />College / Workplace
          </Popup>
        </Marker>
      )}

      {mappableListings.map(listing => (
        <Marker key={listing.id} position={[listing.latitude, listing.longitude]}>
          <Popup>
            <strong>{listing.title}</strong><br />
            ₹{listing.price}/month<br />
            {listing.roomType || listing.type}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
