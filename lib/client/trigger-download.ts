/**
 * Mulai unduhan tanpa melewati server Mediaraya.
 * - Tunnel cobalt mengirim Content-Disposition: attachment, jadi tab ini tetap terbuka.
 * - Redirect ke CDN lain dibuka di tab baru agar halaman tidak hilang.
 */
export function triggerDownload(url: string, filename: string, opts: { newTab?: boolean } = {}): void {
  const a = document.createElement("a");
  a.href = url;
  if (filename) a.download = filename;
  a.rel = "noopener noreferrer";
  if (opts.newTab) a.target = "_blank";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
}
