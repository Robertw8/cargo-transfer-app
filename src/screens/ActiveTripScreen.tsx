import * as Clipboard from 'expo-clipboard';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { Alert, Share, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline, Region } from 'react-native-maps';
import { ErrorBanner } from '../components/ErrorBanner';
import { InfoRow } from '../components/InfoRow';
import { MapDotMarker } from '../components/MapDotMarker';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { locationService } from '../services/locationService';
import { useAppStore } from '../store/useAppStore';
import { RootStackParamList } from '../types/navigation';
import { formatDistance, formatEta, isStaleUpdate } from '../utils/format';
import { getReadableError } from '../utils/errors';

type Props = NativeStackScreenProps<RootStackParamList, 'ActiveTrip'>;

export function ActiveTripScreen({ navigation }: Props) {
  const activeTrip = useAppStore((state) => state.activeTrip);
  const error = useAppStore((state) => state.error);
  const isTracking = useAppStore((state) => state.isTracking);
  const loading = useAppStore((state) => state.loading);
  const updateDriverLocation = useAppStore((state) => state.updateDriverLocation);
  const completeTrip = useAppStore((state) => state.completeTrip);
  const stopTracking = useAppStore((state) => state.stopTracking);

  useEffect(() => {
    async function ensurePermissionAndSendFirstUpdate() {
      const permission = await locationService.requestPermission();

      if (!permission.granted) {
        useAppStore.getState().setError(permission.error ?? 'Location permission denied.');
        stopTracking();
        return;
      }

      await updateDriverLocation();
    }

    if (activeTrip?.status === 'active' && isTracking) {
      void ensurePermissionAndSendFirstUpdate();
      const intervalId = setInterval(() => {
        void updateDriverLocation();
      }, 7000);

      return () => clearInterval(intervalId);
    }

    return undefined;
  }, [activeTrip?.id, activeTrip?.status, isTracking, stopTracking, updateDriverLocation]);

  if (!activeTrip) {
    return (
      <Screen>
        <View style={styles.empty}>
          <Text style={styles.title}>No active trip</Text>
          <PrimaryButton label="Create Trip" onPress={() => navigation.replace('CreateTrip')} />
        </View>
      </Screen>
    );
  }

  const trip = activeTrip;

  const driverCoordinate = trip.driverLocation
    ? {
        latitude: trip.driverLocation.lat,
        longitude: trip.driverLocation.lng
      }
    : null;

  const meetingCoordinate = {
    latitude: trip.meetingPoint.lat,
    longitude: trip.meetingPoint.lng
  };

  const region: Region = driverCoordinate
    ? {
        latitude: (driverCoordinate.latitude + meetingCoordinate.latitude) / 2,
        longitude: (driverCoordinate.longitude + meetingCoordinate.longitude) / 2,
        latitudeDelta: Math.max(Math.abs(driverCoordinate.latitude - meetingCoordinate.latitude) * 2.4, 0.02),
        longitudeDelta: Math.max(Math.abs(driverCoordinate.longitude - meetingCoordinate.longitude) * 2.4, 0.02)
      }
    : {
        latitude: meetingCoordinate.latitude,
        longitude: meetingCoordinate.longitude,
        latitudeDelta: 0.03,
        longitudeDelta: 0.03
      };

  const showStaleWarning = trip.status === 'active' && isStaleUpdate(trip.updatedAt);

  async function handleCopyLink() {
    await Clipboard.setStringAsync(trip.trackingUrl);
    Alert.alert('Tracking link copied');
  }

  async function handleShareLink() {
    await Share.share({
      message: `Track my cargo transfer trip: ${trip.trackingUrl}`,
      url: trip.trackingUrl
    });
  }

  async function handleCompleteTrip() {
    try {
      await completeTrip();
      stopTracking();
      Alert.alert('Trip completed', 'Location tracking has stopped.', [
        {
          text: 'OK',
          onPress: () => navigation.popToTop()
        }
      ]);
    } catch (error) {
      Alert.alert('Could not complete trip', getReadableError(error, 'Failed to complete trip.'));
    }
  }

  return (
    <Screen>
      <View style={styles.container}>
        <MapView style={styles.map} region={region} showsUserLocation>
          {driverCoordinate ? (
            <Marker coordinate={driverCoordinate} title="Driver" tracksViewChanges={false}>
              <MapDotMarker color="#2563eb" size={18} />
            </Marker>
          ) : null}
          <Marker coordinate={meetingCoordinate} title="Meeting point" tracksViewChanges={false}>
            <MapDotMarker color="#0f766e" />
          </Marker>
          {driverCoordinate ? <Polyline coordinates={[driverCoordinate, meetingCoordinate]} strokeColor="#111827" strokeWidth={3} /> : null}
        </MapView>

        <View style={styles.panel}>
          <View style={styles.statusRow}>
            <Text style={styles.title}>{formatEta(trip.etaMinutes)}</Text>
            <View style={[styles.badge, trip.status === 'completed' && styles.completedBadge]}>
              <Text style={styles.badgeText}>{trip.status.toUpperCase()}</Text>
            </View>
          </View>

          <View style={styles.metrics}>
            <InfoRow label="Distance" value={formatDistance(trip.distanceMeters)} />
            <InfoRow label="Tracking" value={isTracking ? 'Updating live' : 'Stopped'} />
          </View>

          {showStaleWarning ? <Text style={styles.warning}>Location is not updating. Keep the app open and check your connection.</Text> : null}
          <ErrorBanner message={error} />

          <View style={styles.linkBox}>
            <Text style={styles.linkLabel}>Public tracking link</Text>
            <Text selectable numberOfLines={2} style={styles.link}>
              {trip.trackingUrl}
            </Text>
          </View>

          <View style={styles.buttonGrid}>
            <PrimaryButton label="Copy Link" variant="secondary" onPress={handleCopyLink} />
            <PrimaryButton label="Share Link" variant="secondary" onPress={handleShareLink} />
          </View>
          <PrimaryButton label="Chat with Client" variant="secondary" onPress={() => navigation.navigate('TripChat')} />
          <PrimaryButton label="Complete Trip" variant="danger" loading={loading.completeTrip} disabled={trip.status !== 'active'} onPress={handleCompleteTrip} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: '#d1fae5',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  badgeText: {
    color: '#065f46',
    fontSize: 12,
    fontWeight: '800'
  },
  buttonGrid: {
    flexDirection: 'row',
    gap: 10
  },
  completedBadge: {
    backgroundColor: '#e5e7eb'
  },
  container: {
    flex: 1
  },
  empty: {
    flex: 1,
    gap: 16,
    justifyContent: 'center',
    padding: 20
  },
  link: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '600'
  },
  linkBox: {
    backgroundColor: '#f9fafb',
    borderColor: '#e5e7eb',
    borderRadius: 8,
    borderWidth: 1,
    gap: 6,
    padding: 12
  },
  linkLabel: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase'
  },
  map: {
    flex: 1
  },
  metrics: {
    flexDirection: 'row',
    gap: 22
  },
  panel: {
    backgroundColor: '#ffffff',
    borderTopColor: '#e5e7eb',
    borderTopWidth: 1,
    gap: 12,
    padding: 16
  },
  statusRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between'
  },
  title: {
    color: '#111827',
    flex: 1,
    fontSize: 20,
    fontWeight: '800'
  },
  warning: {
    backgroundColor: '#fef3c7',
    borderColor: '#f59e0b',
    borderRadius: 8,
    borderWidth: 1,
    color: '#92400e',
    fontSize: 14,
    fontWeight: '700',
    padding: 10
  }
});
