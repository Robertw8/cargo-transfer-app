import { StyleSheet, Text, View } from 'react-native';

type ErrorBannerProps = {
  message: string | null;
};

export function ErrorBanner({ message }: ErrorBannerProps) {
  if (!message) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fee2e2',
    borderColor: '#fca5a5',
    borderRadius: 8,
    borderWidth: 1,
    padding: 12
  },
  text: {
    color: '#991b1b',
    fontSize: 14,
    fontWeight: '600'
  }
});
