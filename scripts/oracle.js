import { ethers } from "ethers";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();

const ABI = [
  "function updatePrice(string symbol, uint256 price) public",
  "function getPrice(string symbol) public view returns (uint256, uint256)"
];

// connect to blockchain
const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
const oracleContract = new ethers.Contract(
  process.env.ORACLE_CONTRACT_ADDRESS,
  ABI,
  wallet
);

async function sendToSmartContract(priceData) {
  console.log("📤 Sending data to blockchain oracle...");

  try {
    for (const [symbol, info] of Object.entries(priceData)) {
      const price = Math.floor(info.usd * 100); // e.g., $3456.78 → 345678
      const tx = await oracleContract.updatePrice(symbol, price);
      console.log(⏳ Updating ${symbol}... Tx hash: ${tx.hash});
      await tx.wait();
      console.log(✅ ${symbol} updated successfully!);
    }
  } catch (error) {
    console.error("❌ Error sending to blockchain:", error.message);
  }
}

async function fetchPrices() {
  const url =
    "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,binancecoin,tether,sui&vs_currencies=usd";

  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.error("❌ API Error:", response.status, response.statusText);
      return;
    }

    const data = await response.json();
    console.clear();
    console.log("🔄 Updated Prices (USD):", new Date().toLocaleTimeString());
    console.table(data);

    await sendToSmartContract(data);
  } catch (error) {
    console.error("⚠ Error fetching prices:", error.message);
  }
}

// Fetch immediately, then every minute
fetchPrices();
setInterval(fetchPrices, 60000);