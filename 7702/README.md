# EIP-7702 Support Test for Radius

**Quick test to check if Radius supports EIP-7702 (type 0x04) Account Abstraction transactions.**

## What is EIP-7702?

[EIP-7702](https://eips.ethereum.org/EIPS/eip-7702) enables EOAs (externally owned accounts) to temporarily execute smart contract code without deployment. It's the foundation for account abstraction on Ethereum.

**Status**: Deployed on Ethereum mainnet May 7, 2025 (Pectra upgrade)

## Quick Start

### Prerequisites

```bash
node >= 18
pnpm (or npm)
```

### Install Dependencies

```bash
pnpm install
```

### Run Test

```bash
# Test Radius Testnet
pnpm run test:radius

# Test Ethereum Sepolia (for comparison)
pnpm run test:sepolia

# Test against local Anvil
pnpm run test:anvil
```

## What the Test Does

1. Creates a type 0x04 (EIP-7702) transaction
2. Attempts to send it via `eth_sendRawTransaction`
3. Records result: **ACCEPTED** or **REJECTED**

## Interpreting Results

### ✅ ACCEPTED → Radius Supports EIP-7702

```
Status: POST-PECTRA (up-to-date with Ethereum mainnet)
Interpretation: Radius is running Pectra-compatible software
Action: No changes needed - EIP-7702 ready for use
```

### ❌ REJECTED → Radius Does Not Support EIP-7702

```
Status: PRE-PECTRA (outdated relative to Ethereum mainnet)
Interpretation: Radius needs update to Pectra (May 2025+)
Action: Upgrade node software to Pectra version
```

## Configuration

The test uses environment variables from `.env`:

```env
# Ethereum Sepolia
EVM_RPC_URL_11155111=https://...
CLIENT_EVM_PRIVATE_KEY_11155111=0x...

# Radius Testnet
EVM_RPC_URL_1223953=https://rpc.testnet.radiustech.xyz
CLIENT_EVM_PRIVATE_KEY_1223953=0x...

# Anvil
EVM_RPC_URL_31337=http://localhost:8545
CLIENT_EVM_PRIVATE_KEY_31337=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

Set environment variables or create `.env` file:

```bash
export EVM_RPC_URL_1223953="https://rpc.testnet.radiustech.xyz"
export CLIENT_EVM_PRIVATE_KEY_1223953="0xyour_private_key"
```

## Output Example

### If Radius Supports 0x04

```
================================================================================
TESTING EIP-7702 (TYPE 0x04) SUPPORT ON RADIUS
================================================================================

Status: ATTEMPTING TRANSACTION
  RPC: https://rpc.testnet.radiustech.xyz
  Chain ID: 1223953
  Type: 0x04 (EIP-7702)

Result: ✅ ACCEPTED
  Transaction Hash: 0x1234...

Interpretation:
  Radius supports EIP-7702 (post-Pectra)
  Status: UP-TO-DATE with Ethereum mainnet
```

### If Radius Does Not Support 0x04

```
================================================================================
TESTING EIP-7702 (TYPE 0x04) SUPPORT ON RADIUS
================================================================================

Status: ATTEMPTING TRANSACTION
  RPC: https://rpc.testnet.radiustech.xyz
  Chain ID: 1223953
  Type: 0x04 (EIP-7702)

Result: ❌ REJECTED
  Error: RLP_DECODE_ERROR (or TYPE_REJECTED)

Interpretation:
  Radius does NOT support EIP-7702 (pre-Pectra)
  Status: NEEDS UPDATE to Pectra (May 2025+)
```

## Understanding the Result

| Result | Means | Action |
|--------|-------|--------|
| ACCEPTED | Radius supports EIP-7702 | Ready to use type 0x04 |
| REJECTED | Radius doesn't support EIP-7702 | Upgrade node to Pectra |

## References

- **EIP-7702 Spec**: https://eips.ethereum.org/EIPS/eip-7702
- **Pectra Upgrade**: Deployed May 7, 2025 (epoch 364032)
- **Ethereum Mainnet Status**: EIP-7702 LIVE
- **Test Source**: Based on EIP-2718 transaction type registry

## Questions?

If Radius is NOT supporting EIP-7702:
1. Check your Radius node version
2. Confirm it's been updated to Pectra
3. Compare with mainnet behavior (this test includes Sepolia comparison)

If Radius IS supporting EIP-7702:
- You're ready to use account abstraction features
- Ensure clients are updated to handle type 0x04

---

**Last Updated**: December 2025
**Test Version**: 1.0
**Tested Against**: Radius Testnet, Ethereum Sepolia, Anvil
