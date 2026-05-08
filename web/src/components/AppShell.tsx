'use client';

import { CheckInPanel } from '@/components/CheckInPanel';
import { NeonKitchenGame } from '@/components/game/NeonKitchenGame';
import { WalletBar } from '@/components/WalletBar';

export function AppShell() {
  return (
    <div className="relative z-10 flex min-h-dvh flex-col overscroll-none">
      <WalletBar />

      <main className="
        app-main mx-auto flex w-full max-w-[min(100%,620px)] flex-1 flex-col px-5 pb-44 pt-[max(env(safe-area-inset-top),12px)]
      ">
        <h1 className="sr-only">Neon Line Diner Restaurant Sim — Base swipe game</h1>
        <NeonKitchenGame />
        <CheckInPanel />
      </main>

      <footer className="
        pointer-events-none fixed bottom-7 left-[50%]
        z-10 w-[calc(100%-2.5rem)]
        max-w-md -translate-x-1/2
        pb-[env(safe-area-inset-bottom)]
      ">
        <div className="relative border border-fuchsia-500/25 px-11 py-[11px] text-center backdrop-blur-md backdrop-brightness-[0.4] backdrop-saturate-150">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-violet-200/71">
            Base App · wagmi · viem · Neon Line prototype
          </p>
          <span
            aria-hidden
            className="pointer-events-none absolute inset-[2px]
              rounded-xl border border-cyan-500/34"
          />
        </div>
      </footer>
    </div>
  );
}
