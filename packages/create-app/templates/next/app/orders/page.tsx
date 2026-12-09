'use client';
// Orders: search, sort and edit in a data grid. Save changes to your API in onChange.
import { PageHeader, DataGrid, toast } from '@gecko-ui-kit/react';
import { orders, money } from '@/lib/data';

export default function Orders() {
  return (
    <>
      <PageHeader title="Orders" sub="Search, sort and edit" />
      <DataGrid rows={orders} search pageSize={8}
        columns={[
          { key: 'id', label: '#', width: '80px' },
          { key: 'customer', label: 'Customer', edit: true },
          { key: 'item', label: 'Item' },
          { key: 'total', label: 'Total', type: 'number', align: 'right', format: (v) => money(Number(v)) },
          { key: 'status', label: 'Status', type: 'select', options: ['Paid', 'Pending', 'Refunded'], edit: true },
          { key: 'date', label: 'Date', type: 'date' },
        ]}
        onChange={(row, key, value) => toast(`Order ${row.id}: ${key} is now ${value}`)} />
    </>
  );
}
