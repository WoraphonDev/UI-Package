/* The whole app: Gecko's CSS, then one createShell() with three pages. */
import '@gecko-ui-kit/tokens/style.css';
import '@gecko-ui-kit/tokens/page.css';      // Gecko styles the whole page: font, links, focus ring
import '@gecko-ui-kit/motion/motion.css';
import '@gecko-ui-kit/components/style.css';
import '@gecko-ui-kit/overlays/style.css';
import '@gecko-ui-kit/shell/style.css';
import './style.css';
import { createShell } from '@gecko-ui-kit/shell';
import { card, kpi, meter, tag, btn, seg, sw, field, input, select, grid } from '@gecko-ui-kit/components';
import { toast } from '@gecko-ui-kit/overlays';
import { orders, money } from './data.js';

const paid = orders.filter((o) => o.status === 'Paid');
const tone = { Paid: 'good', Pending: 'warn', Refunded: 'plain' };

createShell({
  mount: '#app',
  brand: { name: 'Gecko', sub: 'Dashboard', icon: 'logo' },
  nav: [{ label: 'Shop', items: [
    { id: 'overview', label: 'Overview', icon: 'home' },
    { id: 'orders', label: 'Orders', icon: 'layers', count: () => orders.filter((o) => o.status === 'Pending').length },
  ] }],
  end: [{ id: 'settings', label: 'Settings', icon: 'settings' }],
  user: { name: 'Your name', role: 'Owner', tone: 'indigo' },
  top: { primary: { label: 'New order', run: () => toast('Connect this button to your own form') } },
  pages: {
    overview: {
      head: () => ({ title: 'Overview', sub: 'How the shop is doing this month' }),
      body: () => `<div class="app-grid">
        ${kpi('Sales', money(paid.reduce((s, o) => s + o.total, 0)), `${paid.length} paid orders`)}
        ${kpi('Orders', String(orders.length), 'this month')}
        ${kpi('Waiting', String(orders.length - paid.length), 'pending or refunded')}
      </div>
      ${card({ title: 'Monthly goal', sub: '฿20,000', body: `${meter(paid.reduce((s, o) => s + o.total, 0) / 20000, 'good')}` })}
      ${card({ title: 'Latest orders', body: `<ul class="app-list">${orders.slice(-4).reverse().map((o) => `<li><span>${o.customer} · ${o.item}</span>${tag(o.status, tone[o.status])}</li>`).join('')}</ul>` })}`,
    },
    orders: {
      head: () => ({ title: 'Orders', sub: 'Search, sort and edit' }),
      body: () => '<div data-orders></div>',
      mount: (el) => {
        const g = grid(el.querySelector('[data-orders]'), {
          rows: orders.map((o) => ({ ...o })),
          columns: [
            { key: 'id', label: '#', width: '80px' },
            { key: 'customer', label: 'Customer', edit: true },
            { key: 'item', label: 'Item' },
            { key: 'total', label: 'Total', type: 'number', align: 'right', format: money },
            { key: 'status', label: 'Status', type: 'select', options: ['Paid', 'Pending', 'Refunded'], edit: true },
            { key: 'date', label: 'Date', type: 'date' },
          ],
          onChange: (row, key, value) => toast(`Order ${row.id}: ${key} is now ${value}`),
        });
        return () => g?.destroy?.();
      },
    },
    settings: {
      head: () => ({ title: 'Settings' }),
      body: () => card({ title: 'Shop', body: `<div class="app-form">
        ${field('Shop name', input({ value: 'My shop' }))}
        ${field('Currency', select([['THB', 'Thai baht'], ['USD', 'US dollar']], 'THB'))}
        ${field('Week starts on', seg('week', [['mon', 'Monday'], ['sun', 'Sunday']], 'mon'))}
        <div class="app-row"><span>Email me new orders</span>${sw(true, 'Email me new orders')}</div>
        ${btn('Save', { variant: 'primary', attrs: 'data-save' })}
      </div>` }),
      mount: (el) => { el.querySelector('[data-save]').addEventListener('click', () => toast('Saved')); },
    },
  },
});
