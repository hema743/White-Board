import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Smile, X } from 'lucide-react';
import Avatar from './Avatar';
import useRoomStore from '../store/useRoomStore';
import { emitChatMessage, emitTyping } from '../hooks/useSocketRoom';
import { useAuth } from '../context/AuthContext';

const QUICK_EMOJIS = ['👍', '🎉', '❤️', '😂', '👀', '🔥'];

export default function ChatPanel({ open, onClose }) {
  const { user } = useAuth();
  const { messages, typingUsers } = useRoomStore();
  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    emitChatMessage(undefined, text);
    setText('');
    emitTyping(false);
  };

  const handleTyping = (val) => {
    setText(val);
    emitTyping(true);
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => emitTyping(false), 1500);
  };

  const otherTyping = typingUsers.filter((u) => u.id !== user?.id);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ x: 320, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 320, opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="glass absolute right-0 top-0 z-20 flex h-full w-80 flex-col border-l border-border dark:border-white/5"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3.5 dark:border-white/5">
            <p className="font-semibold">Room chat</p>
            <button onClick={onClose} className="rounded-lg p-1 text-gray-400 hover:bg-black/5 dark:hover:bg-white/10">
              <X size={16} />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.length === 0 && (
              <p className="mt-10 text-center text-sm text-gray-400">No messages yet. Say hi 👋</p>
            )}
            {messages.map((m) => {
              const isMe = m.sender?._id === user?.id || m.sender?.id === user?.id;
              return (
                <div key={m._id} className={`flex gap-2 ${isMe ? 'flex-row-reverse' : ''}`}>
                  <Avatar user={m.sender} size={26} />
                  <div className={`max-w-[75%] ${isMe ? 'items-end' : ''} flex flex-col`}>
                    <div
                      className={`rounded-2xl px-3 py-2 text-sm ${
                        isMe
                          ? 'rounded-tr-sm bg-primary text-white'
                          : 'rounded-tl-sm bg-gray-100 text-ink dark:bg-white/10 dark:text-gray-100'
                      }`}
                    >
                      {m.text}
                    </div>
                    <span className="mt-1 text-[10px] text-gray-400">
                      {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          {otherTyping.length > 0 && (
            <p className="px-4 pb-1 text-xs italic text-gray-400">
              {otherTyping.map((u) => u.name).join(', ')} typing…
            </p>
          )}

          <form onSubmit={handleSend} className="relative flex items-center gap-2 border-t border-border p-3 dark:border-white/5">
            {showEmoji && (
              <div className="absolute bottom-full left-3 mb-2 flex gap-1 rounded-xl border border-border bg-white p-2 shadow-card dark:border-white/10 dark:bg-[#12161f]">
                {QUICK_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => {
                      setText((t) => t + em);
                      setShowEmoji(false);
                    }}
                    className="text-lg hover:scale-125 transition-transform"
                  >
                    {em}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowEmoji((v) => !v)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-400 hover:bg-black/5 dark:hover:bg-white/10"
            >
              <Smile size={17} />
            </button>
            <input
              value={text}
              onChange={(e) => handleTyping(e.target.value)}
              placeholder="Type a message…"
              className="input-field flex-1 !py-2 text-sm"
            />
            <button
              type="submit"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-white hover:bg-primary-700"
            >
              <Send size={14} />
            </button>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
