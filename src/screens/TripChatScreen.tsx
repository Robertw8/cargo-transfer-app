import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { Socket } from 'socket.io-client';
import { ErrorBanner } from '../components/ErrorBanner';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { chatApi } from '../services/chatApi';
import { createDriverChatSocket } from '../services/chatSocketService';
import { useAppStore } from '../store/useAppStore';
import { useChatStore } from '../store/chatStore';
import { ChatMessage } from '../types/chat';
import { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'TripChat'>;

export function TripChatScreen({ navigation }: Props) {
  const driverId = useAppStore((state) => state.driverId);
  const activeTrip = useAppStore((state) => state.activeTrip);
  const messages = useChatStore((state) => state.messages);
  const connectionStatus = useChatStore((state) => state.connectionStatus);
  const isOtherSideTyping = useChatStore((state) => state.isOtherSideTyping);
  const loading = useChatStore((state) => state.loading);
  const error = useChatStore((state) => state.error);
  const chatActions = useChatStore();
  const [text, setText] = useState('');
  const socketRef = useRef<Socket | null>(null);
  const listRef = useRef<FlatList<ChatMessage> | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!activeTrip || !driverId) {
      navigation.replace('ActiveTrip');
      return undefined;
    }

    const payload = {
      tripId: activeTrip.id,
      driverId,
      driverSecret: activeTrip.driverSecret
    };

    async function loadAndConnect() {
      chatActions.reset();
      chatActions.setLoading(true);
      try {
        const history = await chatApi.getDriverMessages(payload);
        chatActions.setMessages(history.messages);
      } catch (error) {
        chatActions.setError(error instanceof Error ? error.message : 'Failed to load chat.');
      } finally {
        chatActions.setLoading(false);
      }

      socketRef.current = createDriverChatSocket(payload, {
        onConnect: () => chatActions.setConnectionStatus('connected'),
        onDisconnect: () => chatActions.setConnectionStatus('offline'),
        onReconnectAttempt: () => chatActions.setConnectionStatus('reconnecting'),
        onMessage: (message) => {
          chatActions.appendMessage(message);
          if (message.senderType === 'client') {
            socketRef.current?.emit('chat:mark_read_as_driver', payload);
          }
          requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
        },
        onReadUpdated: (read) => {
          chatActions.updateReadStatus(read.tripId, read.readByDriver, read.readByClient);
        },
        onTyping: (typing) => {
          if (typing.senderType === 'client') {
            chatActions.setOtherSideTyping(typing.isTyping);
          }
        },
        onError: (message) => chatActions.setError(message)
      });
    }

    void loadAndConnect();

    return () => {
      socketRef.current?.disconnect();
      socketRef.current = null;
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [activeTrip?.id, driverId, navigation]);

  const chatClosed = activeTrip?.status !== 'active';
  const canSend = text.trim().length > 0 && text.trim().length <= 1000 && !chatClosed;

  function handleTyping(value: string) {
    setText(value);

    if (!activeTrip || !driverId) {
      return;
    }

    socketRef.current?.emit('chat:typing', {
      tripId: activeTrip.id,
      driverId,
      driverSecret: activeTrip.driverSecret,
      senderType: 'driver',
      isTyping: true
    });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current?.emit('chat:typing', {
        tripId: activeTrip.id,
        driverId,
        driverSecret: activeTrip.driverSecret,
        senderType: 'driver',
        isTyping: false
      });
    }, 900);
  }

  function handleSend() {
    if (!activeTrip || !driverId || !canSend) {
      return;
    }

    const messageText = text.trim();
    setText('');
    socketRef.current?.emit('chat:send_driver_message', {
      tripId: activeTrip.id,
      driverId,
      driverSecret: activeTrip.driverSecret,
      text: messageText
    });
  }

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
        <View style={styles.statusBar}>
          <Text style={styles.status}>Status: {connectionStatus}</Text>
          {isOtherSideTyping ? <Text style={styles.typing}>Client is typing...</Text> : null}
        </View>
        <ErrorBanner message={error} />
        {chatClosed ? <Text style={styles.closed}>Chat is closed.</Text> : null}
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          renderItem={({ item }) => <MessageBubble message={item} />}
          ListEmptyComponent={<Text style={styles.empty}>{loading ? 'Loading chat...' : 'No messages yet.'}</Text>}
        />
        <View style={styles.composer}>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={handleTyping}
            placeholder={chatClosed ? 'Chat is closed' : 'Message client'}
            editable={!chatClosed}
            maxLength={1000}
            multiline
          />
          <PrimaryButton label="Send" disabled={!canSend} onPress={handleSend} style={styles.sendButton} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isDriver = message.senderType === 'driver';
  return (
    <View style={[styles.bubbleRow, isDriver ? styles.bubbleRowRight : styles.bubbleRowLeft]}>
      <View style={[styles.bubble, isDriver ? styles.driverBubble : styles.clientBubble]}>
        <Text style={[styles.bubbleText, isDriver && styles.driverText]}>{message.text}</Text>
        <Text style={[styles.time, isDriver && styles.driverTime]}>
          {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          {isDriver ? (message.readByClient ? ' · read' : ' · sent') : ''}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    borderRadius: 8,
    maxWidth: '82%',
    padding: 10
  },
  bubbleRow: {
    flexDirection: 'row',
    marginVertical: 4
  },
  bubbleRowLeft: {
    justifyContent: 'flex-start'
  },
  bubbleRowRight: {
    justifyContent: 'flex-end'
  },
  bubbleText: {
    color: '#111827',
    fontSize: 15,
    lineHeight: 21
  },
  clientBubble: {
    backgroundColor: '#e5e7eb'
  },
  closed: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
    fontWeight: '700',
    padding: 10
  },
  composer: {
    alignItems: 'flex-end',
    backgroundColor: '#ffffff',
    borderTopColor: '#e5e7eb',
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 10,
    padding: 12
  },
  container: {
    flex: 1
  },
  driverBubble: {
    backgroundColor: '#0f766e'
  },
  driverText: {
    color: '#ffffff'
  },
  driverTime: {
    color: '#d1fae5'
  },
  empty: {
    color: '#6b7280',
    padding: 20,
    textAlign: 'center'
  },
  input: {
    borderColor: '#d1d5db',
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    fontSize: 16,
    maxHeight: 110,
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  list: {
    flexGrow: 1,
    padding: 12
  },
  sendButton: {
    minHeight: 48,
    minWidth: 84
  },
  status: {
    color: '#4b5563',
    fontWeight: '700'
  },
  statusBar: {
    backgroundColor: '#ffffff',
    borderBottomColor: '#e5e7eb',
    borderBottomWidth: 1,
    gap: 4,
    padding: 12
  },
  time: {
    color: '#6b7280',
    fontSize: 11,
    marginTop: 5
  },
  typing: {
    color: '#0f766e',
    fontWeight: '700'
  }
});
