const hre = require("hardhat");

async function main() {
  const contractAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512"; // change if needed
  const [deployer] = await hre.ethers.getSigners();

  const voteChain = await hre.ethers.getContractAt("VoteChain", contractAddress, deployer);

  // Add candidates
  let tx = await voteChain.addCandidate("Alice", "President");
  await tx.wait();

  tx = await voteChain.addCandidate("Bob", "Vice President");
  await tx.wait();

  console.log("✅ Candidates added!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
