const { ethers } = require("ethers");
const axios = require("axios");
const PriceOracleJSON = require("../artifacts/contracts/PriceOracle.sol/PriceOracle.json");

// Connect to Hardhat local node
const provider = new ethers.providers.JsonRpcProvider("http://127.0.0.1:8545");

// Use first Hardhat account
async function getWallet() {
  const accounts = await provider.listAccounts();
  return provider.getSigner(accounts[0]);
}


const contractAddress = "0x610178dA211FEF7D417bC0e6FeD39F05609AD788";

async function getContract() {
  const signer = await getWallet();
  return new ethers.Contract(contractAddress, PriceOracleJSON.abi, signer);
}

async function fetchPrices() {
  const url =
    "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,binancecoin,tether,sui&vs_currencies=usd";

  const { data } = await axios.get(url);

  const prices = {
    BTC: data.bitcoin.usd,
    ETH: data.ethereum.usd,
    BNB: data.binancecoin.usd,
    USDT: data.tether.usd,
    SUI: data.sui.usd,
  };

  console.log("📊 Fetched Prices:", prices);
  return prices;
}

async function updatePrices() {
  try {
    const oracle = await getContract();
    const prices = await fetchPrices();

    for (const [symbol, price] of Object.entries(prices)) {
      const tx = await oracle.updatePrice(symbol, Math.floor(price * 1e8)); // 1e8 precision
      console.log(`⏳ Updating ${symbol}... Tx: ${tx.hash}`);
      await tx.wait();
      console.log(`✅ Updated ${symbol}: $${price}`);
    }

    console.log("🕒 Next update in 2 minutes...\n");
  } catch (error) {
    console.error("❌ Error updating prices:", error);
  }
}


updatePrices();
setInterval(updatePrices, 2 * 60 * 1000);
