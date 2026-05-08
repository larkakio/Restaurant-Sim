'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { base } from 'wagmi/chains';
import {
  useAccount,
  useChainId,
  useConnect,
  useDisconnect,
  useSwitchChain,
} from 'wagmi';

function formatAddress(a: string) {
  return `${a.slice(0, 6)}…${a.slice(-4)}`;
}

export function WalletBar() {
  const { address, isConnected, status } = useAccount();
  const chainId = useChainId();
  const { disconnect } = useDisconnect();
  const { connectors, connect, isPending, reset } = useConnect();
  const { switchChain } = useSwitchChain();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!sheetOpen || !mounted) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sheetOpen, mounted]);

  useEffect(() => {
    setSheetOpen(false);
  }, [isConnected]);

  const wrongNet = isConnected && chainId !== base.id;

  let sheetPortal: React.ReactPortal | null = null;
  if (mounted && sheetOpen && typeof window !== 'undefined') {
    sheetPortal = createPortal(
      <div className="fixed inset-0 z-[9999] flex justify-center sm:justify-end items-end sm:items-stretch">
        <button
          type="button"
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          aria-label="Dismiss wallet picker"
          onClick={() => {
            reset();
            setSheetOpen(false);
          }}
        />
        <div
          aria-modal="true"
          role="dialog"
          className="
            neon-rim-panel relative z-10 mx-4 mb-[max(env(safe-area-inset-bottom),14px)] w-full max-w-md
            rounded-3xl border border-fuchsia-500/40 px-6 py-8 shadow-[0_0_54px_-8px_rgb(168,85,247)] sm:items-stretch sm:rounded-l-3xl sm:rounded-none sm:rounded-t md:fade-in-from-right animate-in fade-in zoom-in
          "
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display neon-flicker-cyan font-bold tracking-[0.2em] uppercase text-xl">
                Neural Link
              </p>
              <p className="mt-3 text-[11px] text-violet-200/90 font-mono">
                Plug in a signer to raid the chain.
              </p>
            </div>
            <button
              type="button"
              aria-label="Close wallet selector"
              onClick={() => {
                reset();
                setSheetOpen(false);
              }}
              className="
                neon-rim-mini rounded-full px-5 py-1.5 border border-cyan-500/55 text-[12px]
                uppercase tracking-[0.18em] text-cyan-100"
            >
              Close
            </button>
          </div>

          <ul className="
            neon-scroll mt-6 flex max-h-[55dvh] flex-col gap-2 overflow-y-auto
            pb-[env(safe-area-inset-bottom)] pr-3"
          >
            {connectors.length === 0 ? (
              <li className="neon-panel rounded-xl px-3 py-8 text-[13px] font-mono text-violet-200/80">
                No wallet connectors are available in this environment. Open in a browser with an
                injected wallet or the Base app.
              </li>
            ) : (
              connectors.map((connector) => (
                <li key={connector.uid}>
                  <button
                    type="button"
                    onClick={() => {
                      connect({ connector, chainId: base.id });
                    }}
                    className="
                      flex w-full items-center justify-between rounded-xl border border-violet-500/40
                      bg-[#0b0822]/92 px-4 py-5 text-[14px]
                      uppercase tracking-[0.16em] text-fuchsia-100 transition
                      hover:border-cyan-300/95 hover:bg-[#24104b]/94 disabled:opacity-55"
                  >
                    <span>{connector.name}</span>
                    {isPending && <span className="text-[10px] text-cyan-200">…</span>}
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>,
      document.body,
    );
  }

  return (
    <header className="relative flex items-center justify-between gap-3 border-b border-fuchsia-500/25 bg-[#050512]/90 px-4 py-3 font-mono text-[12px]">
      <div className="flex flex-col">
        <span className="font-display uppercase tracking-[0.18em] text-[11px] text-cyan-200/90">
          Neon Line Diner
        </span>
        <span className="text-[10px] text-violet-300/80">Base · tap-to-start</span>
      </div>
      <div className="flex flex-col items-end gap-3">
        {wrongNet ? (
          <div className="flex flex-wrap justify-end gap-2">
            <span className="rounded-full bg-rose-950/92 px-3 py-1 text-[10px] text-rose-100">
              Wrong network
            </span>
            <button
              type="button"
            onClick={() =>
              switchChain?.({
                chainId: base.id,
              })
            }
              className="rounded-full border border-rose-400/95 px-3 py-1 text-[10px]
                uppercase tracking-[0.26em]"
            >
              Base
            </button>
          </div>
        ) : null}

        {!isConnected ? (
          <>
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="
                neon-rim-accent rounded-full px-6 py-2 text-[13px] font-semibold uppercase
                tracking-[0.38em]"
            >
              Connect wallet
            </button>
          </>
        ) : (
          <div className="flex gap-5 items-center">
            <button
              type="button"
              className="
                truncate border border-emerald-500/54 rounded-xl px-3 py-1.5
                uppercase tracking-[0.18em] text-[11px] text-emerald-100"
              onClick={() => setSheetOpen(true)}
            >
              {address ? formatAddress(address) : ''}
              <span className="ml-1 text-[11px] text-violet-200/82">⋯</span>
            </button>
            <button
              type="button"
              aria-label="Disconnect wallet"
              onClick={() => disconnect()}
              className="text-[13px] text-fuchsia-200/93 uppercase tracking-[0.18em]"
            >
              Disconnect
            </button>
          </div>
        )}
      </div>
      {sheetPortal}
      {status === 'reconnecting' ? (
        <span className="absolute left-32 top-9 text-[11px] text-violet-200/94">Reconnecting…</span>
      ) : null}
    </header>
  );
}
