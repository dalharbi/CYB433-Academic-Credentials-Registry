# CYB433 — Student 1 Architecture Pack

## Academic Credentials Registry

> Working draft for Student 1 to review, adapt, and be able to explain. Declare AI assistance in the final report as required by the project brief.

## 1. Locked design decisions

The system lets authorized universities issue academic credentials and lets anyone verify a presented credential without placing the graduate's personal data on a public blockchain.

The design answers the domain security challenge as follows:

- **Who is trusted to issue?** Only a university address authorized by the System Admin.
- **How is a credential withdrawn?** The issuing university can revoke its own credential. The System Admin can also revoke in an emergency, for example if an issuer is compromised or removed.
- **How is privacy protected?** Names, student numbers, and credential documents remain off-chain. The contract stores only hashes and the minimum metadata needed for verification.

## 2. Roles

| Role | Description | Privileges |
|---|---|---|
| System Admin | Governs the registry. Set to the deployer in the constructor. | Add/remove issuers, start admin transfer, emergency-revoke a credential. Cannot issue credentials. |
| Authorized Issuer | A university wallet approved by the Admin. | Issue credentials and revoke credentials it issued. |
| Public Verifier | Any employer, institution, or member of the public. | Read credential status and verify a presented document hash. No state-changing privileges. |

The Admin address must not also be an Authorized Issuer. This separation of duties prevents one account from both approving itself and issuing credentials.

## 3. Architecture diagram

```mermaid
flowchart LR
    Admin["System Admin"] -->|"add / remove issuer<br/>emergency revoke"| Contract["CredentialRegistry<br/>Solidity contract"]
    University["Authorized University<br/>Issuer"] -->|"issue / revoke own credential"| Contract
    Graduate["Graduate"] -->|"presents credential document<br/>and verification data off-chain"| Verifier["Public Verifier"]
    Verifier -->|"verifyCredential(id, documentHash)"| Contract
    University -->|"stores document and<br/>personal data off-chain"| OffChain["University / Graduate<br/>Off-chain storage"]
    Contract -->|"stores hashes, issuer,<br/>timestamps, status, events"| Chain["Ethereum / Sepolia"]
```

### Credential lifecycle

```mermaid
stateDiagram-v2
    [*] --> None: credential ID does not exist
    None --> Active: authorized issuer issues credential
    Active --> Revoked: issuing university or Admin revokes
    Revoked --> [*]: terminal state; cannot be reactivated
```

`None` is the default value for a non-existent mapping entry and is used to detect missing credentials. There is deliberately no `Expired` state because an academic degree does not normally expire, and no reactivation transition because a revoked credential must not silently become valid again.

## 4. Data model

### Enum

```solidity
enum CredentialStatus {
    None,
    Active,
    Revoked
}
```

### Structs

```solidity
struct Issuer {
    bool isAuthorized;
    uint64 authorizedAt;
    bytes32 institutionIdHash;
}

struct Credential {
    address issuer;
    uint64 issuedAt;
    CredentialStatus status;
    bytes32 documentHash;
    bytes32 holderIdHash;
    bytes32 revocationReasonHash;
    uint64 revokedAt;
}
```

The credential ID is the mapping key, so it is not stored again inside the struct. This avoids duplicate storage and helps later gas optimization. `issuer`, `issuedAt`, and `status` are placed together so they can be packed into one storage slot.

### State variables and mappings

```solidity
address public admin;
address public pendingAdmin;

mapping(address => Issuer) public issuers;
mapping(bytes32 => Credential) public credentials;
mapping(bytes32 => bool) public documentHashUsed;
```

- `issuers` records which university addresses may issue credentials.
- `credentials` stores one credential record per unique credential ID.
- `documentHashUsed` prevents the same credential document from being registered twice under different IDs.
- `pendingAdmin` supports a two-step admin transfer, reducing the risk of transferring control to a wrong or inaccessible address.

## 5. Function signatures

