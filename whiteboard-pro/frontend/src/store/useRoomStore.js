import { create } from 'zustand';

const useRoomStore = create((set, get) => ({
  room: null,
  onlineUsers: [],
  messages: [],
  comments: [],
  activity: [],
  typingUsers: [],
  unreadCount: 0,

  setRoom: (room) => set({ room }),
  setOnlineUsers: (onlineUsers) => set({ onlineUsers }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) =>
    set((s) => ({ messages: [...s.messages, message] })),
  incrementUnread: () => set((s) => ({ unreadCount: s.unreadCount + 1 })),
  clearUnread: () => set({ unreadCount: 0 }),
  setComments: (comments) => set({ comments }),
  addComment: (comment) => set((s) => ({ comments: [comment, ...s.comments] })),
  updateComment: (id, patch) =>
    set((s) => ({
      comments: s.comments.map((c) => (c._id === id ? { ...c, ...patch } : c)),
    })),
  setActivity: (activity) => set({ activity }),
  addActivity: (entry) => set((s) => ({ activity: [entry, ...s.activity] })),
  setTypingUser: (user, isTyping) =>
    set((s) => {
      const filtered = s.typingUsers.filter((u) => u.id !== user.id);
      return { typingUsers: isTyping ? [...filtered, user] : filtered };
    }),
  reset: () =>
    set({
      room: null,
      onlineUsers: [],
      messages: [],
      comments: [],
      activity: [],
      typingUsers: [],
      unreadCount: 0,
    }),
}));

export default useRoomStore;
