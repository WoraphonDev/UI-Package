'use client';
// The app frame: sidebar, topbar, phone tab bar, ⌘K search. Next.js does the routing; the shell follows the path.
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AppShell, shellBootScript, toast } from '@gecko-ui-kit/react';
import { orders } from '@/lib/data';

const KEY = 'gecko-app';
const nav = [
  { label: 'Shop', items: [
    { id: 'overview', label: 'Overview', icon: 'home', href: '/' },
    { id: 'orders', label: 'Orders', icon: 'layers', count: () => orders.filter((o) => o.status === 'Pending').length },
  ] },
];

export const ShellBoot = () => <script dangerouslySetInnerHTML={{ __html: shellBootScript({ storageKey: KEY }) }} />;

export function Shell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  return (
    <AppShell brand={{ name: 'Gecko', sub: 'Back office', icon: 'logo' }} nav={nav}
      end={[{ id: 'settings', label: 'Settings', icon: 'settings' }]} user={{ name: 'Your name', role: 'Owner' }}
      path={usePathname()} onNavigate={(href) => router.push(href)} link={Link} storageKey={KEY}
      top={{ primary: { label: 'New order', run: () => toast('Connect this button to your own form') } }}>
      {children}
    </AppShell>
  );
}
