"use client";

import {
  Butterfly, FacebookLogo, Globe, InstagramLogo, PinterestLogo, PlayCircle, RedditLogo, SnapchatLogo,
  SoundcloudLogo, TiktokLogo, TumblrLogo, TwitchLogo, XLogo, YoutubeLogo, type Icon,
} from "@phosphor-icons/react";

const ICONS: Partial<Record<string, Icon>> = {
  youtube: YoutubeLogo,
  facebook: FacebookLogo,
  instagram: InstagramLogo,
  tiktok: TiktokLogo,
  soundcloud: SoundcloudLogo,
  twitter: XLogo,
  reddit: RedditLogo,
  pinterest: PinterestLogo,
  snapchat: SnapchatLogo,
  tumblr: TumblrLogo,
  twitch: TwitchLogo,
  bsky: Butterfly,
};

/** Ikon platform hanya sebagai penanda link, selalu monokrom mengikuti warna teks. */
export function PlatformIcon({ id, size = 20, className }: { id: string | null; size?: number; className?: string }) {
  const Comp = (id && ICONS[id]) || (id ? PlayCircle : Globe);
  return <Comp size={size} aria-hidden="true" className={className} />;
}
