"use client";

import { useEffect } from "react";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("[SIGNAL_LOST]", error);
  }, [error]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-[#111216] px-4 text-center">
      <p className="font-mono text-xs tracking-widest text-[#9CA3AF] uppercase">
        [SIGNAL_LOST]
      </p>
      <h2 className="font-mono text-2xl font-bold tracking-tight text-white">
        ERR_UNEXPECTED_FAILURE
      </h2>
      <p className="max-w-sm font-mono text-sm text-[#9CA3AF]">
        {error.message || "Terjadi kesalahan sistem yang tidak terduga."}
      </p>
      <button
        onClick={reset}
        className="mt-2 border border-[#14B8A6] px-6 py-2 font-mono text-xs tracking-widest text-[#14B8A6] uppercase transition-colors hover:bg-[#14B8A6] hover:text-black"
      >
        [ RE_ESTABLISH_SIGNAL ]
      </button>
    </div>
  );
}
