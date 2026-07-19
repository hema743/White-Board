export function Spinner({ size = 20 }) {
  return (
    <span
      style={{ width: size, height: size }}
      className="inline-block rounded-full border-2 border-primary/20 border-t-primary animate-spin"
    />
  );
}

export function PageLoader() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-white dark:bg-[#0B0E14]">
      <div className="flex flex-col items-center gap-3">
        <Spinner size={32} />
        <p className="text-sm text-gray-400">Loading WhiteBoard Pro…</p>
      </div>
    </div>
  );
}
