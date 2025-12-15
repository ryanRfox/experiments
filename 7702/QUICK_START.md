# EIP-7702 Test - Quick Start (2 minutes)

## Setup

```bash
# 1. Copy environment file
cp .env.example .env

# 2. Edit .env with your Radius RPC and private key
# (Or set as shell variables)
export EVM_RPC_URL_1223953=https://rpc.testnet.radiustech.xyz
export CLIENT_EVM_PRIVATE_KEY_1223953=0xyour_key

# 3. Install dependencies
pnpm install
```

## Test Radius

```bash
pnpm test:radius
```

## Result Interpretation

**✅ ACCEPTED** → Radius supports EIP-7702 (Pectra-compatible)
**❌ REJECTED** → Radius doesn't support EIP-7702 (needs upgrade)

## Compare with Mainnet

```bash
# Test against Ethereum Sepolia testnet
pnpm test:sepolia

# Test against local Anvil
pnpm test:anvil
```

## That's It

The script does one thing: tries to send a type 0x04 transaction to your network and tells you if it works.

See README.md for full documentation.
