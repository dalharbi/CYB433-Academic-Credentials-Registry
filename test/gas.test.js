const { ethers } = require("hardhat");
const fs = require("fs");

describe("Gas Measurement - After Optimization", function () {
  let registry;
  let issuer;

  const hash = (value) =>
    ethers.keccak256(ethers.toUtf8Bytes(value));

  const institutionHash = hash("university-001");
  const credentialId = hash("credential-001");
  const holderIdHash = hash("holder-001");
  const documentHash = hash("document-001");
  const reasonHash = hash("revocation-reason");

  const results = [];

  function record(label, receipt) {
    results.push(`${label}: ${receipt.gasUsed.toString()} gas`);
  }

  before(async function () {
    const [admin, issuerAccount] = await ethers.getSigners();
    issuer = issuerAccount;

    const Factory = await ethers.getContractFactory("CredentialRegistry");
    const deployment = await Factory.deploy();
    const deployTx = deployment.deploymentTransaction();

    await deployment.waitForDeployment();
    registry = deployment;

    const deployReceipt = await deployTx.wait();
    record("Contract Deployment", deployReceipt);
  });

  it("measures issuer management and credential operations", async function () {
    let tx;
    let receipt;

    tx = await registry.addIssuer(issuer.address, institutionHash);
    receipt = await tx.wait();
    record("addIssuer", receipt);

    tx = await registry.removeIssuer(issuer.address);
    receipt = await tx.wait();
    record("removeIssuer", receipt);

    tx = await registry.addIssuer(issuer.address, institutionHash);
    await tx.wait();

    tx = await registry.connect(issuer).issueCredential(
      credentialId,
      holderIdHash,
      documentHash
    );
    receipt = await tx.wait();
    record("issueCredential", receipt);

    tx = await registry.connect(issuer).revokeCredential(
      credentialId,
      reasonHash
    );
    receipt = await tx.wait();
    record("revokeCredential", receipt);

    const output = [
      "Gas Measurement - After Optimization",
      "Solidity compiler: 0.8.24",
      "EVM target: paris",
      "Optimizer: Enabled",
      "Optimizer runs: 200",
      "",
      ...results
    ].join("\n");

    fs.writeFileSync("gas/gas-after.txt", output + "\n");

    console.log("\n" + output);
  });
});
