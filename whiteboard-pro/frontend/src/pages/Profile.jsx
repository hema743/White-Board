import { useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../layouts/AppLayout';
import Input from '../components/Input';
import Button from '../components/Button';
import Avatar from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/services';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await authService.updateProfile(name);
      updateUser(updated);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const updated = await authService.updateAvatar(file);
      updateUser(updated);
      toast.success('Avatar updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not upload avatar');
    } finally {
      setUploading(false);
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl px-8 py-10">
        <h1 className="font-display text-2xl font-bold">Your profile</h1>
        <p className="mt-1 text-gray-500 dark:text-gray-400">Update your name and avatar.</p>

        <div className="card mt-8 p-6">
          <div className="mb-6 flex items-center gap-5">
            <div className="relative">
              <Avatar user={user} size={72} />
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-white shadow-soft transition-transform hover:scale-105"
              >
                <Camera size={13} />
              </button>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleAvatarChange} />
            </div>
            <div>
              <p className="font-semibold">{user?.name}</p>
              <p className="text-sm text-gray-400">{user?.email}</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
            <Input label="Email" value={user?.email} disabled className="opacity-60" />
            <Button type="submit" loading={saving}>
              Save changes
            </Button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
