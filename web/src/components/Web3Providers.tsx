'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cookieToInitialState, WagmiProvider } from 'wagmi';

import { wagmiConfig } from '@/lib/wagmi/config';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, refetchOnWindowFocus: false },
  },
});

type Props = {
  children: React.ReactNode;
  cookieState?: string | null;
};

export function Web3Providers({ children, cookieState }: Props) {
  const initialState = cookieToInitialState(wagmiConfig, cookieState);

  return (
    <WagmiProvider config={wagmiConfig} initialState={initialState}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}
