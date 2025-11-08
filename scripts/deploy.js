const hre = require("hardhat");

async function main() {
  const Oracle = await hre.ethers.getContractFactory("PriceOracle");
  const oracle = await Oracle.deploy();

  await oracle.deployed();

  console.log("✅ Oracle deployed to:", oracle.address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Error:", error);
    process.exit(1);
  });
