# Technical Architecture — Trial by Stake

## Overview

Trial by Stake is a decentralized accountability dApp built on the 0G blockchain ecosystem. It combines a React frontend, Solidity smart contracts on 0G Chain, decentralized file storage via 0G Storage, and AI inference via 0G Compute to create a fully decentralized goal accountability platform.

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React + Vite + TypeScript | User interface |
| Styling | Tailwind CSS + shadcn/ui | Component design system |
| Frontend Builder | Lovable.dev | AI-powered app generation |
| AI Code Assistant | Cursor (Claude Sonnet) | Smart contract + 0G integration code |
| Blockchain | 0G Chain (EVM-compatible) | Smart contract execution |
| Smart Contracts | Solidity | Staking, pool, and payout logic |
| Decentralized Storage | 0G Storage (`@0glabs/0g-ts-sdk`) | Proof file uploads |
| AI Verification | 0G Compute (OpenAI-compatible API) | Task completion verification |
| Wallet Connection | wagmi + ethers.js | Web3 wallet integration |
| Token | A0GI (0G native token) | Staking currency |

---

## Project Structure

```
/
├── contracts/
│   └── TrialByStake.sol        # Core staking smart contract
├── src/
│   ├── lib/
│   │   ├── 0g-storage.ts       # 0G Storage proof upload integration
│   │   └── 0g-compute.ts       # 0G Compute AI verification integration
│   ├── components/             # React UI components
│   └── pages/                  # App screens and routing
├── public/                     # Static assets
├── README.md                   # Project overview
├── TECHNICAL.md                # This file
└── ROADMAP.md                  # Future development plan
```

---

## Smart Contract — `TrialByStake.sol`

**Location:** `/contracts/TrialByStake.sol`
**Network:** 0G Chain Testnet (EVM-compatible, 11K TPS)

### Core Functions

**Goal Registration**
Users register a goal on-chain with a title, deadline, and staked A0GI amount. The contract stores the goal state and locks the stake until the deadline or verification is complete.

**Solo Mode Logic**
- User stakes A0GI against their goal
- On successful AI verification → stake returned to user + TProof token reward issued
- On deadline failure → stake forfeited to platform treasury

**Group Round Logic**
- Multiple users join a round and stake into a shared pool
- Smart contract tracks each participant's goal and stake
- On round completion, AI verification results are submitted on-chain
- Winners split the total pool proportionally
- Platform collects 5% fee from forfeited stakes
- If all participants complete → no fee collected, all stakes returned + interest in TProof tokens

**Payout Distribution**
Automated on-chain distribution to winner wallet addresses upon round completion. No manual intervention required.

**Platform Fee Collection**
5% of forfeited stakes are sent to the platform treasury wallet. A quarterly percentage of treasury funds are donated to a community-voted charity partner.

---

## 0G Storage Integration — `0g-storage.ts`

**Location:** `/src/lib/0g-storage.ts`
**SDK:** `@0glabs/0g-ts-sdk`

When a user submits proof of task completion, their evidence files (screenshots, PDFs, certificates) are uploaded to 0G's decentralized storage network rather than a centralized server. This ensures:

- Proof files are immutable and tamper-proof
- Files cannot be deleted or altered after submission
- Retrieval speed up to 200 MBPS via 0G's two-layer architecture (Log layer for immutable data, KV layer for mutable metadata)

### Flow
1. User uploads file on the Submit Proof page
2. `0g-storage.ts` receives the file and initiates upload to 0G Storage
3. A storage hash/reference is returned and stored on-chain alongside the goal record
4. AI verification layer retrieves the file from 0G Storage using the hash for analysis

---

## 0G Compute Integration — `0g-compute.ts`

**Location:** `/src/lib/0g-compute.ts`
**API:** OpenAI SDK-compatible endpoint via 0G Compute decentralized GPU marketplace

The AI verification layer is the trust engine of Trial by Stake. It replaces self-reporting with independent AI judgment.

### Verification Process
1. User submits proof (file + URL + description) on the Submit Proof page
2. `0g-compute.ts` sends the proof package to 0G Compute for AI inference
3. AI evaluates the proof against the original goal and task requirements
4. AI returns a verification decision: `Verified` / `Rejected` / `Needs More Evidence`
5. Result is written on-chain to trigger stake release or forfeiture

### Task Weighting System
To prevent gaming the system with trivially easy tasks, the AI assigns a complexity weight score to each goal and its component tasks. Token rewards and pool eligibility are calculated based on weighted scores. Low-complexity goals receive reduced rewards, ensuring only meaningful, substantive commitments qualify for full platform incentives.

### Security
0G Compute uses Trusted Execution Environments (TEE) for secure, verifiable AI inference — meaning the verification process itself is tamper-proof and cannot be manipulated by the platform or users.

---

## 0G Network Configuration

| Parameter | Value |
|---|---|
| Network | 0G Chain Testnet |
| Chain ID | 16600 |
| RPC Endpoint | `https://evmrpc-testnet.0g.ai` |
| Native Token | A0GI |
| Storage RPC | `https://indexer-storage-testnet-turbo.0g.ai` |

---

## Wallet Connection

The frontend uses **wagmi** for wallet connection. Users connect any EVM-compatible wallet (MetaMask, Coinbase Wallet, etc.) to interact with the platform. The "Connect Wallet" button in the top navigation initiates the connection flow.

---

## Frontend → Blockchain Integration

The React frontend communicates with the smart contract and 0G services through the following flow:

```
User Action (UI)
      ↓
wagmi wallet connection
      ↓
Smart Contract call (TrialByStake.sol on 0G Chain)
      ↓
Proof upload → 0G Storage (0g-storage.ts)
      ↓
AI Verification → 0G Compute (0g-compute.ts)
      ↓
Verification result written on-chain
      ↓
Automatic payout / forfeiture executed by smart contract
```

---

## Zero Knowledge Proof Layer (Planned)

To protect the privacy of users submitting sensitive proof documents, Trial by Stake plans to integrate Zero Knowledge Proofs (ZKP) into the verification layer. ZKP allows the AI to cryptographically verify that a user completed a task without exposing the underlying proof document publicly on-chain.

For example — a user proving they completed a medical certification can have their achievement verified without revealing personal health documents to the platform, other participants, or the public. The proof of completion is confirmed; the contents remain private.

This is particularly important for:
- Professional certifications containing personal information
- Financial goal completions involving sensitive account data
- Health and fitness goals with private medical context
- Business milestones with confidential company information

ZKP integration will be implemented in Phase 2 using 0G's ZK infrastructure, adding a privacy layer on top of the existing 0G Compute verification flow.

---

## Security Considerations

- All staking logic is handled by auditable on-chain smart contracts — no centralized custody of funds
- Proof files stored on decentralized 0G Storage — immutable and tamper-proof
- AI verification runs on 0G Compute with TEE support — verifiable and manipulation-resistant
- Platform fee logic is hardcoded in the smart contract — cannot be changed without a new deployment

---

*Built for the 0G Vibe Coding Hackathon — February 2026*
