export function isIOSDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const isAppleMobile = /iPad|iPhone|iPod/.test(ua);
  const isIPadOSOrDesktopMode =
    (/Macintosh/.test(ua) || navigator.platform === "MacIntel") &&
    navigator.maxTouchPoints > 1;
  return isAppleMobile || isIPadOSOrDesktopMode;
}

export function isInAppBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /LinkedInApp|FBAN|FBAV|FB_IAB|Instagram|Line\/|Snapchat|MicroMessenger/i.test(ua);
}

let iosBlobUrlCache: string | null = null;
let iosBlobPromise: Promise<string | null> | null = null;

export function prefetchIosCvBlobUrl(url: string): Promise<string | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (!isIOSDevice() || isInAppBrowser()) return Promise.resolve(null);
  if (iosBlobUrlCache) return Promise.resolve(iosBlobUrlCache);
  if (iosBlobPromise) return iosBlobPromise;

  iosBlobPromise = fetch(url, { cache: "no-cache" })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.arrayBuffer();
    })
    .then((buffer) => {
      const blob = new Blob([buffer], { type: "application/octet-stream" });
      iosBlobUrlCache = URL.createObjectURL(blob);
      return iosBlobUrlCache;
    })
    .catch(() => {
      iosBlobPromise = null;
      return null;
    });

  return iosBlobPromise;
}

export async function downloadCvFile(
  url: string,
  filename = "Mohamed_Bayoumy_Flutter_Engineer.pdf",
): Promise<void> {
  try {
    const response = await fetch(url, { cache: "no-cache" });
    if (!response.ok) {
      throw new Error(`CV download failed with status ${response.status}`);
    }

    const buffer = await response.arrayBuffer();
    const blob = new Blob([buffer], { type: "application/octet-stream" });
    const blobUrl = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = filename;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();

    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 15000);
  } catch {
    const fallback = document.createElement("a");
    fallback.href = url;
    fallback.download = filename;
    fallback.style.display = "none";
    document.body.appendChild(fallback);
    fallback.click();
    fallback.remove();
  }
}
