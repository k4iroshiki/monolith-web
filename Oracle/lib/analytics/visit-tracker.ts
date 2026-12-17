// =============================================================================
// Oracle — Visit Tracker (analytics beacon)
// =============================================================================
// Beacon ringan ke Server: satu hit per kombinasi situs+pathname per sesi
// browser. Tanpa dependency, tanpa render output, gagal diam-diam bila Server
// tidak terjangkau. File ini sengaja generik terhadap nilai `site` supaya bisa
// disalin apa adanya ke Aether saat situs kedua dibangun.

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

const SESSION_STORAGE_PREFIX = "krs-visit-tracked";

export type TrackableSite = "ORACLE" | "AETHER";

export function trackVisit(site: TrackableSite, pathname: string): void {
  if (typeof window === "undefined") return;

  try {
    const sessionKey = `${SESSION_STORAGE_PREFIX}:${site}:${pathname}`;
    // Ditandai sebelum kirim: beacon yang gagal tidak diulang dalam sesi
    // yang sama, supaya gangguan jaringan tidak menumpuk retry saat navigasi.
    if (window.sessionStorage.getItem(sessionKey) !== null) return;
    window.sessionStorage.setItem(sessionKey, "1");

    const url = `${API_URL}/analytics/visit`;
    const body = JSON.stringify({ site, path: pathname });

    if (typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon(url, blob)) return;
    }

    void fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // sessionStorage bisa tidak tersedia (mode privat ketat) — abaikan.
  }
}
