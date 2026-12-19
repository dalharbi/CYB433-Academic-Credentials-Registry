# CYB433 – Academic Credentials Registry

## Project Overview

The Academic Credentials Registry is a blockchain-based system that allows authorized universities to issue academic credentials on-chain as hashes while keeping personal data off-chain.

The system enables anyone to verify a registered academic credential by checking its document hash and active status without exposing the graduate's personal information.
## Roles

- **System Admin:** Adds and removes authorized issuers and can revoke credentials in emergencies. Cannot issue credentials.
- **Authorized Issuer:** An approved university that can issue credentials and revoke its own credentials.
- **Public Verifier:** Can verify credentials and retrieve credential details without modifying the registry.

## Credential Lifecycle

`None → Active → Revoked`

Revocation is permanent and cannot be reversed.

## Business Rules and Privacy

- Only authorized issuers can issue credentials.
- Each credential ID and document hash can be registered only once.
- Credentials are issued with Active status.
- Only the original issuing university, while still authorized, or the Admin can revoke credentials.
- Personal information and original academic documents remain off-chain.
- Only cryptographic hashes are stored on-chain to protect privacy.

## Technologies Used

- Solidity ^0.8.20
- Hardhat
- JavaScript
- Ethers.js
- Sepolia Testnet
- Etherscan
- MetaMask

## Project Structure

```text
CYB433-Academic-Credentials-Registry/
│
├── contracts/
│   └── CredentialRegistry.sol
│
├── test/
│   ├── .gitkeep
│   ├── CredentialRegistry.test.js
│   ├── CredentialRegistry.security.test.js
│   └── gas.test.js
│
├── scripts/
│   └── deploy.js
│
├── audit/
│   ├── .gitkeep
│   ├── slither-initial.txt
│   └── slither-final.txt
│
├── gas/
│   ├── .gitkeep
│   ├── gas-before.txt
│   ├── gas-after.txt
│   └── gas-reporter-after.txt
│
├── .env.example
├── .gitignore
├── hardhat.config.js
├── package.json
├── package-lock.json
├── Project_Links.txt
└── README.md
```

## Installation and Setup

Clone the repository:

```bash
git clone https://github.com/dalharbi/CYB433-Academic-Credentials-Registry.git
cd CYB433-Academic-Credentials-Registry
```

Install dependencies:

```bash
npm install
```

Configure environment variables in a local `.env` file:

```env
SEPOLIA_RPC_URL=
PRIVATE_KEY=
ETHERSCAN_API_KEY=
```

Compile the smart contract:

```bash
npx hardhat compile
```

Run tests:

```bash
npm test
```

Run coverage:

```bash
npm run coverage
```

**Security Note:** Never upload the `.env` file or expose private keys. Use `.env.example` as a template only.

## Sepolia Deployment

- **Network:** Sepolia Testnet
- **Contract Name:** CredentialRegistry
- **Contract Address:**

`0x81101AB8e531721aDB87D9F8b6aa4301adbD2E09`

- **Verified Smart Contract:**

https://sepolia.etherscan.io/address/0x81101AB8e531721aDB87D9F8b6aa4301adbD2E09#code

- **Contract Events and Transactions:**

https://sepolia.etherscan.io/address/0x81101AB8e531721aDB87D9F8b6aa4301adbD2E09#events

## GitHub Repository

https://github.com/dalharbi/CYB433-Academic-Credentials-Registry

## Project Team

| No. | Student Name | Student ID |
|---|---|---|
| 1 | Hajar Mohammed Sultan Al-Mutairi | 4452493 |
| 2 | Jana Ahmed Sulaiman Al-Tayyar | 4452979 |
| 3 | Lama Abdullah Al-Omari | 4454389 |
| 4 | Rahaf Ayman Abdullah Al-Qadi | 4452822 |
| 5 | Reema Manawer Al-Harbi | 4453480 |
| 6 | Dana Fahad Mansour Al-Anzi | 4452304 |
| 7 | Dana Hassan Ali Al-Jabri | 4453065 |
| 8 | Mayar Waleed Al-Jayyar | 4451678 |
| 9 | Lina Khalid Al-Oufi | 4451368 |

## AI Usage Declaration

AI tools were used as assistance during project development, documentation, and troubleshooting. All project members are responsible for reviewing and understanding their contributions.

## Academic Project

**Course:** CYB433
**Project:** Case 1 – Academic Credentials Registry
**Network:** Sepolia Testnet