```solidity
constructor()

function transferAdmin(address newAdmin) external onlyAdmin
function acceptAdmin() external

function addIssuer(address issuer, bytes32 institutionIdHash) external onlyAdmin
function removeIssuer(address issuer) external onlyAdmin
function isAuthorizedIssuer(address issuer) external view returns (bool)

function issueCredential(
    bytes32 credentialId,
    bytes32 holderIdHash,
    bytes32 documentHash
) external onlyAuthorizedIssuer

function verifyCredential(
    bytes32 credentialId,
    bytes32 documentHash
) external view returns (bool)

function getCredential(bytes32 credentialId)
    external
    view
    returns (Credential memory)

function revokeCredential(bytes32 credentialId, bytes32 reasonHash) external
```

`revokeCredential` does not use `onlyAuthorizedIssuer` alone because two callers are allowed: the authorized university that issued the credential, or the Admin performing an emergency revocation. The function must check this rule explicitly.

## 6. Events

An event is emitted for every state change:

```solidity
event AdminTransferStarted(address indexed currentAdmin, address indexed pendingAdmin);
event AdminTransferred(address indexed previousAdmin, address indexed newAdmin);
event IssuerAdded(address indexed issuer, bytes32 institutionIdHash);
event IssuerRemoved(address indexed issuer);
event CredentialIssued(
    bytes32 indexed credentialId,
    address indexed issuer,
    bytes32 documentHash
);
event CredentialRevoked(
    bytes32 indexed credentialId,
    address indexed issuer,
    bytes32 reasonHash
);
```

In `CredentialRevoked`, `issuer` means the original issuing university, even when the Admin performs an emergency revocation. The transaction sender remains visible on-chain.

## 7. Custom errors

```solidity
error ZeroAddress();
error Unauthorized();
error IssuerAlreadyExists();
error IssuerNotFound();
error EmptyHash();
error CredentialAlreadyExists();
error DocumentHashAlreadyUsed();
error CredentialNotFound();
error InvalidStatusTransition();
error NotCredentialIssuer();
```

Custom errors are clearer for tests using `revertedWithCustomError` and are normally cheaper than long revert strings.

## 8. Business rules

1. The deployer becomes the first Admin.
2. Only the Admin can add or remove an issuer.
3. The zero address cannot be Admin, pending Admin, or an issuer.
4. The Admin cannot be added as an issuer, and an authorized issuer cannot become Admin. This preserves separation of duties.
5. Adding an already authorized issuer is rejected. A previously removed issuer may be authorized again.
6. Removing an issuer prevents new issuance by that issuer but does not automatically invalidate credentials it issued while authorized.
7. Only an authorized issuer can issue a credential.
8. `credentialId`, `holderIdHash`, and `documentHash` must all be non-zero.
9. A credential ID can be used only once.
10. A document hash can be registered only once, preventing duplicate claims for the same document.
11. A newly issued credential starts as `Active`, with `issuer = msg.sender` and `issuedAt = block.timestamp`.
12. `verifyCredential` returns `true` only when the credential exists, is `Active`, and the supplied document hash matches the stored hash. It returns `false` for a missing credential, a revoked credential, or a mismatched hash.
13. `getCredential` reverts with `CredentialNotFound` when the ID does not exist.
14. Only the issuing university, while still authorized, or the Admin in an emergency can revoke a credential.
15. `reasonHash` must be non-zero. The readable revocation reason stays off-chain; only its hash is stored.
16. Revocation sets the status to `Revoked`, records `revokedAt`, stores `reasonHash`, and emits `CredentialRevoked`.
17. A revoked credential cannot be revoked again or reactivated.
18. Admin transfer is two-step: the current Admin nominates `pendingAdmin`, and the pending Admin must call `acceptAdmin`.

## 9. Access-control matrix

| Function | Admin | Authorized Issuer | Public |
|---|:---:|:---:|:---:|
| `transferAdmin` | Yes | No | No |
| `acceptAdmin` | Pending Admin only | No, unless separately nominated and not an issuer | No |
| `addIssuer` | Yes | No | No |
| `removeIssuer` | Yes | No | No |
| `isAuthorizedIssuer` | Yes | Yes | Yes |
| `issueCredential` | No | Yes | No |
| `verifyCredential` | Yes | Yes | Yes |
| `getCredential` | Yes | Yes | Yes |
| `revokeCredential` | Emergency: any credential | Own credentials only | No |

