// Simple deployment script for local testing
const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Deploying DuelCards contract locally...");

  // For local testing, use mock addresses
  const MOCK_PYTH_ADDRESS = "0x1000000000000000000000000000000000000000";
  const MOCK_ENTROPY_ADDRESS = "0x2000000000000000000000000000000000000000";

  try {
    const [deployer] = await ethers.getSigners();
    console.log("Deploying with account:", deployer.address);
    console.log("Account balance:", ethers.formatEther(await deployer.provider.getBalance(deployer.address)));

    // Deploy a simplified version for testing
    const SimpleCardGame = await ethers.getContractFactory("SimpleCardGame");
    const game = await SimpleCardGame.deploy();
    
    await game.waitForDeployment();
    const contractAddress = await game.getAddress();

    console.log("✅ SimpleCardGame deployed to:", contractAddress);
    console.log("\n📝 Update app.js:");
    console.log(`const CONTRACT_ADDRESS = "${contractAddress}";`);
    console.log(`const MOCK_MODE = false;`);

  } catch (error) {
    console.error("❌ Deployment failed:", error.message);
    console.log("\n💡 For hackathon demo, keep MOCK_MODE = true in app.js");
    console.log("   This will simulate Pyth Entropy with local randomness");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });