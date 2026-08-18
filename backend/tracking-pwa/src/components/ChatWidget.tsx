import { useChatStore } from '../store/chatStore';

export function ChatWidget() {
  const setOpen = useChatStore((state) => state.setOpen);
  return <button className="chat-widget" onClick={() => setOpen(true)}>Chat with driver</button>;
}
