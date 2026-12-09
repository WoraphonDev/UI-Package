// The overview: a server component (no 'use client'), so it can read your database directly.
import { PageHeader, Kpi, Card, Meter, Tag } from '@gecko-ui-kit/react';
import { orders, money, tone } from '@/lib/data';

export default function Overview() {
  const paid = orders.filter((o) => o.status === 'Paid');
  const sales = paid.reduce((s, o) => s + o.total, 0);
  return (
    <>
      <PageHeader title="Overview" sub="How the shop is doing this month" />
      <div className="app-grid">
        <Kpi label="Sales" value={money(sales)} sub={`${paid.length} paid orders`} />
        <Kpi label="Orders" value={orders.length} sub="this month" />
        <Kpi label="Waiting" value={orders.length - paid.length} sub="pending or refunded" />
      </div>
      <Card title="Monthly goal" sub="฿20,000"><Meter value={sales / 20000} tone="good" /></Card>
      <Card title="Latest orders">
        <ul className="app-list">
          {orders.slice(-4).reverse().map((o) => (
            <li key={o.id}><span>{o.customer} · {o.item}</span><Tag tone={tone[o.status]}>{o.status}</Tag></li>
          ))}
        </ul>
      </Card>
    </>
  );
}
