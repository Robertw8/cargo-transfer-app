import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
  style?: ViewStyle;
};

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  style
}: PrimaryButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[variant],
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style
      ]}
    >
      {loading ? <ActivityIndicator color={variant === 'secondary' ? '#111827' : '#ffffff'} /> : <Text style={[styles.label, variant === 'secondary' && styles.secondaryLabel]}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: 8,
    justifyContent: 'center',
    minHeight: 54,
    paddingHorizontal: 18,
    paddingVertical: 14
  },
  danger: {
    backgroundColor: '#dc2626'
  },
  disabled: {
    opacity: 0.55
  },
  label: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700'
  },
  pressed: {
    opacity: 0.85
  },
  primary: {
    backgroundColor: '#0f766e'
  },
  secondary: {
    backgroundColor: '#e5e7eb'
  },
  secondaryLabel: {
    color: '#111827'
  }
});
