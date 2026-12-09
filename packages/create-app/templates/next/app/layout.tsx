// The root layout: Gecko's CSS once, in this order, then the app frame around every page.
import '@gecko-ui-kit/tokens/style.css';
import '@gecko-ui-kit/tokens/page.css';      // Gecko styles the whole page: font, links, focus ring
import '@gecko-ui-kit/motion/motion.css';
import '@gecko-ui-kit/components/style.css';
import '@gecko-ui-kit/overlays/style.css';
import '@gecko-ui-kit/shell/style.css';
import './globals.css';
import type { Metadata } from 'next';
import { Shell, ShellBoot } from './shell';

export const metadata: Metadata = { title: 'Back office', description: 'Orders, numbers and settings' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><ShellBoot /></head>
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
