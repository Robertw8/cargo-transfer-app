import { useEffect, useRef, useState } from 'react';
import { Socket } from 'socket.io-client';
import { getPublicChatMessages } from '../services/chatApi';
import { markReadAsClient, sendClientMessage, sendClientTyping } from '../services/chatSocketService';
import { useChatStore } from '../store/chatStore';
import { useTripStore } from '../store/tripStore';
import { isTripActive } from '../utils/isTripActive';

export function ChatDrawer({ socket }: { socket: Socket | null }) {
  const publicToken = useTripStore((state) => state.publicToken);
  const trip = useTripStore((state) => state.trip);
  const { messages, isOpen, isLoading, error, isDriverTyping, setOpen, setMessages, setLoading, setError } = useChatStore();
  const [text, setText] = useState('');
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const typingRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen || !publicToken) return;
    setLoading(true);
    getPublicChatMessages({ publicToken })
      .then(setMessages)
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load chat.'))
      .finally(() => setLoading(false));
    socket && markReadAsClient(socket, publicToken);
  }, [isOpen, publicToken, setError, setLoading, setMessages, socket]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isDriverTyping]);

  if (!isOpen) return null;

  const closed = !isTripActive(trip);
  const canSend = text.trim().length > 0 && text.trim().length <= 1000 && !closed && socket;

  function handleTyping(value: string) {
    setText(value);
    if (!socket || !publicToken) return;
    sendClientTyping(socket, publicToken, true);
    if (typingRef.current) window.clearTimeout(typingRef.current);
    typingRef.current = window.setTimeout(() => sendClientTyping(socket, publicToken, false), 900);
  }

  function handleSend() {
    if (!canSend || !publicToken || !socket) return;
    sendClientMessage(socket, publicToken, text.trim());
    sendClientTyping(socket, publicToken, false);
    setText('');
  }

  return (
    <aside className="chat-drawer">
      <header className="chat-header">
        <div>
          <strong>Chat with driver</strong>
          <span>{closed ? 'Chat is closed because this trip is no longer active.' : 'Messages are live'}</span>
        </div>
        <button onClick={() => setOpen(false)}>Close</button>
      </header>
      <div ref={bodyRef} className="chat-body">
        {isLoading ? <div className="muted">Loading chat...</div> : null}
        {error ? <div className="warning">{error}</div> : null}
        {messages.map((message) => (
          <div key={message.id} className={`chat-row ${message.senderType}`}>
            <div className="chat-bubble">
              <p>{message.text}</p>
              <time>{new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}{message.senderType === 'client' ? (message.readByDriver ? ' · read' : ' · sent') : ''}</time>
            </div>
          </div>
        ))}
        {isDriverTyping ? <div className="muted typing">Driver is typing...</div> : null}
      </div>
      <footer className="chat-composer">
        <textarea value={text} onChange={(event) => handleTyping(event.target.value)} disabled={closed} maxLength={1000} placeholder={closed ? 'Chat is closed' : 'Message driver'} />
        <button disabled={!canSend} onClick={handleSend}>Send</button>
      </footer>
    </aside>
  );
}
