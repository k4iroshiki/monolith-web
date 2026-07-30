export default function Loading() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#111216]">
      <p className="font-mono text-xs tracking-widest text-[#14B8A6] uppercase animate-pulse">
        [SYSTEM_DECRYPTING]
      </p>
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="block h-1 w-6 bg-[#14B8A6] opacity-40 animate-pulse"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
}
