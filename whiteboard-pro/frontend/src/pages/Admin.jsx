import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, LayoutGrid, Shapes, MessageSquare, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../layouts/AppLayout';
import Avatar from '../components/Avatar';
import { adminService } from '../services/services';

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [tab, setTab] = useState('rooms');

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      const [statsData, usersData, roomsData] = await Promise.all([
        adminService.getDashboard(),
        adminService.listUsers(),
        adminService.listRooms(),
      ]);
      setStats(statsData);
      setUsers(usersData);
      setRooms(roomsData);
    } catch (err) {
      toast.error('Failed to load admin data');
    }
  };

  const handleDeleteRoom = async (id) => {
    if (!confirm('Delete this room permanently? This cannot be undone.')) return;
    try {
      await adminService.deleteRoom(id);
      setRooms((r) => r.filter((room) => room._id !== id));
      toast.success('Room deleted');
    } catch (err) {
      toast.error('Failed to delete room');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm('Delete this user permanently?')) return;
    try {
      await adminService.deleteUser(id);
      setUsers((u) => u.filter((usr) => usr.id !== id));
      toast.success('User deleted');
    } catch (err) {
      toast.error('Failed to delete user');
    }
  };

  const statCards = [
    { label: 'Total users', value: stats?.userCount, icon: Users },
    { label: 'Total rooms', value: stats?.roomCount, icon: LayoutGrid },
    { label: 'Shapes drawn', value: stats?.shapeCount, icon: Shapes },
    { label: 'Messages sent', value: stats?.messageCount, icon: MessageSquare },
  ];

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl px-8 py-10">
        <h1 className="font-display text-2xl font-bold">Admin dashboard</h1>
        <p className="mt-1 text-gray-500 dark:text-gray-400">Manage users and rooms across WhiteBoard Pro.</p>

        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {statCards.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card p-5"
            >
              <s.icon size={18} className="text-primary" />
              <p className="mt-3 font-display text-2xl font-bold">{s.value ?? '—'}</p>
              <p className="text-xs text-gray-400">{s.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 flex gap-2">
          {['rooms', 'users'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-xl px-4 py-2 text-sm font-medium capitalize transition-colors ${
                tab === t ? 'bg-primary text-white' : 'text-gray-500 hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="card mt-4 overflow-hidden">
          {tab === 'rooms' ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-gray-400 dark:border-white/5">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Code</th>
                  <th className="px-5 py-3">Owner</th>
                  <th className="px-5 py-3">Members</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {rooms.map((room) => (
                  <tr key={room._id} className="border-b border-border last:border-0 dark:border-white/5">
                    <td className="px-5 py-3 font-medium">{room.name}</td>
                    <td className="px-5 py-3 font-mono text-xs">{room.code}</td>
                    <td className="px-5 py-3 text-gray-500">{room.owner?.name || '—'}</td>
                    <td className="px-5 py-3 text-gray-500">{room.members?.length || 0}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => handleDeleteRoom(room._id)}
                        className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-gray-400 dark:border-white/5">
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-border last:border-0 dark:border-white/5">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar user={u} size={26} />
                        <span className="font-medium">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{u.email}</td>
                    <td className="px-5 py-3 capitalize text-gray-500">{u.role}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
