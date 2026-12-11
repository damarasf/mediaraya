export const PLATFORMS = {
  youtube: { label: "YouTube", hosts: ["youtube.com", "youtu.be", "youtube-nocookie.com"] },
  facebook: { label: "Facebook", hosts: ["facebook.com", "fb.watch", "fb.com"] },
  instagram: { label: "Instagram", hosts: ["instagram.com", "ddinstagram.com"] },
  tiktok: { label: "TikTok", hosts: ["tiktok.com"] },
  soundcloud: { label: "SoundCloud", hosts: ["soundcloud.com", "soundcloud.app.goo.gl"] },
  twitter: { label: "X (Twitter)", hosts: ["x.com", "twitter.com", "vxtwitter.com", "fixvx.com"] },
  reddit: { label: "Reddit", hosts: ["reddit.com", "redd.it"] },
  vimeo: { label: "Vimeo", hosts: ["vimeo.com"] },
  pinterest: { label: "Pinterest", hosts: ["pinterest.com", "pin.it"] },
  bilibili: { label: "Bilibili", hosts: ["bilibili.com", "bilibili.tv", "b23.tv"] },
  bsky: { label: "Bluesky", hosts: ["bsky.app"] },
  dailymotion: { label: "Dailymotion", hosts: ["dailymotion.com", "dai.ly"] },
  loom: { label: "Loom", hosts: ["loom.com"] },
  ok: { label: "OK.ru", hosts: ["ok.ru"] },
  newgrounds: { label: "Newgrounds", hosts: ["newgrounds.com"] },
  rutube: { label: "Rutube", hosts: ["rutube.ru"] },
  snapchat: { label: "Snapchat", hosts: ["snapchat.com"] },
  streamable: { label: "Streamable", hosts: ["streamable.com"] },
  tumblr: { label: "Tumblr", hosts: ["tumblr.com"] },
  twitch: { label: "Twitch", hosts: ["twitch.tv"] },
  vk: { label: "VK", hosts: ["vk.com", "vkvideo.ru", "vk.ru"] },
} as const satisfies Record<string, { label: string; hosts: readonly string[] }>;

export type PlatformId = keyof typeof PLATFORMS;

/** Deteksi platform dari hostname (termasuk subdomain), hanya untuk penanda UI. */
export function detectPlatform(input: string): PlatformId | null {
  let host: string;
  try {
    host = new URL(input).hostname.toLowerCase();
  } catch {
    return null;
  }
  for (const [id, { hosts }] of Object.entries(PLATFORMS)) {
    if (hosts.some((h) => host === h || host.endsWith(`.${h}`))) return id as PlatformId;
  }
  return null;
}

export function platformLabel(id: string): string {
  return id in PLATFORMS ? PLATFORMS[id as PlatformId].label : id;
}
