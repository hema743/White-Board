import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, LogIn, Copy, Clock, Lock, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../layouts/AppLayout';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Button from '../components/Button';
import { authService, roomService } from '../services/services';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recentRooms, setRecentRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);

  const [createForm, setCreateForm] = useState({ name: '', password: '' });
  const [joinForm, setJoinForm] = useState({ code: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadRooms();
  }, []);

  const loadRooms = async () => {
    setLoadingRooms(true);
    try {
      const rooms = await authService.getRecentRooms();
      setRecentRooms(rooms);
    } catch (err) {
      // silent — recent rooms is a nice-to-have widget
    } finally {
      setLoadingRooms(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const room = await roomService.createRoom(createForm);
      toast.success('Room created!');
      navigate(`/room/${room.code}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create room');
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const room = await roomService.joinRoom({ ...joinForm, code: joinForm.code.toUpperCase() });
      navigate(`/room/${room.code}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not join room');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl px-8 py-10">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex items-center justify-between"
        >
          <div>
            <h1 className="font-display text-2xl font-bold">Hey {user?.name?.split(' ')[0]} 👋</h1>
            <p className="mt-1 text-gray-500 dark:text-gray-400">Jump back into a board or start something new.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" icon={LogIn} onClick={() => setJoinOpen(true)}>
              Join room
            </Button>
            <Button icon={Plus} onClick={() => setCreateOpen(true)}>
              New room
            </Button>
          </div>
        </motion.div>

        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-400">Recent rooms</h2>

        {loadingRooms ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 animate-pulse rounded-2xl bg-gray-100 dark:bg-white/5" />
            ))}
          </div>
        ) : recentRooms.length === 0 ? (
          <div className="card flex flex-col items-center justify-center gap-3 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary dark:bg-primary/15">
              <Plus size={22} />
            </div>
            <p className="font-medium">No rooms yet</p>
            <p className="max-w-xs text-sm text-gray-500">Create your first board and invite your team to start drawing together.</p>
            <Button className="mt-2" icon={Plus} onClick={() => setCreateOpen(true)}>
              Create a room
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recentRooms.map(({ room, joinedAt }, idx) => (
              <motion.button
                key={room._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                onClick={() => navigate(`/room/${room.code}`)}
                className="card group relative flex flex-col justify-between p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-card"
              >
                <div
                  className="mb-4 h-16 w-full rounded-xl border border-border dark:border-white/10"
                  style={{ background: room.background || '#FFFFFF' }}
                />
                <div>
                  <p className="truncate font-semibold">{room.name}</p>
                  <div className="mt-1.5 flex items-center gap-1.5 text-xs text-gray-400">
                    <Clock size={12} />
                    {new Date(joinedAt).toLocaleDateString()}
                    <span className="mx-1">·</span>
                    <span className="font-mono">{room.code}</span>
                  </div>
                </div>
                <ArrowRight
                  size={16}
                  className="absolute right-4 top-4 text-gray-300 opacity-0 transition-opacity group-hover:opacity-100"
                />
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {/* Create Room Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create a new room">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Room name"
            placeholder="Q3 Product Brainstorm"
            value={createForm.name}
            onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
            required
          />
          <Input
            label="Password (optional)"
            type="password"
            icon={Lock}
            placeholder="Leave blank for an open room"
            value={createForm.password}
            onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
          />
          <Button type="submit" loading={submitting} className="w-full">
            Create room
          </Button>
        </form>
      </Modal>

      {/* Join Room Modal */}
      <Modal open={joinOpen} onClose={() => setJoinOpen(false)} title="Join a room">
        <form onSubmit={handleJoin} className="space-y-4">
          <Input
            label="Room code"
            placeholder="e.g. K3F9QZ2A"
            value={joinForm.code}
            onChange={(e) => setJoinForm({ ...joinForm, code: e.target.value })}
            required
            className="font-mono uppercase tracking-wider"
          />
          <Input
            label="Password (if required)"
            type="password"
            icon={Lock}
            placeholder="Optional"
            value={joinForm.password}
            onChange={(e) => setJoinForm({ ...joinForm, password: e.target.value })}
          />
          <Button type="submit" loading={submitting} className="w-full">
            Join room
          </Button>
        </form>
      </Modal>
    </AppLayout>
  );
}
