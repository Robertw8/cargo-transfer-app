import { create } from 'zustand';
import { ChatConnectionStatus, ChatMessage } from '../types/chat';

type ChatState = {
  messages: ChatMessage[];
  connectionStatus: ChatConnectionStatus;
  isOtherSideTyping: boolean;
  loading: boolean;
  error: string | null;
  setMessages: (messages: ChatMessage[]) => void;
  appendMessage: (message: ChatMessage) => void;
  updateReadStatus: (tripId: string, readByDriver: boolean, readByClient: boolean) => void;
  setConnectionStatus: (status: ChatConnectionStatus) => void;
  setOtherSideTyping: (value: boolean) => void;
  setLoading: (value: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
};

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  connectionStatus: 'offline',
  isOtherSideTyping: false,
  loading: false,
  error: null,
  setMessages(messages) {
    set({ messages });
  },
  appendMessage(message) {
    set((state) => {
      if (state.messages.some((item) => item.id === message.id)) {
        return state;
      }

      return {
        messages: [...state.messages, message]
      };
    });
  },
  updateReadStatus(tripId, readByDriver, readByClient) {
    set((state) => ({
      messages: state.messages.map((message) =>
        message.tripId === tripId
          ? {
              ...message,
              readByDriver,
              readByClient
            }
          : message
      )
    }));
  },
  setConnectionStatus(connectionStatus) {
    set({ connectionStatus });
  },
  setOtherSideTyping(isOtherSideTyping) {
    set({ isOtherSideTyping });
  },
  setLoading(loading) {
    set({ loading });
  },
  setError(error) {
    set({ error });
  },
  reset() {
    set({
      messages: [],
      connectionStatus: 'offline',
      isOtherSideTyping: false,
      loading: false,
      error: null
    });
  }
}));
