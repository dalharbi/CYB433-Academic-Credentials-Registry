# CYB433 – Academic Credentials Registry

## Project Overview

The Academic Credentials Registry is a blockchain-based system that allows authorized universities to issue academic credentials on-chain as cryptographic hashes while keeping personal data and original documents off-chain.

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
- Revoked credentials cannot be reactivated.

## Technologies Used

- Solidity 0.8.24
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

## Smart Contract Functions

The CredentialRegistry smart contract provides the following main functions:

### Issuer Management

- `addIssuer()` – Adds an authorized university.
- `removeIssuer()` – Removes an authorized university.
- `isAuthorizedIssuer()` – Checks whether an issuer is authorized.

### Credential Management

- `issueCredential()` – Registers a new academic credential.
- `getCredential()` – Retrieves stored credential information.
- `verifyCredential()` – Verifies whether a credential is active and its document hash matches.
- `revokeCredential()` – Permanently revokes a credential.

### Security Mechanisms

- Role-based access control.
- Custom error handling.
- Duplicate credential ID prevention.
- Duplicate document hash prevention.
- Zero-address and empty-hash validation.
- Restricted credential revocation.
- Prevention of invalid credential status transitions.

## Testing and Code Coverage

The smart contract test suite was executed successfully.

### Test Results

- **Total Tests Passed:** 41/41

### Code Coverage Results

| Coverage Metric | Result |
|---|---:|
| Statement Coverage | 100% |
| Branch Coverage | 100% |
| Function Coverage | 100% |
| Line Coverage | 100% |

All reported coverage metrics reached 100%, with no uncovered lines reported in the coverage results.

## Sepolia Deployment

- **Network:** Sepolia Testnet
- **Contract Name:** CredentialRegistry
- **Contract Address:**

`0xa9f6aa63965c335B152ea796f5725ea43ff5255B`

- **Verified Smart Contract:**

https://sepolia.etherscan.io/address/0xa9f6aa63965c335B152ea796f5725ea43ff5255B#code

- **Contract Events and Transactions:**

https://sepolia.etherscan.io/address/0xa9f6aa63965c335B152ea796f5725ea43ff5255B#events

- **Deployment Status:** Successfully deployed and verified on Sepolia Testnet.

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