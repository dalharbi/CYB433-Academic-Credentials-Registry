# CYB433 — Academic Credentials Registry

Case 1 project: authorized universities issue academic credentials
on-chain as hashes (personal data stays off-chain), and anyone can
verify a presented credential without exposing the graduate's data.

## Roles
- **System Admin** — adds/removes authorized issuers, emergency revocation. Cannot issue.
- **Authorized Issuer** — a university approved by the Admin; issues and revokes its own credentials.
- **Public Verifier** — read-only verification.

Credential lifecycle: `None -> Active -> Revoked` (revocation is terminal).

## Setup
```bash
npm install
npx hardhat compile
npm test
npm run coverage
```

## Structure
- `contracts/CredentialRegistry.sol` — contract (Student 1 skeleton; Students 2-4 implement the TODO bodies)
- `test/` — tests
- `scripts/deploy.js` — deployment
- `audit/`, `gas/` — security analysis and gas reports
- `docs/architecture.md` — Student 1 architecture, data model and access-control matrix

> Declare AI assistance in the final report as required by the brief.
