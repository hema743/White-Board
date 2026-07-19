import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-3 bg-white text-center dark:bg-[#0B0E14]">
      <p className="font-display text-6xl font-bold text-primary">404</p>
      <p className="text-gray-500 dark:text-gray-400">This page doesn't exist.</p>
      <Link to="/" className="btn-primary mt-4">
        Go home
      </Link>
    </div>
  );
}