## 10. Privacy and off-chain data

The following must **not** be stored in plain text on-chain:

- Graduate name
- National ID or student number
- Degree certificate or transcript
- Email address, phone number, or other personal data
- Readable revocation reason

Instead:

- `documentHash` is a hash of the credential document and verification secret/salt held off-chain.
- `holderIdHash` is a salted hash of the holder identifier. A plain hash of a predictable student number would be vulnerable to guessing, so a secret salt is required.
- `institutionIdHash` identifies the institution without storing unnecessary institutional details on-chain.
- `revocationReasonHash` lets an authorized party prove the recorded reason later without publishing sensitive details.

A verifier receives the credential document and any required verification data from the graduate off-chain, computes the hash, and calls `verifyCredential`. The public can confirm authenticity and status without the contract revealing the graduate's personal information.

## 11. Project setup owned by Student 1

- Contract file: `contracts/CredentialRegistry.sol`
- Solidity: `^0.8.20`; Hardhat compiler configured to `0.8.24`
- Hardhat project with a public GitHub repository
- Required repository folders/files:
  - `contracts/`
  - `test/`
  - `scripts/deploy.js`
  - `hardhat.config.js`
  - `package.json`
  - `.env.example` with empty values
  - `.gitignore`
  - `audit/`
  - `gas/`
  - `README.md`
- `package.json` scripts:

```json
{
  "scripts": {
    "test": "hardhat test",
    "coverage": "hardhat coverage"
  }
}
```

- `.gitignore` must include at least:

```gitignore
node_modules
.env
cache
artifacts
coverage
```

- The contract skeleton must compile before handoff.
- Student 1 commits the architecture, skeleton, and project setup under their own GitHub account.

## 12. Handoff boundaries

- **Student 2:** Implements Admin/issuer access control, custom modifiers, issuer authorization/removal, admin transfer, validation, and related events.
- **Student 3:** Implements credential issuance, duplicate prevention, input validation, and issuance events.
- **Student 4:** Implements verification, credential retrieval, revocation rules, lifecycle transitions, and privacy justification.
- **Students 5–9:** Build tests, security analysis, gas work, and deployment on the locked signatures above. They should not rename functions, events, errors, or struct fields without updating every dependent part.

## 13. Report-ready architecture text

> The Academic Credentials Registry separates governance, issuance, and verification. The System Admin governs which university wallets are authorized issuers but cannot issue credentials. An authorized university issues a credential by recording a unique credential ID, a salted holder-identifier hash, and a document hash. The graduate's personal data and the credential document remain off-chain, so public verification does not expose private information. A credential begins in the `Active` state and may move once to the terminal `Revoked` state. The issuing university may revoke its own credential, while the Admin may perform an emergency revocation if an issuer is compromised or removed. Duplicate credential IDs and document hashes are rejected to prevent fraudulent duplicate claims. Events are emitted for issuer changes, issuance, revocation, and admin transfer, creating a public audit trail without publishing personal data.

## 14. Viva preparation for Student 1

Be ready to explain:

- Why there are two privileged roles besides the public: Admin and Authorized Issuer.
- Why the Admin cannot issue credentials: separation of duties.
- Why `None` exists: it distinguishes a missing mapping entry from an active credential.
- Why revocation is terminal: a withdrawn credential must not become valid again without a new, auditable issuance.
- Why removing an issuer does not invalidate its earlier credentials: those credentials were issued while the university was trusted; suspicious individual credentials can still be emergency-revoked.
- Why hashes need salt: predictable identifiers can be guessed and checked against an unsalted hash.
- What happens if the Admin key is stolen: the attacker could authorize malicious issuers or emergency-revoke credentials, so in production the Admin should be a multisignature wallet with monitored key rotation. The two-step transfer reduces accidental transfer but does not solve key theft by itself.
- Why the credential ID is not duplicated inside the struct: it is already the mapping key, so storing it again wastes gas.
