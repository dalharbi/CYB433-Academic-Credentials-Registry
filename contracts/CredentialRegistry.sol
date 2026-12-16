// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

///  Dana Hasan: locked architecture, data model, events,
///         custom errors and function signatures. Function bodies marked


///         Personal data and credential documents stay off-chain; only
///         hashes are stored on-chain.

contract CredentialRegistry {

    // Data model (Dana Hasan)
    enum CredentialStatus {
        None, // default, for not existent 
        Active,
        Revoked // permenant: a revoked credential can never be reactivated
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

    address public immutable admin;

    mapping(address => Issuer) public issuers;
    mapping(bytes32 => Credential) public credentials;
    mapping(bytes32 => bool) public documentHashUsed;



    // Events (Dana Hasan)

    event IssuerAdded(
        address indexed issuer, 
        bytes32 institutionIdHash
        );
    event IssuerRemoved(
        address indexed issuer
        );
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



    // errors (Dana Hasan)

    error ZeroAddress();
    error Unauthorized();
    error IssuerAlreadyExists();
    error IssuerNotFound();
    error EmptyHash();
    error CredentialAlreadyExists();
    error DocumentHashAlreadyUsed();
    error CredentialNotFound();
    error InvalidStatusTransition(); //محاولة تغيير حالة غير مسموح، زي إلغاء شهادة ملغاة أصلًا
    error NotCredentialIssuer();



    // Access control modifiers (Dana Hasan)

    modifier onlyAdmin() {
        if (msg.sender != admin) revert Unauthorized();
        _; //يكمل تنفيذ
    }

    modifier onlyAuthorizedIssuer() {
        if (!issuers[msg.sender].isAuthorized) revert Unauthorized();
        _;
    }

    /// The deployer becomes the first Admin. The Admin governs
    /// issuers but cannot issue credentials (separation of duties).
    
    constructor() {
        admin = msg.sender;
    }



    // Access control & issuer management (Lama Alamri)

    function addIssuer(address issuer, bytes32 institutionIdHash)
    external
    onlyAdmin
{
    if (issuer == address(0)) revert ZeroAddress();
    if (issuer == admin) revert Unauthorized();
    if (issuers[issuer].isAuthorized) revert IssuerAlreadyExists();
    if (institutionIdHash == bytes32(0)) revert EmptyHash();

    issuers[issuer] = Issuer({
        isAuthorized: true,
        authorizedAt: uint64(block.timestamp),
        institutionIdHash: institutionIdHash
    });

    emit IssuerAdded(issuer, institutionIdHash);
}

    function removeIssuer(address issuer) external onlyAdmin {
    if (issuer == address(0)) revert ZeroAddress();
    if (!issuers[issuer].isAuthorized) revert IssuerNotFound();

    issuers[issuer].isAuthorized = false;

    emit IssuerRemoved(issuer);
}

    function isAuthorizedIssuer(address issuer) external view returns (bool) {
        return issuers[issuer].isAuthorized;
    }



    // Credential issuance (Rahaf Alkadi)

    function issueCredential(
        bytes32 credentialId,
        bytes32 holderIdHash,
        bytes32 documentHash
    ) external onlyAuthorizedIssuer {
        // Validate nonzero inputs
        if (
            credentialId == bytes32(0) ||
            holderIdHash == bytes32(0) ||
            documentHash == bytes32(0)
        ){
            revert EmptyHash();
        }

        // Prevent duplicate credential IDs
        if (credentials[credentialId].status != CredentialStatus.None) {
            revert CredentialAlreadyExists();
        }

        // Prevent duplicate document hashes
        if (documentHashUsed[documentHash]) {
            revert DocumentHashAlreadyUsed();
        }

        // Store the new credential as Active
        credentials[credentialId] = Credential({
            issuer: msg.sender,
            issuedAt: uint64(block.timestamp),
            status: CredentialStatus.Active,
            documentHash: documentHash,
            holderIdHash: holderIdHash,
            revocationReasonHash: bytes32(0),
            revokedAt: 0
        });

        // Mark the document hash as used
        documentHashUsed[documentHash] = true;

        // Emit the credential issuance event
        emit CredentialIssued(
            credentialId,
            msg.sender,
            documentHash
        );
    }



    // Verification, retrieval & revocation (Mayar Aljayar)

    function verifyCredential(bytes32 credentialId, bytes32 documentHash)
        external
        view
        returns (bool)
    {
        Credential storage credential = credentials[credentialId];

        if (credential.status != CredentialStatus.Active) {
            return false;
        }

        if (credential.documentHash != documentHash) {
            return false;
        }

        return true;
    }

    /// Must revert with CredentialNotFound for a missing credential.
    function getCredential(bytes32 credentialId)
        external
        view
        returns (Credential memory)
    {
        Credential storage credential = credentials[credentialId];

        if (credential.status == CredentialStatus.None) {
            revert CredentialNotFound();
        }

        return credential;
    }

    /// Callable by the issuing university while authorized,
    /// or by the Admin as an emergency revocation.
    function revokeCredential(bytes32 credentialId, bytes32 reasonHash)
        external
    {
        Credential storage credential = credentials[credentialId];

        // Check that the credential exists.
        if (credential.status == CredentialStatus.None) {
            revert CredentialNotFound();
        }

        // Check that the reason hash is not empty.
        if (reasonHash == bytes32(0)) {
            revert EmptyHash();
        }

        // Prevent revoking an already revoked credential.
        if (credential.status != CredentialStatus.Active) {
            revert InvalidStatusTransition();
        }

        // Admin can revoke any credential in an emergency.
        if (msg.sender != admin) {

            // Only the original issuing university can revoke.
            if (msg.sender != credential.issuer) {
                revert NotCredentialIssuer();
            }

            // The issuing university must still be authorized.
            if (!issuers[msg.sender].isAuthorized) {
                revert Unauthorized();
            }
        }

        // Update the credential status and revocation details.
        credential.status = CredentialStatus.Revoked;
        credential.revokedAt = uint64(block.timestamp);
        credential.revocationReasonHash = reasonHash;

        // Emit the revocation event.
        emit CredentialRevoked(
            credentialId,
            credential.issuer,
            reasonHash
        );
    }

 }
