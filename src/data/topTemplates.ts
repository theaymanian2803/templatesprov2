/*
  Static hero showcase manifest — a snapshot of current catalog templates used
  as the instant-paint fallback before the live templates query resolves.
  Refresh manually whenever the catalog's top sellers change.
*/

export interface TopTemplate {
  id: string
  title: string
  image_url: string
  price: number
  category: string
  rating: number
}

export const topTemplates: TopTemplate[] = [
  {
    id: 'bf470d34-08fd-4000-b9db-02241764624f',
    title: 'Adam Flowers — Catalog & Admin CMS',
    image_url:
      'https://pub-3fe2b2a234a04507951dc3d5646b7a33.r2.dev/38i2pt3hnde-1797289366563.webp',
    price: 49,
    category: 'E-commerce',
    rating: 0,
  },
  {
    id: '824c5bc8-6b8b-40df-9d3c-a06a628366b5',
    title: 'Agafay Adrenaline — Catalog & Admin CMS',
    image_url:
      'https://pub-3fe2b2a234a04507951dc3d5646b7a33.r2.dev/trybai3xwos-1797289516630.webp',
    price: 49,
    category: 'E-commerce',
    rating: 0,
  },
  {
    id: '46c833a2-48a8-44a2-9835-b8f9d31c8ae7',
    title: 'Aluminium Sadik — Store & Admin Dashboard',
    image_url:
      'https://pub-3fe2b2a234a04507951dc3d5646b7a33.r2.dev/t7i7au90pz-1797290936745.webp',
    price: 49,
    category: 'E-commerce',
    rating: 0,
  },
  {
    id: 'ec6cff34-6a92-4581-9331-ea74151897e9',
    title: 'Atlas Herbarium — Catalog & Admin CMS',
    image_url:
      'https://pub-3fe2b2a234a04507951dc3d5646b7a33.r2.dev/3lozqg0hg2g-1797288885737.webp',
    price: 49,
    category: 'E-commerce',
    rating: 0,
  },
]
