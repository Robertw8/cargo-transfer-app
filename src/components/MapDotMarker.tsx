import { StyleSheet, View } from 'react-native';

type MapDotMarkerProps = {
  color: string;
  size?: number;
};

export function MapDotMarker({ color, size = 22 }: MapDotMarkerProps) {
  return (
    <View style={[styles.outer, { height: size + 10, width: size + 10 }]}>
      <View style={[styles.dot, { backgroundColor: color, height: size, width: size, borderRadius: size / 2 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  dot: {
    borderColor: '#ffffff',
    borderWidth: 3,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.25,
    shadowRadius: 3
  },
  outer: {
    alignItems: 'center',
    justifyContent: 'center'
  }
});
