import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-[#111216] px-4 text-center">
      <p className="font-mono text-xs tracking-widest text-[#9CA3AF] uppercase">
        [ARCHIVE_EMPTY]
      </p>
      <h2 className="font-mono text-5xl font-bold tracking-tight text-white">
        404
      </h2>
      <p className="font-mono text-sm text-[#9CA3AF]">
        ERR_PAGE_NOT_FOUND — Halaman yang kamu cari tidak ada dalam arsip sistem.
      </p>
      <Link
        href="/"
        className="mt-2 border border-[#14B8A6] px-6 py-2 font-mono text-xs tracking-widest text-[#14B8A6] uppercase transition-colors hover:bg-[#14B8A6] hover:text-black"
      >
        [ RETURN_TO_COMMAND_CENTER ]
      </Link>
    </div>
  );
}
