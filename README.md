# PayMe Backend

PayMe Backend is the high-performance indexing engine and relational API layer for the PayMe enterprise payment protocol. It synchronizes on-chain Soroban smart contract events into a queryable PostgreSQL database, enabling real-time payroll tracking, DAO governance visibility, and complex multi-sig orchestration.

## Core Responsibilities

- **On-Chain Event Indexing**: Background workers that subscribe to Soroban RPC nodes to ingest `payme_escrow` contract events.
- **Relational API**: Providing a type-safe REST API for the Next.js frontend to query payroll history, signer weights, and DAO structures.
- **Off-Chain Metadata**: Handling organization-level data (names, logos, team structures) that are too expensive to store on-chain.
- **Multi-Sig Orchestration**: Tracking weighted approvals and threshold progress for pending treasury actions.

## 🛠 Technical Stack

- **Framework**: NestJS (Node.js)
- **Language**: TypeScript
- **Database**: PostgreSQL with TypeORM
- **Blockchain**: Stellar SDK (Soroban RPC)
- **Containerization**: Docker & Docker Compose

## 🏗 Architecture

```text
Stellar Network (Soroban) <-> Soroban RPC <-> PayMe Server (Indexer) <-> PostgreSQL
                                                       |
                                                       +--> REST API --> Next.js Frontend
```

## Database Schema Highlights

- **DAOs**: Anchor for organization data and smart contract IDs.
- **PayrollEvents**: Immutable log of on-chain state transitions (Initialized, Funded, Released).
- **SignerGraph**: Relational map of Stellar addresses and their associated weights within specific DAO contexts.

## 🛠 Getting Started

### Prerequisites

- Node.js v20+
- PostgreSQL
- Access to a Soroban RPC node (Mainnet, Testnet, or Futurenet)

### Installation

```bash
cd backend
npm install
```

### Environment Setup

Create a `.env` file in the root:

```env
DATABASE_URL=postgres://user:pass@localhost:5432/payme
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
NETWORK_PASSPHRASE=Test SDF Network ; September 2015
ESCROW_CONTRACT_ID=CC...
```

### Running the Server

```bash
# development
npm run start:dev

# production mode
npm run start:prod
```

## Objectives

This server addresses the "State Queryability" challenge in the Stellar ecosystem. By transforming linear event logs into a relational Signer Graph, we enable DAOs to perform complex financial audits and payroll release schedules that would be computationally prohibitive to perform directly via RPC calls.

## Security

- **Read-Only Indexing**: The indexer logic is strictly decoupled from signing logic.
- **Data Integrity**: Transaction hashes are stored for every record to allow for 1-to-1 verification against the Stellar ledger.
- **Validation**: All off-chain organizational updates are protected by JWT-based authentication mapped to Stellar address ownership.

## 📄 License

MIT