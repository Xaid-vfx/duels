const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying DuelCards contract...");

  // Pyth contract addresses (update for your target network)
  // These are example addresses - replace with actual deployed addresses
  const PYTH_ADDRESS = "0x4305FB66699C3B2702D4d05CF36551390A4c69C6"; // Ethereum Sepolia
  const ENTROPY_ADDRESS = "0x41c9e39574F40Ad34c79f1C99B66A45eFB830d4c"; // Update with actual entropy address

  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  console.log("Account balance:", ethers.formatEther(await deployer.provider.getBalance(deployer.address)));

  const DuelCards = await ethers.getContractFactory("DuelCards");
  const duelCards = await DuelCards.deploy(PYTH_ADDRESS, ENTROPY_ADDRESS);

  await duelCards.waitForDeployment();
  const contractAddress = await duelCards.getAddress();

  console.log("DuelCards deployed to:", contractAddress);
  console.log("Pyth address:", PYTH_ADDRESS);
  console.log("Entropy address:", ENTROPY_ADDRESS);

  // Verify deployment
  console.log("Verifying deployment...");
  const cardCount = await duelCards.allCards(0);
  console.log("First card:", cardCount);

  console.log("\nDeployment successful!");
  console.log("Update CONTRACT_ADDRESS in app.js to:", contractAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });