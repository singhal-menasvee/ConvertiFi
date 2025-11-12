// scripts/oracleUpdater.js
const { ethers } = require("ethers");
const axios = require("axios");

// Local Hardhat RPC
const provider = new ethers.providers.JsonRpcProvider("http://127.0.0.1:8545");

// Get signer
async function getWallet() {
  const accounts = await provider.listAccounts();
  return provider.getSigner(accounts[0]);
}

// Oracle contract details
const ORACLE_ADDRESS = "0x1291Be112d480055DaFd8a610b7d1e203891C274";
const ORACLE_ABI = [
  "function updatePrice(string memory symbol, uint256 price) public",
  "function getPrice(string memory symbol) public view returns (uint256, uint256)"
];

// Fetch live prices from CoinGecko
async function fetchPrices() {
  const url = "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,binancecoin,tether,sui&vs_currencies=usd";
  const { data } = await axios.get(url);
  return {
    BTC: data.bitcoin.usd,
    ETH: data.ethereum.usd,
    BNB: data.binancecoin.usd,
    USDT: data.tether.usd,
    SUI: data.sui.usd,
  };
}

// Update prices silently
async function updatePrices() {
  try {
    const wallet = await getWallet();
    const oracle = new ethers.Contract(ORACLE_ADDRESS, ORACLE_ABI, wallet);
    const prices = await fetchPrices();

    for (const [symbol, price] of Object.entries(prices)) {
      const tx = await oracle.updatePrice(symbol, Math.floor(price * 1e8));
      await tx.wait();
    }
  } catch (err) {
    // Silent fail — no console logs
  }
}

updatePrices();
setInterval(updatePrices,  20 * 1000);
