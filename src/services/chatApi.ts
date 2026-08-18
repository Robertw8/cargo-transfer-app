import { ChatHistoryResponse } from '../types/chat';

const API_BASE_URL = 'http://localhost:3000';

export const chatApi = {
  async getDriverMessages(params: {
    tripId: string;
    driverId: string;
    driverSecret: string;
    limit?: number;
  }): Promise<ChatHistoryResponse> {
    const searchParams = new URLSearchParams({
      limit: String(params.limit ?? 50)
    });

    const response = await fetch(
      `${API_BASE_URL}/trips/${params.tripId}/messages?${searchParams.toString()}`,
      {
        headers: {
          Accept: 'application/json',
          'x-driver-id': params.driverId,
          'x-driver-secret': params.driverSecret
        }
      }
    );

    if (!response.ok) {
      throw new Error('Failed to load chat history.');
    }

    return (await response.json()) as ChatHistoryResponse;
  }
};
