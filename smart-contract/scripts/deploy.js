const hre = require("hardhat");

async function main() {
  const positions = ["President", "Vice President", "Secretary"];

  const Contract = await hre.ethers.getContractFactory("VoteChain");
  const contract = await Contract.deploy(positions);

  // ⬇️ v6 replacement for .deployed()
  await contract.waitForDeployment();

  console.log("VoteChain deployed to:", await contract.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
