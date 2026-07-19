import { motion } from 'framer-motion';
import { PenTool } from 'lucide-react';

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left: form */}
      <div className="flex items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm"
        >
          <div className="mb-8 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-glow">
              <PenTool size={18} />
            </div>
            <span className="font-display text-lg font-bold">WhiteBoard Pro</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-ink dark:text-white">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </motion.div>
      </div>

      {/* Right: brand panel */}
      <div className="relative hidden overflow-hidden bg-primary lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.15),transparent_50%),radial-gradient(circle_at_80%_70%,rgba(253,186,116,0.25),transparent_45%)]" />
        <div className="relative z-10 flex h-full flex-col justify-between p-14 text-white">
          <div />
          <div>
            <p className="font-display text-3xl font-bold leading-tight">
              Every idea, <br /> drawn together.
            </p>
            <p className="mt-4 max-w-sm text-white/70">
              Real-time cursors, shapes, sticky notes, and chat — one infinite canvas your whole team can build on at once.
            </p>
          </div>
          <div className="flex -space-x-2">
            {['#FDBA74', '#A5B4FC', '#FCA5A5', '#6EE7B7'].map((c, i) => (
              <div
                key={i}
                style={{ backgroundColor: c }}
                className="h-9 w-9 rounded-full ring-2 ring-primary"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
