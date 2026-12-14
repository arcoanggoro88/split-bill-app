import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Splitz — Split Bill & Expense Splitter',
    short_name: 'Splitz',
    description:
      'Fast, frictionless split bill and group expense splitter in Indonesian Rupiah.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    prefer_related_applications: false,
    orientation: 'portrait',
    background_color: '#FAF8F6',
    theme_color: '#EA580C',
    icons: [
      {
        src: '/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}
