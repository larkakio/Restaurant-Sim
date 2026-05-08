'use client';

import { base } from 'wagmi/chains';
import { isAddress, zeroAddress } from 'viem';
import { useAccount, useChainId, useSwitchChain, useWriteContract } from 'wagmi';

import { checkInAbi } from '@/lib/wagmi/checkInAbi';

const raw = process.env.NEXT_PUBLIC_CHECK_IN_CONTRACT_ADDRESS ?? '';
const contractAddress =
  isAddress(raw) && raw !== zeroAddress ? (raw as `0x${string}`) : undefined;

export function CheckInPanel() {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChainAsync, isPending: isSwitching } = useSwitchChain();
  const {
    writeContractAsync,
    isPending: isWriting,
    error,
  } = useWriteContract();

  const wrongNet = chainId !== base.id;
  const busy = isWriting || isSwitching;

  if (!isConnected || !contractAddress) {
    return null;
  }

  async function handleCheckIn() {
    if (!contractAddress) return;
    const chain = base.id;

    if (chainId !== chain && switchChainAsync) {
      await switchChainAsync({ chainId: chain });
    }

    await writeContractAsync({
      address: contractAddress,
      abi: checkInAbi,
      chainId: chain,
      functionName: 'checkIn',
      value: BigInt(0),
    });
  }

  return (
    <section className="
      neon-panel mt-9 flex flex-col gap-7 rounded-3xl px-6 py-7 text-[13px] font-mono
      uppercase tracking-[0.15em]"
    >
      <header className="flex flex-col gap-3 border-b border-cyan-500/25 pb-6">
        <p className="font-display neon-flicker-magenta text-xl tracking-[0.18em]">
          Daily Ritual · Check-in
        </p>
        <p className="text-[13px] normal-case normal-case text-violet-200/86">
          One signature per UTC day • gas only • no ETH sent to the contract.
        </p>
      </header>

      {wrongNet ? (
        <div className="flex flex-row flex-wrap items-center gap-4 normal-case">
          <p className="text-rose-200">Switch to Base mainnet to broadcast.</p>
          <button
            type="button"
            onClick={() =>
              void switchChainAsync?.({
                chainId: base.id,
              })
            }
            className="neon-rim-accent rounded-xl px-4 py-2 text-[13px]"
          >
            Flip to Base ({base.id})
          </button>
        </div>
      ) : (
        <>
          <button
            type="button"
            disabled={busy}
            className="neon-glitch-btn btn-pulse-accent py-8 text-[21px]"
            onClick={() => void handleCheckIn()}
          >
            {busy ? 'SIGNING CHECK-IN ···' : 'CHECK IN TODAY'}
          </button>
          {error ? (
            <p className="neon-glow-mini text-[13px] text-rose-200 normal-case">{error.message}</p>
          ) : null}
          <p className="text-[12px] normal-case text-violet-200/75">
            ERC-8021 builder suffix is attached via wagmi when configured in your environment.
          </p>
        </>
      )}
    </section>
  );
}
