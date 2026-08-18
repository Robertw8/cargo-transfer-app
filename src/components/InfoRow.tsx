import { StyleSheet, Text, View } from 'react-native';

type InfoRowProps = {
  label: string;
  value: string;
};

export function InfoRow({ label, value }: InfoRowProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    color: '#6b7280',
    fontSize: 13,
    fontWeight: '600'
  },
  row: {
    gap: 4
  },
  value: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '700'
  }
});
