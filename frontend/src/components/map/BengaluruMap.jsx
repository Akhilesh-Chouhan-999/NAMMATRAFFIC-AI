import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { useEffect } from 'react';
import 'leaflet/dist/leaflet.css';

const BENGALURU_CENTER = [12.9716, 77.5946];

const riskColorMap = {
  Low: '#22c55e',
  Medium: '#eab308',
  High: '#f97316',
  Critical: '#ef4444',
};

function MapLegend() {
  return (
    <div
      className="absolute bottom-8 right-4 z-[1000] glass-card p-3 space-y-2"
      style={{ background: 'rgba(13,21,38,0.92)', backdropFilter: 'blur(12px)' }}
    >
      <p className="text-xs font-semibold text-white/60 uppercase tracking-wider mb-2">Risk Level</p>
      {Object.entries(riskColorMap).map(([level, color]) => (
        <div key={level} className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
          <span className="text-xs text-white/70">{level}</span>
        </div>
      ))}
    </div>
  );
}

export default function BengaluruMap({ heatmapData = [] }) {
  // Demo data when no real data
  const demoData = [
    { lat: 12.9352, lng: 77.6245, geohash: 'tdr1u', predicted_demand: 92, risk_level: 'Critical', location: 'Koramangala' },
    { lat: 12.9698, lng: 77.7499, geohash: 'tdr1v', predicted_demand: 78, risk_level: 'High', location: 'Whitefield' },
    { lat: 13.0358, lng: 77.5970, geohash: 'tdr1w', predicted_demand: 65, risk_level: 'Medium', location: 'Hebbal' },
    { lat: 12.9141, lng: 77.6101, geohash: 'tdr1x', predicted_demand: 45, risk_level: 'Low', location: 'Jayanagar' },
    { lat: 12.9716, lng: 77.5946, geohash: 'tdr1y', predicted_demand: 88, risk_level: 'High', location: 'MG Road' },
    { lat: 12.9279, lng: 77.6271, geohash: 'tdr1z', predicted_demand: 55, risk_level: 'Medium', location: 'BTM Layout' },
    { lat: 13.0100, lng: 77.5500, geohash: 'tdr1a', predicted_demand: 38, risk_level: 'Low', location: 'Yeshwanthpur' },
    { lat: 12.9650, lng: 77.7100, geohash: 'tdr1b', predicted_demand: 96, risk_level: 'Critical', location: 'Marathahalli' },
    { lat: 12.9165, lng: 77.6229, geohash: 'tdr1c', predicted_demand: 70, risk_level: 'High', location: 'Bannerghatta Rd' },
    { lat: 13.0550, lng: 77.5950, geohash: 'tdr1d', predicted_demand: 42, risk_level: 'Low', location: 'Yelahanka' },
  ];

  const data = heatmapData.length > 0 ? heatmapData : demoData;

  const getRadius = (demand) => {
    if (demand >= 90) return 18;
    if (demand >= 70) return 14;
    if (demand >= 50) return 10;
    return 7;
  };

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border border-white/10">
      <MapContainer
        center={BENGALURU_CENTER}
        zoom={12}
        style={{ height: '100%', width: '100%', background: '#0a0f1e' }}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          subdomains="abcd"
          maxZoom={19}
        />
        {data.map((point, i) => {
          const color = riskColorMap[point.risk_level] || '#06b6d4';
          return (
            <CircleMarker
              key={i}
              center={[point.lat, point.lng]}
              radius={getRadius(point.predicted_demand)}
              pathOptions={{
                color,
                fillColor: color,
                fillOpacity: 0.7,
                weight: 1.5,
                opacity: 0.9,
              }}
            >
              <Popup className="dark-popup">
                <div style={{ background: '#0d1526', color: '#fff', padding: '8px', borderRadius: '8px', minWidth: '180px' }}>
                  <p style={{ color: '#06b6d4', fontWeight: 700, marginBottom: 4 }}>
                    📍 {point.location || point.geohash}
                  </p>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginBottom: 2 }}>
                    Geohash: <code>{point.geohash}</code>
                  </p>
                  <p style={{ fontSize: 12, marginBottom: 2 }}>
                    Demand: <strong style={{ color }}>{point.predicted_demand}</strong>
                  </p>
                  <p style={{ fontSize: 12 }}>
                    Risk:{' '}
                    <span style={{ color, fontWeight: 600 }}>{point.risk_level}</span>
                  </p>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
      <MapLegend />
    </div>
  );
}
