import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { PageLoader } from '../components/Loader';
import CanvasBoard from '../components/CanvasBoard';
import Toolbar from '../components/Toolbar';
import RoomTopBar from '../components/RoomTopBar';
import ChatPanel from '../components/ChatPanel';
import { roomService } from '../services/services';
import useBoardStore from '../store/useBoardStore';
import useRoomStore from '../store/useRoomStore';
import { useSocketRoom, emitShapeDelete, disconnectSocket } from '../hooks/useSocketRoom';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';

export default function RoomPage() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [containerSize, setContainerSize] = useState({ width: window.innerWidth, height: window.innerHeight - 57 });
  const stageRef = useRef(null);
  const containerRef = useRef(null);

  const { room, unreadCount, clearUnread, setMessages, setComments, setActivity } = useRoomStore();
  const { selectedIds, undo, redo, duplicateShapes, deleteShapes, setTool } = useBoardStore();

  useSocketRoom(room ? code.toUpperCase() : null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await roomService.getRoom(code.toUpperCase());
        if (!mounted) return;
        useRoomStore.getState().setRoom(data.room);
        useBoardStore.getState().setShapesFromServer(data.shapes || []);
        useBoardStore.getState().setBackground(data.room.background || '#FFFFFF');

        const [messages, comments, activity] = await Promise.all([
          roomService.getMessages(code.toUpperCase()).catch(() => []),
          roomService.getComments(code.toUpperCase()).catch(() => []),
          roomService.getActivity(code.toUpperCase()).catch(() => []),
        ]);
        setMessages(messages);
        setComments(comments);
        setActivity(activity);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Room not found');
        navigate('/dashboard');
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
      disconnectSocket();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  useEffect(() => {
    const handleResize = () => {
      setContainerSize({ width: window.innerWidth, height: window.innerHeight - 57 });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleDelete = useCallback(() => {
    if (selectedIds.length === 0) return;
    selectedIds.forEach((id) => emitShapeDelete(code.toUpperCase(), id));
    deleteShapes(selectedIds);
  }, [selectedIds, code, deleteShapes]);

  const handleDuplicate = useCallback(() => {
    if (selectedIds.length === 0) return;
    duplicateShapes(selectedIds);
  }, [selectedIds, duplicateShapes]);

  useKeyboardShortcuts(
    {
      undo,
      redo,
      delete: handleDelete,
      duplicate: handleDuplicate,
      selectTool: setTool,
      escape: () => useBoardStore.getState().setSelectedIds([]),
    },
    [selectedIds]
  );

  const handleToggleChat = () => {
    setChatOpen((v) => !v);
    if (!chatOpen) clearUnread();
  };

  if (loading || !room) return <PageLoader />;

  return (
    <div className="flex h-screen flex-col bg-gray-50 dark:bg-[#0B0E14]">
      <RoomTopBar
        room={room}
        stageRef={stageRef}
        onToggleChat={handleToggleChat}
        chatOpen={chatOpen}
        unreadCount={unreadCount}
      />
      <div ref={containerRef} className="relative flex-1 overflow-hidden">
        <Toolbar roomCode={code.toUpperCase()} />
        <CanvasBoard roomCode={code.toUpperCase()} stageRef={stageRef} containerSize={containerSize} />
        <ChatPanel open={chatOpen} onClose={() => setChatOpen(false)} />
      </div>
    </div>
  );
}
