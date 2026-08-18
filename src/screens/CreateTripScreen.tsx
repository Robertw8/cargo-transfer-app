import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import { ErrorBanner } from '../components/ErrorBanner';
import { MapDotMarker } from '../components/MapDotMarker';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { locationService } from '../services/locationService';
import { useAppStore } from '../store/useAppStore';
import { RootStackParamList } from '../types/navigation';
import { LocationCoordinates } from '../types/trip';
import { getReadableError } from '../utils/errors';

const DEFAULT_REGION: Region = {
  latitude: 52.2297,
  longitude: 21.0122,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05
};

type Props = NativeStackScreenProps<RootStackParamList, 'CreateTrip'>;

export function CreateTripScreen({ navigation }: Props) {
  const createTrip = useAppStore((state) => state.createTrip);
  const currentLocation = useAppStore((state) => state.currentLocation);
  const setCurrentLocation = useAppStore((state) => state.setCurrentLocation);
  const loading = useAppStore((state) => state.loading.createTrip);
  const storeError = useAppStore((state) => state.error);
  const [meetingPoint, setMeetingPoint] = useState<LocationCoordinates | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [region, setRegion] = useState<Region>(DEFAULT_REGION);
  const mapRef = useRef<MapView | null>(null);

  useEffect(() => {
    async function prepareLocation() {
      const permission = await locationService.requestPermission();

      if (!permission.granted) {
        setLocalError(permission.error ?? 'Location permission denied.');
        return;
      }

      try {
        const location = await locationService.getCurrentLocation();
        setCurrentLocation(location);
        focusMapOnLocation(location);
      } catch (error) {
        setLocalError(getReadableError(error, 'Could not read current location.'));
      }
    }

    void prepareLocation();
  }, [setCurrentLocation]);

  async function handleUseCurrentLocation() {
    setLocalError(null);

    const permission = await locationService.requestPermission();

    if (!permission.granted) {
      setLocalError(permission.error ?? 'Location permission denied.');
      return;
    }

    try {
      const location = await locationService.getCurrentLocation();
      setMeetingPoint(location);
      setCurrentLocation(location);
      focusMapOnLocation(location);
    } catch (error) {
      setLocalError(getReadableError(error, 'Could not read current location.'));
    }
  }

  function focusMapOnLocation(location: LocationCoordinates) {
    const nextRegion = toRegion(location);
    setRegion(nextRegion);
    requestAnimationFrame(() => {
      mapRef.current?.animateToRegion(nextRegion, 350);
    });
  }

  async function handleCreateTrip() {
    if (!meetingPoint) {
      setLocalError('Select a meeting point on the map first.');
      return;
    }

    try {
      await createTrip(meetingPoint);
      navigation.replace('ActiveTrip');
    } catch (error) {
      Alert.alert('Trip not created', getReadableError(error, 'Failed to create trip.'));
    }
  }

  return (
    <Screen>
      <View style={styles.container}>
        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={DEFAULT_REGION}
          region={region}
          showsUserLocation
          showsMyLocationButton
          onPress={(event) => {
            const selectedPoint = {
              lat: event.nativeEvent.coordinate.latitude,
              lng: event.nativeEvent.coordinate.longitude
            };
            setLocalError(null);
            setMeetingPoint(selectedPoint);
          }}
        >
          {currentLocation ? (
            <Marker coordinate={{ latitude: currentLocation.lat, longitude: currentLocation.lng }} title="Current location" tracksViewChanges={false}>
              <MapDotMarker color="#2563eb" size={18} />
            </Marker>
          ) : null}
          {meetingPoint ? (
            <Marker coordinate={{ latitude: meetingPoint.lat, longitude: meetingPoint.lng }} title="Meeting point" tracksViewChanges={false}>
              <MapDotMarker color="#0f766e" />
            </Marker>
          ) : null}
        </MapView>

        <View style={styles.panel}>
          <Text style={styles.title}>Meeting point</Text>
          <Text style={styles.helper}>{meetingPoint ? 'Meeting point selected.' : 'Tap the map or use your current location.'}</Text>
          <ErrorBanner message={localError ?? storeError} />
          <View style={styles.buttons}>
            <PrimaryButton label="Use Current Location" variant="secondary" onPress={handleUseCurrentLocation} />
            <PrimaryButton label="Create Trip" loading={loading} disabled={!meetingPoint} onPress={handleCreateTrip} />
          </View>
        </View>
      </View>
    </Screen>
  );
}

function toRegion(location: LocationCoordinates): Region {
  return {
    latitude: location.lat,
    longitude: location.lng,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01
  };
}

const styles = StyleSheet.create({
  buttons: {
    gap: 10
  },
  container: {
    flex: 1
  },
  helper: {
    color: '#4b5563',
    fontSize: 15
  },
  map: {
    flex: 1
  },
  panel: {
    backgroundColor: '#ffffff',
    borderTopColor: '#e5e7eb',
    borderTopWidth: 1,
    gap: 12,
    padding: 16
  },
  title: {
    color: '#111827',
    fontSize: 20,
    fontWeight: '800'
  }
});
