import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';
import { ErrorBanner } from '../components/ErrorBanner';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { useAppStore } from '../store/useAppStore';
import { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const driverId = useAppStore((state) => state.driverId);
  const activeTrip = useAppStore((state) => state.activeTrip);
  const loading = useAppStore((state) => state.loading.initialize);
  const error = useAppStore((state) => state.error);

  return (
    <Screen>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Driver workspace</Text>
          <Text style={styles.subtitle}>Create a trip, share the tracking link, and keep the client updated while the app is open.</Text>
        </View>

        <ErrorBanner message={error} />

        <View style={styles.card}>
          <Text style={styles.cardLabel}>Driver ID</Text>
          <Text selectable style={styles.driverId}>
            {driverId ?? 'Preparing driver...'}
          </Text>
        </View>

        <View style={styles.actions}>
          {activeTrip?.status === 'active' ? (
            <PrimaryButton label="Continue Active Trip" onPress={() => navigation.navigate('ActiveTrip')} />
          ) : (
            <PrimaryButton label="Create Trip" loading={loading} disabled={!driverId} onPress={() => navigation.navigate('CreateTrip')} />
          )}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: {
    marginTop: 'auto'
  },
  card: {
    backgroundColor: '#ffffff',
    borderColor: '#e5e7eb',
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
    padding: 16
  },
  cardLabel: {
    color: '#6b7280',
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase'
  },
  container: {
    flex: 1,
    gap: 20,
    padding: 20
  },
  driverId: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '700'
  },
  header: {
    gap: 8
  },
  subtitle: {
    color: '#4b5563',
    fontSize: 16,
    lineHeight: 23
  },
  title: {
    color: '#111827',
    fontSize: 30,
    fontWeight: '800'
  }
});
