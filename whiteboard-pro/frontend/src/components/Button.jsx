import { motion } from 'framer-motion';

const variants = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
  danger:
    'inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 text-white font-semibold px-5 py-2.5 shadow-soft transition-all duration-150 hover:bg-red-600 active:scale-[0.98] disabled:opacity-50',
};

export default function Button({
  children,
  variant = 'primary',
  className = '',
  loading = false,
  icon: Icon,
  ...props
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={`${variants[variant]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
      ) : (
        Icon && <Icon size={17} strokeWidth={2.2} />
      )}
      {children}
    </motion.button>
  );
}
