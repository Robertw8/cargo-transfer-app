import {
  CompleteTripRequest,
  CompleteTripResponse,
  CreateTripRequest,
  CreateTripResponse,
  PublicTripResponse,
  UpdateDriverLocationRequest,
  UpdateDriverLocationResponse
} from '../types/trip';

const API_BASE_URL = 'http://localhost:3000';

type ApiOptions = {
  method?: 'GET' | 'POST' | 'PATCH';
  body?: unknown;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, options: ApiOptions = {}): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json'
      },
      body: options.body ? JSON.stringify(options.body) : undefined
    });
  } catch {
    throw new ApiError('No internet connection. Check your network and try again.');
  }

  let payload: unknown = null;

  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      typeof payload === 'object' &&
      payload !== null &&
      'message' in payload &&
      typeof payload.message === 'string'
        ? payload.message
        : getStatusMessage(response.status);

    throw new ApiError(message, response.status);
  }

  return payload as T;
}

function getStatusMessage(status: number): string {
  if (status === 400) {
    return 'Invalid trip details.';
  }

  if (status === 404) {
    return 'Trip was not found or is no longer available.';
  }

  if (status === 409) {
    return 'Trip is already completed.';
  }

  if (status >= 500) {
    return 'Backend error. Try again shortly.';
  }

  return 'Request failed. Try again.';
}

export const api = {
  createTrip(payload: CreateTripRequest): Promise<CreateTripResponse> {
    return request<CreateTripResponse>('/trips', {
      method: 'POST',
      body: payload
    });
  },

  updateDriverLocation(
    tripId: string,
    payload: UpdateDriverLocationRequest
  ): Promise<UpdateDriverLocationResponse> {
    return request<UpdateDriverLocationResponse>(`/trips/${tripId}/location`, {
      method: 'PATCH',
      body: payload
    });
  },

  completeTrip(tripId: string, payload: CompleteTripRequest): Promise<CompleteTripResponse> {
    return request<CompleteTripResponse>(`/trips/${tripId}/complete`, {
      method: 'PATCH',
      body: payload
    });
  },

  getPublicTrip(publicToken: string): Promise<PublicTripResponse> {
    return request<PublicTripResponse>(`/public/trips/${publicToken}`);
  }
};
