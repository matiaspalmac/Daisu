import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Daisu',
    short_name: 'Daisu',
    description: 'Practica idiomas conversando',
    start_url: '/chat',
    display: 'standalone',
    background_color: '#fff8f0',
    theme_color: '#6c4de6',
    icons: [{ src: '/brand/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}
