# ChainChat — Decentralized Chat DApp

A decentralized chat application where accounts, friends, private messages and a global chat room all live on-chain. The Next.js frontend connects through a wallet (Web3Modal) and talks directly to the `ChatApp` Solidity contract deployed on Polygon Amoy.

> **Project type:** learning / portfolio project. It is a testnet DApp, not a production messaging service. On-chain messages are public by nature — do not use it for sensitive conversations.

<p>
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-12-black?logo=next.js&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white">
  <img alt="Solidity" src="https://img.shields.io/badge/Solidity-0.8.17-363636?logo=solidity">
  <img alt="Hardhat" src="https://img.shields.io/badge/Hardhat-2-FFF100?logo=hardhat&logoColor=black">
  <img alt="Polygon" src="https://img.shields.io/badge/Polygon-Amoy-8247E5?logo=polygon&logoColor=white">
</p>

---

## Features

- **Wallet login** — connect MetaMask (or another injected wallet) through Web3Modal; no email/password database.
- **On-chain accounts** — register a username against your wallet address.
- **Friends** — add registered users as friends; the relationship is stored on both sides.
- **Private messages** — messages are keyed by the pair of wallet addresses.
- **Global chat** — a shared public room visible to every connected user.
- **Message deletion** — global messages can be marked as deleted by their author.
- **Admin view** — inspect registered users and global activity.
- **Persistent profile** — username and friend list are read back from the contract on every visit.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 12, React 18, CSS Modules |
| Web3 | ethers v5, Web3Modal |
| Smart contract | Solidity 0.8.17, Hardhat, Chai |
| Network | Polygon Amoy testnet (chain ID 80002) |

---

## Project structure

```text
Dapp/
├── contracts/
│   └── ChatApp.sol          # accounts, friends, private + global messages
├── scripts/
│   └── deploy.js            # Hardhat deployment script
├── test/
│   └── Lock.js              # contract tests
├── pages/                   # Next.js routes (index, admin, alluser, globalchat)
├── Components/              # chat UI, cards, navbar, modals, loader
├── Context/
│   ├── ChatAppContext.js    # wallet + contract state
│   ├── constants.js         # contract address, ABI, network config
│   └── ChatApp.json         # compiled ABI used by the frontend
├── Utils/                   # small helpers
├── assets/                  # illustrations and UI images
├── styles/                  # global styles
├── hardhat.config.js
└── package.json
```

---

## Smart contract API

| Function | Purpose |
| --- | --- |
| `createAccount(name)` | Register a username for `msg.sender`. |
| `getUsername(address)` | Read a registered username. |
| `addFriend(address, name)` | Create a mutual friend link. |
| `getMyFriendList()` | Return the caller's friends. |
| `sendMessage(friend, text)` | Send a private message to a friend. |
| `readMessage(friend)` | Read the conversation with a friend. |
| `sendGlobalMessage(text)` | Post to the public room. |
| `readGlobalMessages()` | Read the public room. |
| `deleteGlobalMessage(id)` | Mark your own global message as deleted. |
| `getAllAppUser()` | List every registered user. |

---

## Run locally

### 1. Install dependencies

```bash
npm install
```

### 2. Compile and test the contract

```bash
npx hardhat compile
npx hardhat test
```

### 3. Start a local Hardhat node (optional)

```bash
npx hardhat node
```

Then deploy against it:

```bash
npx hardhat run scripts/deploy.js --network localhost
```

### 4. Deploy to Polygon Amoy

Create a local `.env` file (never commit it):

```bash
DEPLOYER_PRIVATE_KEY=your_testnet_private_key
AMOY_RPC_URL=https://rpc-amoy.polygon.technology/
```

Load the values in `hardhat.config.js` through `process.env`, then run:

```bash
npx hardhat run scripts/deploy.js --network polygon_amoy
```

Copy the printed contract address into `Context/constants.js`, then start the frontend:

```bash
npm run dev
```

Open `http://localhost:3000`.

---

## How it works

1. The user connects a wallet; the app reads the account from the contract.
2. If the wallet is new, the user registers a username with `createAccount`.
3. Friends are added by wallet address. Each side stores the other's display name.
4. Messages are stored in contract storage and read with `readMessage` / `readGlobalMessages`.
5. The frontend keeps wallet and contract state in `Context/ChatAppContext.js`.

Because everything is on-chain, every write costs testnet MATIC and remains publicly readable forever.

---

## Security notes

- **Never commit private keys, mnemonics or RPC secrets.** Keep them in `.env` (already ignored) and use a dedicated testnet wallet.
- If a key has ever been committed to a public repository, treat it as compromised and **rotate it immediately**.
- Do not reuse a wallet that holds real funds for development.
- Validate addresses and inputs in the UI, and remember that on-chain data cannot be truly deleted.
- `npm audit` currently reports vulnerabilities in the legacy Next.js 12 toolchain. Upgrade before deploying anything beyond a demo.

## Possible next steps

- Upgrade to Next.js App Router and ethers v6.
- Encrypt message payloads before sending them on-chain.
- Add pagination and event-based message loading.
- Add a proper gas-estimation and error-handling layer.
- Remove committed Hardhat build output (`artifacts/`, `cache/`) from version control.

---

## License

No license has been declared yet. Add one if you want others to reuse the code.
