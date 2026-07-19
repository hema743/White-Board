export default function Avatar({ user, size = 32, ring = false }) {
  const initials = (user?.name || '?')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const style = { width: size, height: size, fontSize: size * 0.38 };

  if (user?.avatar) {
    return (
      <img
        src={user.avatar}
        alt={user.name}
        style={style}
        className={`rounded-full object-cover ${ring ? 'ring-2 ring-white dark:ring-[#12161f]' : ''}`}
      />
    );
  }

  return (
    <div
      style={{ ...style, backgroundColor: user?.color || '#4F46E5' }}
      className={`flex items-center justify-center rounded-full font-semibold text-white ${ring ? 'ring-2 ring-white dark:ring-[#12161f]' : ''}`}
    >
      {initials}
    </div>
  );
}
