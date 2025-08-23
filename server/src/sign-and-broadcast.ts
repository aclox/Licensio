import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import {
  makeContractCall,
  broadcastTransaction,
  stringUtf8CV,
  uintCV,
} from '@stacks/transactions';
import { createNetwork, STACKS_DEVNET } from '@stacks/network';

const app = express();
app.use(cors());
app.use(express.json());

const API_URL = process.env.API_URL || 'http://localhost:20443';
const DEPLOYER = process.env.DEPLOYER || '';
const BUYER_PRIV = process.env.BUYER_PRIV || '';
const CONTRACT = process.env.CONTRACT || 'ip-licensing-v2';

// Stacks v7 network API: build a devnet network and override baseUrl
const network = createNetwork({ network: STACKS_DEVNET, client: { baseUrl: API_URL } });

function ensure(cond: any, msg: string) {
  if (!cond) throw new Error(msg);
}

app.get('/health', (_req, res) => res.json({ ok: true }));

// Get buyer address and balance
app.get('/info', async (_req, res) => {
  try {
    ensure(BUYER_PRIV, 'BUYER_PRIV not set');
    const { getAddressFromPrivateKey } = await import('@stacks/transactions');
    const buyerAddr = getAddressFromPrivateKey(BUYER_PRIV as any, STACKS_DEVNET);
    res.json({ 
      buyer: buyerAddr, 
      deployer: DEPLOYER,
      contract: CONTRACT,
      faucet_url: `${API_URL}/extended/v1/faucets/stx?address=${buyerAddr}&amount=5000000`
    });
  } catch (e: any) {
    res.status(500).json({ error: String(e?.message || e) });
  }
});

app.post('/register-work', async (req, res) => {
  try {
    ensure(DEPLOYER && BUYER_PRIV, 'DEPLOYER/BUYER_PRIV not set');
    const { uri } = req.body || {};
    const tx = await makeContractCall({
      contractAddress: DEPLOYER,
      contractName: CONTRACT,
      functionName: 'register-work',
      functionArgs: [stringUtf8CV(uri || 'ipfs://demo-cid')],
      senderKey: BUYER_PRIV,
      network,
      postConditionMode: 'deny',
    });
    const resp = await broadcastTransaction({ transaction: tx, network });
    res.json(resp);
  } catch (e: any) {
    res.status(500).json({ error: String(e?.message || e) });
  }
});

app.post('/create-template', async (req, res) => {
  try {
    ensure(DEPLOYER && BUYER_PRIV, 'DEPLOYER/BUYER_PRIV not set');
    const { price = 1000, duration = 144, terms = 'weekly use rights' } = req.body || {};
    const tx = await makeContractCall({
      contractAddress: DEPLOYER,
      contractName: CONTRACT,
      functionName: 'create-template',
      functionArgs: [uintCV(Number(price)), uintCV(Number(duration)), stringUtf8CV(String(terms))],
      senderKey: BUYER_PRIV,
      network,
      postConditionMode: 'deny',
    });
    const resp = await broadcastTransaction({ transaction: tx, network });
    res.json(resp);
  } catch (e: any) {
    res.status(500).json({ error: String(e?.message || e) });
  }
});

app.post('/purchase', async (req, res) => {
  try {
    ensure(DEPLOYER && BUYER_PRIV, 'DEPLOYER/BUYER_PRIV not set');
    const { templateId = 1, workId = 1, uri = 'license://u1' } = req.body || {};
    const tx = await makeContractCall({
      contractAddress: DEPLOYER,
      contractName: CONTRACT,
      functionName: 'purchase-license',
      functionArgs: [uintCV(Number(templateId)), uintCV(Number(workId)), stringUtf8CV(String(uri))],
      senderKey: BUYER_PRIV,
      network,
      postConditionMode: 'deny',
    });
    const resp = await broadcastTransaction({ transaction: tx, network });
    res.json(resp);
  } catch (e: any) {
    res.status(500).json({ error: String(e?.message || e) });
  }
});

const port = Number(process.env.PORT || 8787);
app.listen(port, () => console.log(`signer server running on :${port}`));


