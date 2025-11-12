// scripts/showPrices.js
const { ethers } = require("ethers");

const provider = new ethers.providers.JsonRpcProvider("http://127.0.0.1:8545");

const ORACLE_ADDRESS = "0x1291Be112d480055DaFd8a610b7d1e203891C274"; // same as before
const ORACLE_ABI = [
  "function getPrice(string symbol) public view returns (uint256, uint256)",
];

const oracle = new ethers.Contract(ORACLE_ADDRESS, ORACLE_ABI, provider);

async function showPrices() {
  const symbols = ["BTC", "ETH", "BNB", "USDT", "SUI"];

  while (true) {
    
    console.log("🔍 Live Prices from Blockchain:", new Date().toLocaleTimeString());
    console.log("--------------------------------------------------");

    for (const symbol of symbols) {
      const [price, timestamp] = await oracle.getPrice(symbol);
      const priceUSD = (price / 1e8).toFixed(4);
      const time = new Date(timestamp * 1000).toLocaleTimeString();
      console.log(`${symbol.padEnd(6)} : $${priceUSD}   (⏱ updated ${time})`);
    }

    console.log("\n⏳ Refreshing in 20 seconds...");
    await new Promise((resolve) => setTimeout(resolve, 20000));

  }
}

showPrices().catch(console.error);
