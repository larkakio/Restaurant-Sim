import { type Hex } from 'viem';
import { Attribution } from 'ox/erc8021';

/** Builder suffix for ERC-8021 attribution; undefined when not configured at build/runtime. */
export function getDefaultDataSuffix(): Hex | undefined {
  const suffix = process.env.NEXT_PUBLIC_BUILDER_CODE_SUFFIX;
  if (suffix && suffix.startsWith('0x')) {
    return suffix as Hex;
  }

  const code = process.env.NEXT_PUBLIC_BUILDER_CODE?.trim();
  if (!code) return undefined;

  return Attribution.toDataSuffix({
    codes: [code],
  });
}
