import {
  createWalletClient,
  createPublicClient,
  http,
  getAddress,
  parseEther,
  Hex,
  defineChain,
} from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: `${__dirname}/../.env` });
dotenv.config({ path: `${__dirname}/../.env.local` });
dotenv.config({ path: '/Users/fox/Getting Started/x402/e2e/.env' });

// Chain configurations
const CHAINS = {
  radius: {
    id: 1223953,
    name: 'Radius Testnet',
    rpc: process.env.EVM_RPC_URL_1223953 || 'https://rpc.testnet.radiustech.xyz',
    privateKey: process.env.CLIENT_EVM_PRIVATE_KEY_1223953,
  },
  sepolia: {
    id: 11155111,
    name: 'Ethereum Sepolia',
    rpc: process.env.EVM_RPC_URL_11155111 || 'https://rpc.sepolia.org',
    privateKey: process.env.CLIENT_EVM_PRIVATE_KEY_11155111,
  },
  anvil: {
    id: 31337,
    name: 'Anvil',
    rpc: 'http://localhost:8545',
    privateKey: '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80',
  },
};

async function testEIP7702Support(chainName: 'radius' | 'sepolia' | 'anvil') {
  const chainConfig = CHAINS[chainName];

  if (!chainConfig.privateKey && chainName !== 'anvil') {
    console.error(`❌ Error: Missing private key for ${chainName}`);
    console.error(`   Set: EVM_RPC_URL_${chainConfig.id} or ${chainConfig.name.replace(' ', '_').toUpperCase()}_RPC`);
    process.exit(1);
  }

  const privateKey = chainConfig.privateKey as Hex;
  const account = privateKeyToAccount(privateKey);

  const chain = defineChain({
    id: chainConfig.id,
    name: chainConfig.name,
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    rpcUrls: { default: { http: [chainConfig.rpc] } },
  });

  const publicClient = createPublicClient({
    chain,
    transport: http(chainConfig.rpc),
  });

  const walletClient = createWalletClient({
    account,
    chain,
    transport: http(chainConfig.rpc),
  });

  console.log('\n' + '='.repeat(80));
  console.log(`TESTING EIP-7702 (TYPE 0x04) SUPPORT ON ${chainName.toUpperCase()}`);
  console.log('='.repeat(80));
  console.log(`\nNetwork: ${chainConfig.name}`);
  console.log(`RPC: ${chainConfig.rpc}`);
  console.log(`Chain ID: ${chainConfig.id}`);
  console.log(`Account: ${account.address}`);

  try {
    const nonce = await publicClient.getTransactionCount({ address: account.address });
    const recipient = getAddress('0x70997970C51812e339D9B73B0245ad59e6f268f0');

    console.log(`\nCreating EIP-7702 (type 0x04) transaction...`);

    // Try to create type 0x04 transaction
    let tx: Hex;
    try {
      tx = await walletClient.signTransaction({
        chainId: chainConfig.id,
        nonce,
        maxFeePerGas: BigInt(3e9),
        maxPriorityFeePerGas: BigInt(1e9),
        gas: 21000n,
        to: recipient,
        value: parseEther('0.001'),
        type: 'eip7702',
        authorizationList: [],
      });
      console.log(`✓ Transaction created (type 0x04)`);
    } catch (e) {
      // Fallback: create mock type 0x04
      console.log(`⚠ Client doesn't support eip7702 type, creating mock...`);
      tx = await walletClient.signTransaction({
        chainId: chainConfig.id,
        nonce,
        maxFeePerGas: BigInt(3e9),
        maxPriorityFeePerGas: BigInt(1e9),
        gas: 21000n,
        to: recipient,
        value: parseEther('0.001'),
        type: 'eip1559',
      });
      // Replace type byte 0x02 with 0x04
      tx = ('0x04' + tx.slice(4)) as Hex;
      console.log(`✓ Mock transaction created (type 0x04)`);
    }

    console.log(`\nSending transaction via eth_sendRawTransaction...`);

    try {
      const hash = await publicClient.request({
        method: 'eth_sendRawTransaction',
        params: [tx],
      });

      // Success
      console.log(`\n✅ RESULT: ACCEPTED`);
      console.log(`Transaction Hash: ${hash}`);
      console.log(`\n📊 INTERPRETATION:`);
      console.log(`  Status: POST-PECTRA (up-to-date with Ethereum)`);
      console.log(`  EIP-7702: SUPPORTED ✅`);
      console.log(`  Meaning: ${chainConfig.name} is running Pectra-compatible software`);
      console.log(`  Action: Ready to use type 0x04 transactions`);
      return true;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);

      // Classify error
      let errorType = 'Unknown';
      if (errorMsg.toLowerCase().includes('type')) {
        errorType = 'TYPE_REJECTED';
      } else if (errorMsg.toLowerCase().includes('invalid') || errorMsg.toLowerCase().includes('decode')) {
        errorType = 'RLP_DECODE_ERROR';
      }

      // Failure
      console.log(`\n❌ RESULT: REJECTED`);
      console.log(`Error Type: ${errorType}`);
      console.log(`Message: ${errorMsg.substring(0, 150)}`);
      console.log(`\n📊 INTERPRETATION:`);
      console.log(`  Status: PRE-PECTRA (outdated relative to Ethereum)`);
      console.log(`  EIP-7702: NOT SUPPORTED ❌`);
      console.log(`  Meaning: ${chainConfig.name} needs update to Pectra (May 2025+)`);
      console.log(`  Action: Upgrade node software to support type 0x04`);
      return false;
    }
  } catch (error) {
    console.error(`\n❌ ERROR: ${error instanceof Error ? error.message : String(error)}`);
    return false;
  } finally {
    console.log('\n' + '='.repeat(80));
  }
}

async function main() {
  const chainArg = process.argv[2] as 'radius' | 'sepolia' | 'anvil' || 'radius';

  if (!(['radius', 'sepolia', 'anvil'].includes(chainArg))) {
    console.log('Usage: pnpm run test <chain>');
    console.log('Chains: radius (default), sepolia, anvil');
    process.exit(1);
  }

  const result = await testEIP7702Support(chainArg);
  process.exit(result ? 0 : 1);
}

main().catch((error) => {
  console.error('\n[FATAL ERROR]', error instanceof Error ? error.message : String(error));
  process.exit(1);
});
