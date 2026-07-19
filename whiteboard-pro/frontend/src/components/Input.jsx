export default function Input({ label, error, icon: Icon, className = '', ...props }) {
  return (
    <label className="block">
      {label && (
        <span className="mb-1.5 block text-sm font-medium text-ink/80 dark:text-gray-300">{label}</span>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
        )}
        <input
          className={`input-field ${Icon ? 'pl-10' : ''} ${error ? '!border-red-400 !ring-red-100' : ''} ${className}`}
          {...props}
        />
      </div>
      {error && <span className="mt-1 block text-xs text-red-500">{error}</span>}
    </label>
  );
}
