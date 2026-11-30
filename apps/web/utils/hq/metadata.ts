import type { Metadata } from 'next';

/** Head of every private /hq page: its title, and noindex. */
export function hqMetadata(title: string): Metadata {
  return {
    description: 'HQ',
    robots: { follow: true, index: false },
    title: `${title} · HQ`,
  };
}
