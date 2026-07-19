import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Link2, Download, MessageSquare, Users, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import Avatar from './Avatar';
import Button from './Button';
import useRoomStore from '../store/useRoomStore';
import useBoardStore from '../store/useBoardStore';

export default function RoomTopBar({ room, stageRef, onToggleChat, chatOpen, unreadCount }) {
  const navigate = useNavigate();
  const { onlineUsers } = useRoomStore();
  const [exportOpen, setExportOpen] = useState(false);

  const handleCopyLink = () => {
    const link = `${window.location.origin}/room/${room.code}`;
    navigator.clipboard.writeText(link);
    toast.success('Room link copied to clipboard');
  };

  const handleExport = (format) => {
    setExportOpen(false);
    const stage = stageRef.current;
    if (!stage) return;

    if (format === 'json') {
      const shapes = useBoardStore.getState().shapes;
      const blob = new Blob([JSON.stringify({ room: room.name, shapes }, null, 2)], {
        type: 'application/json',
      });
      downloadBlob(blob, `${room.name.replace(/\s+/g, '-')}.json`);
      return;
    }

    const mimeType = format === 'jpeg' ? 'image/jpeg' : 'image/png';
    const dataUrl = stage.toDataURL({ mimeType, quality: 1, pixelRatio: 2 });
    const link = document.createElement('a');
    link.download = `${room.name.replace(/\s+/g, '-')}.${format === 'jpeg' ? 'jpg' : 'png'}`;
    link.href = dataUrl;
    link.click();
    toast.success(`Exported as ${format.toUpperCase()}`);
  };

  const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass flex items-center justify-between gap-4 border-b border-border px-5 py-3 dark:border-white/5"
    >
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-black/5 hover:text-ink dark:hover:bg-white/10 dark:hover:text-white"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <p className="text-sm font-semibold leading-none">{room.name}</p>
          <p className="mt-0.5 font-mono text-xs text-gray-400">{room.code}</p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Presence stack */}
        <div className="flex -space-x-2.5">
          {onlineUsers.slice(0, 5).map((u) => (
            <div key={u.socketId} title={u.name}>
              <Avatar user={u} size={30} ring />
            </div>
          ))}
          {onlineUsers.length > 5 && (
            <div className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-gray-200 text-xs font-semibold ring-2 ring-white dark:bg-white/10 dark:ring-[#12161f]">
              +{onlineUsers.length - 5}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-accent px-2.5 py-1 text-xs font-medium text-primary-700 dark:bg-primary/15 dark:text-primary-300">
          <Users size={12} />
          {onlineUsers.length} online
        </div>

        <Button variant="secondary" icon={Link2} onClick={handleCopyLink}>
          Share
        </Button>

        <div className="relative">
          <Button variant="ghost" icon={Download} onClick={() => setExportOpen((v) => !v)}>
            Export
            <ChevronDown size={14} />
          </Button>
          {exportOpen && (
            <div className="absolute right-0 top-full z-30 mt-2 w-36 overflow-hidden rounded-xl border border-border bg-white py-1 shadow-card dark:border-white/10 dark:bg-[#12161f]">
              {['png', 'jpeg', 'json'].map((f) => (
                <button
                  key={f}
                  onClick={() => handleExport(f)}
                  className="block w-full px-4 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/5"
                >
                  Export as {f.toUpperCase()}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={onToggleChat}
          className={`relative flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
            chatOpen ? 'bg-primary text-white' : 'text-ink/60 hover:bg-black/5 dark:text-gray-300 dark:hover:bg-white/10'
          }`}
        >
          <MessageSquare size={17} />
          {unreadCount > 0 && !chatOpen && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-secondary-dark px-1 text-[10px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </button>
      </div>
    </motion.div>
  );
}
