import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PenTool, Users, Zap, Shapes, MessageSquare, ArrowRight } from 'lucide-react';

const features = [
  { icon: Users, title: 'Real-time collaboration', desc: 'See every cursor, shape, and edit the instant it happens.' },
  { icon: Shapes, title: 'Full drawing toolkit', desc: 'Pen, shapes, sticky notes, text, and an infinite canvas.' },
  { icon: MessageSquare, title: 'Built-in chat & comments', desc: 'Discuss ideas without leaving the board.' },
  { icon: Zap, title: 'Fast & reliable', desc: 'Powered by Socket.IO for instant sync across your team.' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#0B0E14]">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-glow">
            <PenTool size={18} />
          </div>
          <span className="font-display text-lg font-bold">WhiteBoard Pro</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-ghost">Log in</Link>
          <Link to="/register" className="btn-primary">Get started</Link>
        </div>
      </nav>

      <section className="mx-auto max-w-4xl px-6 pb-20 pt-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="mb-5 inline-block rounded-full bg-accent px-4 py-1.5 text-xs font-semibold text-primary-700 dark:bg-primary/15 dark:text-primary-300">
            Real-time collaborative whiteboarding
          </span>
          <h1 className="font-display text-4xl font-bold leading-tight text-ink dark:text-white sm:text-5xl">
            Every idea, drawn <span className="text-primary">together</span>.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-gray-500 dark:text-gray-400">
            An infinite canvas for teams — draw, brainstorm, and ship ideas together, live, from anywhere.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Link to="/register" className="btn-primary text-base">
              Start whiteboarding <ArrowRight size={17} />
            </Link>
            <Link to="/login" className="btn-secondary text-base">
              I have an account
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="card relative mx-auto mt-16 aspect-video max-w-3xl overflow-hidden p-0"
        >
          <div className="absolute inset-0 bg-[linear-gradient(135deg,#EEF2FF_0%,#FFFFFF_60%)] dark:bg-[linear-gradient(135deg,#161b26_0%,#0B0E14_60%)]" />
          <div className="relative flex h-full items-center justify-center">
            <div className="grid grid-cols-3 gap-4 p-8">
              {['#4F46E5', '#FDBA74', '#10B981', '#EF4444', '#6366F1', '#F59E0B'].map((c, i) => (
                <motion.div
                  key={i}
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.15 }}
                  className="h-16 w-24 rounded-xl shadow-soft sm:h-20 sm:w-32"
                  style={{ backgroundColor: c, opacity: 0.85 }}
                />
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-24">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="card p-5"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary dark:bg-primary/15">
                <f.icon size={19} />
              </div>
              <p className="font-semibold">{f.title}</p>
              <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
