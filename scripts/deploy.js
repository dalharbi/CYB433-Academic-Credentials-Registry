const { ethers, network } = require("hardhat");

async function main() {
    if (network.name !== "sepolia") {
        throw new Error("Please use the Sepolia network");
    }

    const [deployer] = await ethers.getSigners();

    console.log("Deploying with account:", deployer.address);

    const balance = await ethers.provider.getBalance(deployer.address);

    console.log(
        "Account balance:",
        ethers.formatEther(balance),
        "ETH"
    );

    if (balance === 0n) {
        throw new Error("Wallet has no Sepolia ETH");
    }

    const CredentialRegistry =
        await ethers.getContractFactory("CredentialRegistry");

    console.log("Deploying CredentialRegistry...");

    const contract = await CredentialRegistry.deploy();

    await contract.waitForDeployment();

    const contractAddress = await contract.getAddress();

    const tx = contract.deploymentTransaction();

    console.log("--------------------------------");
    console.log("Deployment successful!");
    console.log("Network: Sepolia");
    console.log("Contract Address:", contractAddress);
    console.log("Transaction Hash:", tx.hash);
    console.log("--------------------------------");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});