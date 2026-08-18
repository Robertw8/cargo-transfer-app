import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActiveTripScreen } from '../screens/ActiveTripScreen';
import { CreateTripScreen } from '../screens/CreateTripScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { TripChatScreen } from '../screens/TripChatScreen';
import { RootStackParamList } from '../types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerBackTitle: 'Back',
          headerShadowVisible: false,
          headerStyle: {
            backgroundColor: '#f9fafb'
          },
          headerTitleStyle: {
            color: '#111827',
            fontWeight: '800'
          }
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Cargo Transfer' }} />
        <Stack.Screen name="CreateTrip" component={CreateTripScreen} options={{ title: 'Create Trip' }} />
        <Stack.Screen name="ActiveTrip" component={ActiveTripScreen} options={{ title: 'Active Trip' }} />
        <Stack.Screen name="TripChat" component={TripChatScreen} options={{ title: 'Trip Chat' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
