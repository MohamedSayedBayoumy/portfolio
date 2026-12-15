export const DRIVE_CV_VIEW_URL =
  "https://drive.google.com/file/d/1K8i69zwu6PUs6w_r2dNVfkMccHIy5KxL/view";

export function isIOSDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  if (/iPad|iPhone|iPod/i.test(ua)) {
    return true;
  }
  return (
    (/Macintosh/i.test(ua) || navigator.platform === "MacIntel") &&
    navigator.maxTouchPoints > 1
  );
}

export function isInAppBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /LinkedInApp|FBAN|FBAV|FB_IAB|Instagram|Line\/|Snapchat|MicroMessenger/i.test(ua);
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
