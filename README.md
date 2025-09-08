# VoteChain IST — Sepolia-ready Monorepo

This package contains:
- `smart-contract/` — Solidity contract + Hardhat config for Sepolia.
- `backend/` — Express API with secure admin auth (hashed), file uploads, endpoints for students/candidates/votes, results grouped by position.
- `frontend/` — React + Vite SPA with Admin Login, Dashboard (Add Student, Add Candidate), and Vote Results table grouped by position.

## Security Model (Admin Credentials)
- **Default credentials** are read **only from environment**: `ADMIN_USER` / `ADMIN_PASS` in `backend/.env`.
- On first boot, backend writes `data/admin.json` with **bcrypt hash** and sets `mustChangePassword=true`.
- On first login, admin is **forced to change password** via `/api/admin/change-password`.
- **No credentials are ever hardcoded in the frontend**. The UI only shows the form and posts to the backend.

## Smart Contract
`VoteChainIST.sol` holds positions, candidates, and tallies votes on-chain. A minimal version is provided; adjust to your needs.

### Deploy to Sepolia
1. `cd smart-contract`
2. `cp .env.example .env` and fill:
   - `RPC_URL=https://eth-sepolia.g.alchemy.com/v2/<YOUR_KEY>`
   - `PRIVATE_KEY=<YOUR_WALLET_PRIVATE_KEY>`
3. `npm install`
4. `npm run deploy:sepolia`
5. Copy the printed contract address to `backend/.env` as `CONTRACT_ADDRESS` (for future on-chain integration).

## Backend
1. `cd backend`
2. `cp .env.example .env` and set:
   - `PORT=4000`
   - `JWT_SECRET=<random strong secret>`
   - `ADMIN_USER=admin`
   - `ADMIN_PASS=admin`  _(first-login only; will be hashed & stored server-side)_
3. `npm install`
4. `npm run dev`

**Key endpoints**:
- `POST /api/admin/login` → returns `{ token, mustChangePassword }`
- `POST /api/admin/change-password` (auth)
- `POST /api/students` (auth) → add student (dev OTP `123456` placeholder)
- `POST /api/candidates` (auth, multipart) → add candidate photo+data
- `POST /api/vote` → cast vote (dev-only off-chain increment)
- `GET /api/admin/votes-results` (auth) → grouped by position, sorted by votes

## Frontend
1. `cd frontend`
2. `cp .env.example .env` and set `VITE_API=http://localhost:4000`
3. `npm install`
4. `npm run dev`

### Vote Results Table (as requested)
- Grouped by **Position**.
- Columns: **Candidate Photo**, **Candidate Name**, **Votes**.
- The first row per group shows the **Position**, subsequent candidate rows keep the position cell blank for a clean grouped view.

## Next Steps (optional)
- Hook backend to the deployed contract (ethers.js) instead of dev-only local JSON counting.
- Add role-based auth & audit logs.
- Plug real OTP (e.g., Twilio) and prevent double-voting via contract wallet mapping.
- Add an Admin UI page for **Change Password** anytime.
- Move storage from JSON files to LevelDB, SQLite, or Postgres.
