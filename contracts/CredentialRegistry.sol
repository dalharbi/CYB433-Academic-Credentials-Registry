// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title CredentialRegistry — Academic Credentials Registry (CYB433, Case 1)
/// @notice Student 1 skeleton: locked architecture, data model, events,
///         custom errors and function signatures. Function bodies marked
///         TODO are implemented by Students 2-4 on these exact signatures.
///         Personal data and credential documents stay off-chain; only
///         hashes are stored on-chain. See docs/architecture.md.
contract CredentialRegistry {
    // ------------------------------------------------------------------
    // Data model (Student 1)
    // ------------------------------------------------------------------

    enum CredentialStatus {
        None, // default for a non-existent mapping entry
        Active,
        Revoked // terminal: a revoked credential can never be reactivated
    }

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

    address public admin;
    address public pendingAdmin;

    mapping(address => Issuer) public issuers;
    mapping(bytes32 => Credential) public credentials;
    mapping(bytes32 => bool) public documentHashUsed;

    // ------------------------------------------------------------------
    // Events (one for every state change)
    // ------------------------------------------------------------------

    event AdminTransferStarted(address indexed currentAdmin, address indexed pendingAdmin);
    event AdminTransferred(address indexed previousAdmin, address indexed newAdmin);
    event IssuerAdded(address indexed issuer, bytes32 institutionIdHash);
    event IssuerRemoved(address indexed issuer);
    event CredentialIssued(
        bytes32 indexed credentialId,
        address indexed issuer,
        bytes32 documentHash
    );
    /// @dev `issuer` is the original issuing university, even when the
    ///      Admin performs an emergency revocation.
    event CredentialRevoked(
        bytes32 indexed credentialId,
        address indexed issuer,
        bytes32 reasonHash
    );

    // ------------------------------------------------------------------
    // Custom errors
    // ------------------------------------------------------------------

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

    // ------------------------------------------------------------------
    // Access control modifiers (foundation; Student 2 completes the rules)
    // ------------------------------------------------------------------

    modifier onlyAdmin() {
        if (msg.sender != admin) revert Unauthorized();
        _;
    }

    modifier onlyAuthorizedIssuer() {
        if (!issuers[msg.sender].isAuthorized) revert Unauthorized();
        _;
    }

    /// @notice The deployer becomes the first Admin. The Admin governs
    ///         issuers but cannot issue credentials (separation of duties).
    constructor() {
        admin = msg.sender;
    }

    // ------------------------------------------------------------------
    // Student 2 — Access control & issuer management
    // ------------------------------------------------------------------

    function transferAdmin(address /* newAdmin */) external onlyAdmin {
        revert("TODO Student 2: two-step admin transfer");
    }

    function acceptAdmin() external {
        revert("TODO Student 2: accept pending admin");
    }

    function addIssuer(address /* issuer */, bytes32 /* institutionIdHash */)
        external
        onlyAdmin
    {
        revert("TODO Student 2: authorize issuer");
    }

    function removeIssuer(address /* issuer */) external onlyAdmin {
        revert("TODO Student 2: remove issuer");
    }

    function isAuthorizedIssuer(address issuer) external view returns (bool) {
        return issuers[issuer].isAuthorized;
    }

    // ------------------------------------------------------------------
    // Student 3 — Credential issuance
    // ------------------------------------------------------------------

    function issueCredential(
        bytes32 /* credentialId */,
        bytes32 /* holderIdHash */,
        bytes32 /* documentHash */
    ) external onlyAuthorizedIssuer {
        revert("TODO Student 3: issue credential");
    }

    // ------------------------------------------------------------------
    // Student 4 — Verification, retrieval & revocation
    // ------------------------------------------------------------------

    /// @dev Must return false (not revert) for a missing credential, a
    ///      revoked credential, or a mismatched document hash.
    function verifyCredential(bytes32 /* credentialId */, bytes32 /* documentHash */)
        external
        view
        returns (bool)
    {
        revert("TODO Student 4: verify credential");
    }

    /// @dev Must revert with CredentialNotFound for a missing credential.
    function getCredential(bytes32 /* credentialId */)
        external
        view
        returns (Credential memory)
    {
        revert("TODO Student 4: get credential");
    }

    /// @dev Callable by the issuing university (while still authorized)
    ///      or by the Admin as an emergency revocation — check explicitly.
    function revokeCredential(bytes32 /* credentialId */, bytes32 /* reasonHash */)
        external
    {
        revert("TODO Student 4: revoke credential");
    }
}
