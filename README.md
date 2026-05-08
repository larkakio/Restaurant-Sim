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

Copy [`.env.example`](./.env.example) to [`web/.env.local`](./web/.env.local) and adjust. Production URL and Base app id are preset in [`.env.example`](./.env.example); add `NEXT_PUBLIC_BUILDER_CODE` from [base.dev](https://www.base.dev/) for ERC-8021 attribution.

## Scripts (web)

- `npm run dev` — development with Turbopack
- `npm run build` — production build (must compile after setting env placeholders)
- `npm run lint` — ESLint
