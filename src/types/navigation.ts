import { Trip } from './trip';

export type RootStackParamList = {
  Home: undefined;
  CreateTrip: undefined;
  ActiveTrip: {
    tripId?: string;
  } | undefined;
  TripChat: undefined;
};

export type ActiveTripRouteParams = {
  trip?: Trip;
};
