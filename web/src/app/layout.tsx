import type { Metadata } from 'next';
import { DM_Sans, Orbitron } from 'next/font/google';
import { headers } from 'next/headers';

import { Web3Providers } from '@/components/Web3Providers';
import {
  PRODUCTION_BASE_APP_ID,
  PRODUCTION_SITE_URL,
} from '@/lib/productionDefaults';

import './globals.css';

const orbitron = Orbitron({
  subsets: ['latin'],
  variable: '--font-orbitron',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm',
});

const baseAppId =
  process.env.NEXT_PUBLIC_BASE_APP_ID?.trim() || PRODUCTION_BASE_APP_ID;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || PRODUCTION_SITE_URL;

export const metadata: Metadata = {
  title: 'Neon Line Diner · Restaurant Sim',
  description: 'Swipe kitchen sim on Base — Restaurant Sim',
  metadataBase: new URL(siteUrl),
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookie = (await headers()).get('cookie') ?? '';

  return (
    <html lang="en">
      <head>
        <meta name="base:app_id" content={baseAppId} />
      </head>
      <body className={`${orbitron.variable} ${dmSans.variable} font-sans antialiased`}>
        <div className="hex-grid" aria-hidden />
        <div className="scanlines" aria-hidden />
        <Web3Providers cookieState={cookie}>{children}</Web3Providers>
      </body>
    </html>
  );
}
