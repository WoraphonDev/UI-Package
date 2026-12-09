/* Sample data: replace it with your database or API (fetch it in a server component). */
export type Order = { id: number; customer: string; item: string; total: number; status: 'Paid' | 'Pending' | 'Refunded'; date: string };
export const orders: Order[] = [
  { id: 1041, customer: 'Mali Srisuk', item: 'Canvas tent', total: 2400, status: 'Paid', date: '2026-12-01' },
  { id: 1042, customer: 'Arthit Chai', item: 'Trail bike', total: 1850, status: 'Pending', date: '2026-12-02' },
  { id: 1043, customer: 'Nok Phrom', item: 'Film camera', total: 960, status: 'Paid', date: '2026-12-03' },
  { id: 1044, customer: 'Ploy Kaew', item: 'Kayak', total: 1500, status: 'Refunded', date: '2026-12-04' },
  { id: 1045, customer: 'Somchai Dee', item: 'Projector', total: 700, status: 'Paid', date: '2026-12-05' },
  { id: 1046, customer: 'Kanya Thong', item: 'Drone', total: 3200, status: 'Pending', date: '2026-12-06' },
];
export const money = (n: number) => `฿${n.toLocaleString()}`;
export const tone = { Paid: 'good', Pending: 'warn', Refunded: 'plain' } as const;
