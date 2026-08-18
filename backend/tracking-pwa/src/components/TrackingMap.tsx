import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import { PublicTrip } from '../types/trip';

const meetingIcon = L.divIcon({
  className: 'map-marker meeting-marker',
  html: '<span></span>',
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const driverIcon = L.divIcon({
  className: 'map-marker driver-marker',
  html: '<span></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11]
});

export function TrackingMap({ trip }: { trip: PublicTrip }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const meetingMarkerRef = useRef<L.Marker | null>(null);
  const driverMarkerRef = useRef<L.Marker | null>(null);
  const lineRef = useRef<L.Polyline | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    mapRef.current = L.map(containerRef.current, { zoomControl: false }).setView([trip.meetingLat, trip.meetingLng], 14);
    L.control.zoom({ position: 'bottomleft' }).addTo(mapRef.current);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(mapRef.current);
  }, [trip.meetingLat, trip.meetingLng]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const meeting = L.latLng(trip.meetingLat, trip.meetingLng);
    if (!meetingMarkerRef.current) {
      meetingMarkerRef.current = L.marker(meeting, { title: 'Meeting point', icon: meetingIcon }).addTo(map);
    } else {
      meetingMarkerRef.current.setLatLng(meeting);
    }

    if (trip.driverLat !== null && trip.driverLng !== null) {
      const driver = L.latLng(trip.driverLat, trip.driverLng);
      if (!driverMarkerRef.current) {
        driverMarkerRef.current = L.marker(driver, { title: 'Driver', icon: driverIcon }).addTo(map);
      } else {
        driverMarkerRef.current.setLatLng(driver);
      }
      if (!lineRef.current) {
        lineRef.current = L.polyline([driver, meeting], { color: '#111827', weight: 3 }).addTo(map);
      } else {
        lineRef.current.setLatLngs([driver, meeting]);
      }
      map.fitBounds(L.latLngBounds([driver, meeting]).pad(0.25), { animate: true });
    } else {
      map.setView(meeting, 14);
    }
  }, [trip]);

  return <div ref={containerRef} className="map" />;
}
