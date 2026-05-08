# Restaurant Sim — Neon Line Diner

Mobile-first swipe kitchen game on Next.js plus a daily Base mainnet **check-in** contract.

**Production:** [https://restaurant-sim-ruby.vercel.app](https://restaurant-sim-ruby.vercel.app) · deploy the **web** folder to Vercel with root directory `web`.

## Layout

| Path           | Purpose                          |
|----------------|----------------------------------|
| [`web/`](./web/) | Next.js App Router frontend      |
| [`contracts/`](./contracts/) | Foundry `CheckIn.sol` |

## Setup

### Smart contract

```bash
cd contracts
forge test
# Production CheckIn (Base mainnet): `0x6cF13FacCCa052d242a3777da7BB7689ea9306Db`
```

### Web app

```bash
cd web
cp ../.env.example .env.local
npm install
npm run dev
```

Copy [`.env.example`](./.env.example) to [`web/.env.local`](./web/.env.local) and adjust if needed (builder code is preset in `.env.example`). Optionally set `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` from [WalletConnect Cloud](https://cloud.walletconnect.com/).

## Scripts (web)

- `npm run dev` — development with Turbopack
- `npm run build` — production build (must compile after setting env placeholders)
- `npm run lint` — ESLint
