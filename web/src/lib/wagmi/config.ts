import { http, createConfig, cookieStorage, createStorage } from 'wagmi';
import { base, mainnet } from 'wagmi/chains';
import { baseAccount, injected, walletConnect } from 'wagmi/connectors';

import { getDefaultDataSuffix } from '@/lib/builder/attribution';

const baseId = Number(process.env.NEXT_PUBLIC_CHAIN_ID ?? '8453') || base.id;

if (typeof baseId === 'number' && base.id !== baseId && process.env.NODE_ENV === 'development') {
  console.warn('[wagmi] NEXT_PUBLIC_CHAIN_ID does not match expected Base mainnet id 8453');
}

const wallets = [
  injected(),
  baseAccount({
    appName: 'Neon Line Diner',
    appLogoUrl:
      typeof process.env.NEXT_PUBLIC_SITE_URL === 'string'
        ? `${process.env.NEXT_PUBLIC_SITE_URL}/app-icon.jpg`
        : undefined,
  }),
];

const wcPid = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID?.trim();

if (wcPid && wcPid !== '') {
  wallets.push(
    walletConnect({
      projectId: wcPid,
      metadata: {
        name: 'Neon Line Diner',
        description: 'Restaurant Sim — Neon Line Diner',
        url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://example.com',
        icons: [`${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/app-icon.jpg`],
      },
    }),
  );
}

export const wagmiConfig = createConfig({
  chains: [base, mainnet],
  connectors: wallets,
  ssr: true,
  storage: createStorage({ storage: cookieStorage }),
  transports: {
    [base.id]: http(),
    [mainnet.id]: http(),
  },
  dataSuffix: getDefaultDataSuffix(),
});

declare module 'wagmi' {
  interface Register {
    config: typeof wagmiConfig;
  }
}
