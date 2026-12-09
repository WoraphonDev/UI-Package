/* Sample items: replace them with your own data (a CMS, a database, an API). */
export const items = [
  { id: 'canvas-tent', title: 'Canvas tent for four', price: 450, rating: 4.8, reviews: 36, location: 'Chiang Mai', badges: ['instant'], photos: ['/photos/one.svg', '/photos/two.svg'] },
  { id: 'trail-bike', title: 'Trail bike, 150cc', price: 600, rating: 4.6, reviews: 112, location: 'Pai', badges: ['Helmet included'], photos: ['/photos/two.svg', '/photos/three.svg'], promoted: true },
  { id: 'film-camera', title: 'Film camera kit', price: 250, rating: 4.9, reviews: 18, location: 'Bangkok', badges: ['new'], photos: ['/photos/three.svg', '/photos/one.svg'] },
  { id: 'kayak', title: 'Two-seat kayak', price: 380, location: 'Krabi', photos: ['/photos/one.svg', '/photos/three.svg'] },
];
export const money = (n) => `฿${Number(n).toLocaleString()}`;
