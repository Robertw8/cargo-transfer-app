import { useEffect, useMemo, useRef } from 'react';
import { Socket } from 'socket.io-client';
import { ChatDrawer } from '../components/ChatDrawer';
import { ChatWidget } from '../components/ChatWidget';
import { DriverStatusCard } from '../components/DriverStatusCard';
import { EtaCard } from '../components/EtaCard';
import { InstallPromptBanner } from '../components/InstallPromptBanner';
import { LoadingScreen } from '../components/LoadingScreen';
import { TrackingMap } from '../components/TrackingMap';
import { TripClosedBanner } from '../components/TripClosedBanner';
import { getPublicTrip } from '../services/tripApi';
import {
  connectTripSocket,
  disconnectTripSocket,
  joinTrip,
  onLocationUpdated,
  onTripCancelled,
  onTripCompleted,
  onTripExpired,
  onTripSnapshot
} from '../services/tripSocketService';
import { joinChatAsClient, markReadAsClient, onChatError, onNewMessage, onReadUpdated, onTyping } from '../services/chatSocketService';
import { useChatStore } from '../store/chatStore';
import { useTripStore } from '../store/tripStore';
import { PublicTrip } from '../types/trip';
import { InvalidTripPage } from './InvalidTripPage';
import { OfflinePage } from './OfflinePage';

export function TrackPage({ publicToken }: { publicToken: string }) {
  const socketRef = useRef<Socket | null>(null);
  const pollingRef = useRef<number | null>(null);
  const tripStore = useTripStore();
  const chatStore = useChatStore();
  const trip = useTripStore((state) => state.trip);
  const isLoading = useTripStore((state) => state.isLoading);
  const error = useTripStore((state) => state.error);
  const isOfflineSnapshot = useTripStore((state) => state.isOfflineSnapshot);

  const googleMapsUrl = useMemo(() => {
    if (!trip) return '#';
    return `https://www.google.com/maps/search/?api=1&query=${trip.meetingLat},${trip.meetingLng}`;
  }, [trip]);

  useEffect(() => {
    tripStore.setPublicToken(publicToken);

    async function loadInitialTrip() {
      tripStore.setLoading(true);
      try {
        const data = await getPublicTrip(publicToken);
        tripStore.setTrip(data);
        localStorage.setItem(`trip:${publicToken}`, JSON.stringify(data));
      } catch (err) {
        const cached = localStorage.getItem(`trip:${publicToken}`);
        if (!navigator.onLine && cached) {
          tripStore.setTrip(JSON.parse(cached) as PublicTrip, { offline: true });
        } else {
          tripStore.setError(err instanceof Error ? err.message : 'Failed to load trip.');
        }
      } finally {
        tripStore.setLoading(false);
      }
    }

    function startPolling() {
      if (pollingRef.current) return;
      tripStore.setConnectionStatus('polling');
      pollingRef.current = window.setInterval(() => {
        getPublicTrip(publicToken).then((data) => {
          tripStore.setTrip(data);
          localStorage.setItem(`trip:${publicToken}`, JSON.stringify(data));
        }).catch(() => tripStore.setConnectionStatus('offline'));
      }, 10_000);
    }

    function stopPolling() {
      if (pollingRef.current) {
        window.clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
    }

    void loadInitialTrip();
    const socket = connectTripSocket();
    socketRef.current = socket;

    socket.on('connect', () => {
      stopPolling();
      tripStore.setConnectionStatus('connected');
      joinTrip(socket, publicToken);
      joinChatAsClient(socket, publicToken);
    });
    socket.io.on('reconnect_attempt', () => tripStore.setConnectionStatus('reconnecting'));
    socket.on('disconnect', startPolling);
    socket.on('connect_error', startPolling);
    onTripSnapshot(socket, (data) => {
      tripStore.setTrip(data);
      localStorage.setItem(`trip:${publicToken}`, JSON.stringify(data));
    });
    onLocationUpdated(socket, tripStore.updateTrip);
    onTripCompleted(socket, tripStore.updateTrip);
    onTripCancelled(socket, tripStore.updateTrip);
    onTripExpired(socket, tripStore.updateTrip);
    onNewMessage(socket, (message) => {
      chatStore.addMessage(message);
      if (message.senderType === 'driver') markReadAsClient(socket, publicToken);
    });
    onTyping(socket, (typing) => {
      if (typing.senderType === 'driver') chatStore.setDriverTyping(typing.isTyping);
    });
    onReadUpdated(socket, (read) => chatStore.updateReadStatus(read.tripId, read.readByDriver, read.readByClient));
    onChatError(socket, (payload) => chatStore.setError(payload.message));

    return () => {
      stopPolling();
      disconnectTripSocket(socket);
    };
  }, [publicToken]);

  if (isLoading) return <LoadingScreen />;
  if (error === 'TRIP_NOT_FOUND') return <InvalidTripPage />;
  if (!trip && !navigator.onLine) return <OfflinePage />;
  if (!trip) return <InvalidTripPage />;

  return (
    <main className="track-page">
      <TrackingMap trip={trip} />
      <section className="bottom-card">
        <InstallPromptBanner />
        {isOfflineSnapshot ? <div className="warning">Offline data may be outdated.</div> : null}
        <TripClosedBanner trip={trip} />
        <EtaCard trip={trip} />
        <DriverStatusCard trip={trip} />
        <div className="actions">
          <a className="secondary-action" href={googleMapsUrl} target="_blank" rel="noreferrer">Open meeting point</a>
          <ChatWidget />
        </div>
      </section>
      <ChatDrawer socket={socketRef.current} />
    </main>
  );
}
