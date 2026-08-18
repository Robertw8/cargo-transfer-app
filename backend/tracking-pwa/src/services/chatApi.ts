import { ChatMessage } from '../types/chat';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export async function getPublicChatMessages(params: {
  publicToken: string;
  limit?: number;
  before?: string;
}): Promise<ChatMessage[]> {
  const search = new URLSearchParams({
    limit: String(params.limit ?? 50)
  });
  if (params.before) search.set('before', params.before);

  const response = await fetch(
    `${API_BASE_URL}/public/trips/${encodeURIComponent(params.publicToken)}/messages?${search.toString()}`
  );
  if (!response.ok) throw new Error('Failed to load chat history.');
  const payload = (await response.json()) as { messages: ChatMessage[] };
  return payload.messages;
}
