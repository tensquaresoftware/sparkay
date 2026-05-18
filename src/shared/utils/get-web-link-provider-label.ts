export type WebLinkProviderId =
  | 'youtube'
  | 'spotify'
  | 'soundcloud'
  | 'bandcamp'
  | 'deezer'
  | 'vimeo'
  | 'dailymotion'
  | 'apple-music'
  | 'tidal'
  | 'mixcloud'
  | 'discogs'
  | 'google'
  | 'hostname';

export type WebLinkProviderLabel = {
  id: WebLinkProviderId;
  displayLabel: string;
};

type ProviderRule = {
  id: WebLinkProviderId;
  label: string;
  hosts: readonly string[];
  hostSuffixes?: readonly string[];
};

const PROVIDER_RULES: readonly ProviderRule[] = [
  {
    id: 'youtube',
    label: 'YouTube',
    hosts: ['youtube.com', 'youtu.be', 'm.youtube.com', 'music.youtube.com'],
  },
  {
    id: 'spotify',
    label: 'Spotify',
    hosts: ['spotify.com', 'open.spotify.com'],
  },
  {
    id: 'soundcloud',
    label: 'SoundCloud',
    hosts: ['soundcloud.com', 'on.soundcloud.com'],
  },
  {
    id: 'bandcamp',
    label: 'Bandcamp',
    hosts: ['bandcamp.com'],
    hostSuffixes: ['.bandcamp.com'],
  },
  {
    id: 'deezer',
    label: 'Deezer',
    hosts: ['deezer.com', 'www.deezer.com'],
  },
  { id: 'vimeo', label: 'Vimeo', hosts: ['vimeo.com', 'player.vimeo.com'] },
  { id: 'dailymotion', label: 'Dailymotion', hosts: ['dailymotion.com', 'www.dailymotion.com'] },
  {
    id: 'apple-music',
    label: 'Apple Music',
    hosts: ['music.apple.com'],
  },
  { id: 'tidal', label: 'Tidal', hosts: ['tidal.com', 'listen.tidal.com'] },
  { id: 'mixcloud', label: 'Mixcloud', hosts: ['mixcloud.com', 'www.mixcloud.com'] },
  { id: 'discogs', label: 'Discogs', hosts: ['discogs.com', 'www.discogs.com'] },
  {
    id: 'google',
    label: 'Google',
    hosts: ['google.com'],
    hostSuffixes: ['.google.com'],
  },
];

function normalizeHostname(hostname: string) {
  return hostname.trim().toLowerCase().replace(/^www\./, '');
}

function matchesRule(host: string, rule: ProviderRule) {
  if (rule.hosts.includes(host)) {
    return true;
  }
  return rule.hostSuffixes?.some((suffix) => host.endsWith(suffix)) ?? false;
}

/**
 * Human-readable provider label from a stored http(s) URL (read-only detail UI).
 */
export function getWebLinkProviderLabel(url: string): WebLinkProviderLabel | null {
  const trimmed = url.trim();
  if (!trimmed) {
    return null;
  }

  let host: string;
  try {
    host = normalizeHostname(new URL(trimmed).hostname);
  } catch {
    return null;
  }

  for (const rule of PROVIDER_RULES) {
    if (matchesRule(host, rule)) {
      return { id: rule.id, displayLabel: rule.label };
    }
  }

  return { id: 'hostname', displayLabel: host };
}
