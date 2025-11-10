// scripts/oracleUpdater.js
const { ethers } = require("ethers");
const axios = require("axios");

// 💡 Local Hardhat RPC
const provider = new ethers.providers.JsonRpcProvider("http://127.0.0.1:8545");

// Get the first Hardhat account as signer
async function getWallet() {
  const accounts = await provider.listAccounts();
  return provider.getSigner(accounts[0]);
}

// 🧠 Replace with your deployed Oracle contract address
const ORACLE_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

// Oracle ABI
const ORACLE_ABI = [
  "function updatePrice(string memory symbol, uint256 price) public",
  "function getPrice(string memory symbol) public view returns (uint256, uint256)",
];

// 📊 Fetch live prices from CoinGecko
async function fetchPrices() {
  const url =
    "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,binancecoin,tether,sui&vs_currencies=usd";
  const { data } = await axios.get(url);

  return {
    BTC: data.bitcoin.usd,
    ETH: data.ethereum.usd,
    BNB: data.binancecoin.usd,
    USDT: data.tether.usd,
    SUI: data.sui.usd,
  };
}

// 🔁 Send prices on-chain
async function updatePrices() {
  try {
    const wallet = await getWallet();
    const oracle = new ethers.Contract(ORACLE_ADDRESS, ORACLE_ABI, wallet);
    const prices = await fetchPrices();

    console.log("📊 Live Prices (USD):", prices);

    for (const [symbol, price] of Object.entries(prices)) {
      const tx = await oracle.updatePrice(symbol, Math.floor(price * 1e8)); // Convert to 1e8 precision
      console.log(`⏳ Updating ${symbol}... Tx: ${tx.hash}`);
      await tx.wait();
      console.log(`✅ ${symbol} updated successfully!`);
    }

    console.log("🕒 Next update in 2 minutes...\n");
  } catch (err) {
    console.error("❌ Error updating prices:", err.message);
  }
}

// Run immediately, then every 2 minutes
updatePrices();
setInterval(updatePrices, 2 * 60 * 1000);
