// The default Fuji endpoint inside some wallets answers with a block page.
// Read from another public endpoint; the wallet is only asked for accounts and signing.
const RPC = 'https://avalanche-fuji-c-chain-rpc.publicnode.com';
const READS = ['eth_call', 'eth_estimateGas', 'eth_getCode', 'eth_getLogs', 'eth_blockNumber',
  'eth_getBalance', 'eth_gasPrice', 'eth_getTransactionByHash', 'eth_getTransactionReceipt', 'eth_getBlockByNumber'];

export const readViaRpc = (wallet) => ({
  isMetaMask: wallet.isMetaMask,
  async request({ method, params }) {
    if (!READS.includes(method)) return wallet.request({ method, params });

    const response = await fetch(RPC, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params: params || [] }),
    });
    const { result, error } = await response.json();
    if (error) throw error;
    return result;
  },
});
