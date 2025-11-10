const hre = require("hardhat");

async function main() {
  console.log("🚀 Starting deployment...\n");

  // 1️⃣ Deploy Oracle
  const Oracle = await hre.ethers.getContractFactory("PriceOracle");
  const oracle = await Oracle.deploy();
  await oracle.deployed();
  console.log("✅ Oracle deployed at:", oracle.address);

  // 2️⃣ Deploy Tokens (custom ERC20s)
  const tokensToDeploy = [
    { name: "BTC", contract: "BTC" },
    { name: "ETH", contract: "ETH" },
    { name: "BNB", contract: "BNB" },
    { name: "USDT", contract: "USDT" },
    { name: "SUI", contract: "SUI" },
  ];

  const deployedTokens = {};

  for (const token of tokensToDeploy) {
    const Token = await hre.ethers.getContractFactory(token.contract);
    const deployed = await Token.deploy();
    await deployed.deployed();
    deployedTokens[token.name] = deployed.address;
    console.log(`✅ ${token.name} deployed at:`, deployed.address);
  }

  // 3️⃣ Deploy LendingPool
  const LendingPool = await hre.ethers.getContractFactory("LendingPool");
  const lendingPool = await LendingPool.deploy();
  await lendingPool.deployed();
  console.log("\n✅ LendingPool deployed at:", lendingPool.address);

  // 4️⃣ Deploy BorrowingPool (link to LendingPool + Oracle)
  const BorrowingPool = await hre.ethers.getContractFactory("BorrowingPool");
  const borrowingPool = await BorrowingPool.deploy(lendingPool.address, oracle.address);
  await borrowingPool.deployed();
  console.log("✅ BorrowingPool deployed at:", borrowingPool.address);

  // 5️⃣ Register Tokens in both Pools
  console.log("\n🔗 Registering tokens in LendingPool and BorrowingPool...");

  for (const [symbol, address] of Object.entries(deployedTokens)) {
    const tx1 = await lendingPool.addToken(symbol, address);
    await tx1.wait();

    const tx2 = await borrowingPool.addToken(symbol, address);
    await tx2.wait();

    console.log(`🔹 ${symbol} registered in both pools.`);
  }

  // ✅ Done
  console.log("\n🎉 All contracts deployed successfully!");
  console.log("------------------------------------------");
  console.log("🧠 Addresses Summary:");
  console.log("Oracle:        ", oracle.address);
  console.log("LendingPool:   ", lendingPool.address);
  console.log("BorrowingPool: ", borrowingPool.address);
  console.table(deployedTokens);
  console.log("------------------------------------------");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
