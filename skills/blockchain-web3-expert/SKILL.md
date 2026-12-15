---
name: blockchain-web3-expert
description: "Web3 and dApp integration: viem, wagmi v2, ethers.js, and contracts / Integrasi Web3 dan dApp: viem, wagmi v2, ethers.js, dan smart contracts."
author: "Roedy Rustam"
version: "5.2.0"

---

# Blockchain & Web3 dApp Expert (EVM & Viem Standard 2026)

[English](#english) | [Bahasa Indonesia](#bahasa-indonesia)

---

<a name="english"></a>
## English

### Orchestration & Integration
Connects and orchestrates with domain skills:
- **UI & dApp Components**: `senior-frontend`, `design-system-architect`, `ui-ux-pro-max`, `modern-web-guidance`, and `anti-slop` for RainbowKit / Reown AppKit wallet connect modals, transaction progress toasts, gas fee badges, and 5-state interactive contract buttons.
- **Visual Auditing**: `visual-ui-auditor` for verifying wallet modal responsive sheets, contrast ratios, and tabular numerals (`tabular-nums`) for balances and token amounts.
- **Identity & Auth**: `authentication-identity-expert` for Sign-In with Ethereum (SIWE / ERC-4361) and session cookie persistence.
- **Resilience & Security**: `error-resilience-expert` for RPC failover transports and `post-quantum-crypto-migrator` for future-proof cryptography.
- **Lifecycle**: `brainstorming` and `zero-to-prod-orchestrator` for dApp product roadmaps.
- **Cross-Domain Synergy & Subagent Swarm Integration**: `agentic-m2m-settlement`, `double-entry-ledger-fintech-expert`, `typescript-expert`, `zero-trust-secret-vault`, `ecommerce-expert`
- **Formal Mathematical Proof Gating**: Connects to `formal-spec-z3-verifier` and  to mathematically prove state invariants and eliminate edge-case exploits.

### Description
Production guide for architecting decentralized applications (dApps) across EVM-compatible blockchains (Ethereum, Base, Arbitrum, Optimism, Polygon). Focuses on lightweight, type-safe contract interactions using **viem** and **wagmi v2**, seamless multi-wallet modal integration (**RainbowKit / Reown AppKit**), Sign-In with Ethereum (**SIWE / ERC-4361**), optimistic transaction UI lifecycles, gas fee estimation, and resilient multi-RPC fallback configurations.

### Trigger Conditions
- Integrating Web3 wallet connection buttons (MetaMask, Coinbase, Rainbow, Rabby, WalletConnect).
- Executing type-safe smart contract reads and state-changing writes (ERC-20, ERC-721, ERC-1155).
- Implementing cryptographic wallet authentication via SIWE (Sign-In with Ethereum).
- Handling RPC node rate-limiting, user rejection errors, and re-org resilience.

### Wagmi v2 & Viem Multi-Chain Configuration

> **Code Blueprint #2** (`typescript`, 19 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-2).

### Sign-In with Ethereum (SIWE / ERC-4361) Verification Route

> **Code Blueprint #3** (`typescript`, 22 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-3).

### Type-Safe Smart Contract Hook (Wagmi v2)

> **Code Blueprint #1** (`tsx`, 36 lines): See full production template in [references/blueprints.md](references/blueprints.md#blueprint-1).

### Hard Guardrails (Declarative Invariants)
1. **Mandatory Integer Minor Units & BigInt Math**:
   - Token balances, gas quantities, and smart contract inputs MUST be represented as `bigint` minor units (e.g., Wei via `parseUnits`). Floating-point arithmetic (`Number`, `parseFloat`) on token values is strictly prohibited to prevent loss-of-precision vulnerabilities.
2. **Mandatory Pre-Flight Transaction Simulation**:
   - Contract write operations MUST invoke client simulation (`publicClient.simulateContract`) before opening user wallet signing prompts. Prompting users with unsimulated transactions that fail on-chain and waste gas fees is strictly forbidden.
3. **Zero Private Key or Seed Phrase Exposure in Client Code**:
   - Client-side code and browser bundles MUST NOT instantiate local accounts with raw private keys or mnemonics. All user transactions MUST delegate to injected, connector-based (EIP-6963), or session-based wallet abstractions.
4. **Mandatory Multi-RPC Fallback Transports**:
   - Production Viem/Wagmi client configurations MUST configure `fallback([...])` transports with multiple independent RPC node endpoints. Hardcoding a single public RPC URL vulnerable to rate-limiting is prohibited.


---
---

<a name="bahasa-indonesia"></a>
## Bahasa Indonesia

Panduan lengkap, pola produksi, dan contoh kode dalam Bahasa Indonesia untuk skill `blockchain-web3-expert` tersedia melalui Progressive Disclosure di [references/id.md](references/id.md).
