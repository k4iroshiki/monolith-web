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
        Error
      </p>
      <h2 className="font-mono text-2xl font-bold tracking-tight text-white">
        Something went wrong
      </h2>
      <p className="max-w-sm font-mono text-sm text-[#9CA3AF]">
        {error.message || "An unexpected error occurred."}
      </p>
      <button
        onClick={reset}
        className="mt-2 border border-[#FD8A34] px-6 py-2 font-mono text-xs tracking-widest text-[#FD8A34] uppercase transition-colors hover:bg-[#FD8A34] hover:text-black"
      >
        Try Again
      </button>
    </div>
  );
}
