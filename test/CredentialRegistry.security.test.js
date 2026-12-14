
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Student 6 - Security and Negative Testing", function () {

    let registry;
    let admin;
    let issuer;
    let anotherIssuer;
    let unauthorizedUser;

    const hash = (value) =>
        ethers.keccak256(ethers.toUtf8Bytes(value));

    const institutionHash = hash("university-001");
    const credentialId = hash("credential-001");
    const holderIdHash = hash("holder-001");
    const documentHash = hash("document-001");
    const reasonHash = hash("revocation-reason");

    const secondCredentialId = hash("credential-002");
    const secondDocumentHash = hash("document-002");

    beforeEach(async function () {

        [admin, issuer, anotherIssuer, unauthorizedUser] =
            await ethers.getSigners();

        const Factory =
            await ethers.getContractFactory("CredentialRegistry");

        registry = await Factory.deploy();

        await registry.waitForDeployment();

        await registry.addIssuer(
            issuer.address,
            institutionHash
        );

    });

    // ==========================================
    // ACCESS CONTROL TESTING
    // ==========================================

    // Test 1
    it("1. Should reject issuer addition by non-admin", async function () {
        await expect(
            registry.connect(unauthorizedUser).addIssuer(
                anotherIssuer.address,
                institutionHash
            )
        ).to.be.revertedWithCustomError(registry, "Unauthorized");
    });

    // Test 2
    it("2. Should reject issuer removal by non-admin", async function () {
        await expect(
            registry.connect(unauthorizedUser).removeIssuer(
                issuer.address
            )
        ).to.be.revertedWithCustomError(registry, "Unauthorized");
    });

    // Test 3
    it("3. Should reject adding a zero address", async function () {
        await expect(
            registry.addIssuer(
                ethers.ZeroAddress,
                institutionHash
            )
        ).to.be.revertedWithCustomError(registry, "ZeroAddress");
    });

    // Test 4
    it("4. Should reject adding admin as an issuer", async function () {
        await expect(
            registry.addIssuer(
                admin.address,
                institutionHash
            )
        ).to.be.revertedWithCustomError(registry, "Unauthorized");
    });

    // Test 5
    it("5. Should reject adding an existing issuer", async function () {
        await expect(
            registry.addIssuer(
                issuer.address,
                institutionHash
            )
        ).to.be.revertedWithCustomError(registry, "IssuerAlreadyExists");
    });

    // Test 6
    it("6. Should reject an empty institution hash", async function () {
        await expect(
            registry.addIssuer(
                anotherIssuer.address,
                ethers.ZeroHash
            )
        ).to.be.revertedWithCustomError(registry, "EmptyHash");
    });

    // Test 7
    it("7. Should reject removing a zero address", async function () {
        await expect(
            registry.removeIssuer(ethers.ZeroAddress)
        ).to.be.revertedWithCustomError(registry, "ZeroAddress");
    });

    // Test 8
    it("8. Should reject removing an unauthorized issuer", async function () {
        await expect(
            registry.removeIssuer(anotherIssuer.address)
        ).to.be.revertedWithCustomError(registry, "IssuerNotFound");
    });

    // ==========================================
    // CREDENTIAL ISSUANCE TESTING
    // ==========================================

    // Test 9
    it("9. Should reject credential issuance by unauthorized user", async function () {
        await expect(
            registry.connect(unauthorizedUser).issueCredential(
                credentialId,
                holderIdHash,
                documentHash
            )
        ).to.be.revertedWithCustomError(registry, "Unauthorized");
    });

    // Test 10
    it("10. Should reject credential issuance by admin", async function () {
        await expect(
            registry.connect(admin).issueCredential(
                credentialId,
                holderIdHash,
                documentHash
            )
        ).to.be.revertedWithCustomError(registry, "Unauthorized");
    });

    // Test 11
    it("11. Should reject credential issuance by removed issuer", async function () {

        await registry.removeIssuer(issuer.address);

        await expect(
            registry.connect(issuer).issueCredential(
                credentialId,
                holderIdHash,
                documentHash
            )
        ).to.be.revertedWithCustomError(registry, "Unauthorized");
    });

    // Test 12
    it("12. Should reject an empty credential ID", async function () {
        await expect(
            registry.connect(issuer).issueCredential(
                ethers.ZeroHash,
                holderIdHash,
                documentHash
            )
        ).to.be.revertedWithCustomError(registry, "EmptyHash");
    });

    // Test 13
    it("13. Should reject an empty holder ID hash", async function () {
        await expect(
            registry.connect(issuer).issueCredential(
                credentialId,
                ethers.ZeroHash,
                documentHash
            )
        ).to.be.revertedWithCustomError(registry, "EmptyHash");
    });

    // Test 14
    it("14. Should reject an empty document hash", async function () {
        await expect(
            registry.connect(issuer).issueCredential(
                credentialId,
                holderIdHash,
                ethers.ZeroHash
            )
        ).to.be.revertedWithCustomError(registry, "EmptyHash");
    });

    // Test 15
    it("15. Should reject duplicate credential ID", async function () {

        await registry.connect(issuer).issueCredential(
            credentialId,
            holderIdHash,
            documentHash
        );

        await expect(
            registry.connect(issuer).issueCredential(
                credentialId,
                holderIdHash,
                secondDocumentHash
            )
        ).to.be.revertedWithCustomError(
            registry,
            "CredentialAlreadyExists"
        );
    });

    // Test 16
    it("16. Should reject duplicate document hash", async function () {

        await registry.connect(issuer).issueCredential(
            credentialId,
            holderIdHash,
            documentHash
        );

        await expect(
            registry.connect(issuer).issueCredential(
                secondCredentialId,
                holderIdHash,
                documentHash
            )
        ).to.be.revertedWithCustomError(
            registry,
            "DocumentHashAlreadyUsed"
        );
    });

    // ==========================================
    // VERIFICATION AND RETRIEVAL TESTING
    // ==========================================

    // Test 17
    it("17. Should return false for a nonexistent credential", async function () {

        expect(
            await registry.verifyCredential(
                credentialId,
                documentHash
            )
        ).to.equal(false);
    });

    // Test 18
    it("18. Should return false for an incorrect document hash", async function () {

        await registry.connect(issuer).issueCredential(
            credentialId,
            holderIdHash,
            documentHash
        );

        expect(
            await registry.verifyCredential(
                credentialId,
                secondDocumentHash
            )
        ).to.equal(false);
    });

    // Test 19
    it("19. Should return false for a revoked credential", async function () {

        await registry.connect(issuer).issueCredential(
            credentialId,
            holderIdHash,
            documentHash
        );

        await registry.connect(issuer).revokeCredential(
            credentialId,
            reasonHash
        );

        expect(
            await registry.verifyCredential(
                credentialId,
                documentHash
            )
        ).to.equal(false);
    });

    // Test 20
    it("20. Should reject retrieval of a nonexistent credential", async function () {

        await expect(
            registry.getCredential(credentialId)
        ).to.be.revertedWithCustomError(
            registry,
            "CredentialNotFound"
        );
    });

    // Test 21
    it("21. Should verify an active credential after issuer removal", async function () {

        await registry.connect(issuer).issueCredential(
            credentialId,
            holderIdHash,
            documentHash
        );

        await registry.removeIssuer(issuer.address);

        expect(
            await registry.isAuthorizedIssuer(issuer.address)
        ).to.equal(false);

        expect(
            await registry.verifyCredential(
                credentialId,
                documentHash
            )
        ).to.equal(true);
    });

    // ==========================================
    // CREDENTIAL REVOCATION TESTING
    // ==========================================

    // Test 22
    it("22. Should reject revocation of a nonexistent credential", async function () {
        await expect(
            registry.connect(issuer).revokeCredential(
                credentialId,
                reasonHash
            )
        ).to.be.revertedWithCustomError(
            registry,
            "CredentialNotFound"
        );
    });

    // Test 23
    it("23. Should reject an empty revocation reason", async function () {

        await registry.connect(issuer).issueCredential(
            credentialId,
            holderIdHash,
            documentHash
        );

        await expect(
            registry.connect(issuer).revokeCredential(
                credentialId,
                ethers.ZeroHash
            )
        ).to.be.revertedWithCustomError(
            registry,
            "EmptyHash"
        );
    });

    // Test 24
    it("24. Should reject revocation of an already revoked credential", async function () {

        await registry.connect(issuer).issueCredential(
            credentialId,
            holderIdHash,
            documentHash
        );

        await registry.connect(issuer).revokeCredential(
            credentialId,
            reasonHash
        );

        await expect(
            registry.connect(issuer).revokeCredential(
                credentialId,
                reasonHash
            )
        ).to.be.revertedWithCustomError(
            registry,
            "InvalidStatusTransition"
        );
    });

    // Test 25
    it("25. Should reject revocation by another authorized issuer", async function () {

        await registry.addIssuer(
            anotherIssuer.address,
            hash("university-002")
        );

        await registry.connect(issuer).issueCredential(
            credentialId,
            holderIdHash,
            documentHash
        );

        await expect(
            registry.connect(anotherIssuer).revokeCredential(
                credentialId,
                reasonHash
            )
        ).to.be.revertedWithCustomError(
            registry,
            "NotCredentialIssuer"
        );
    });

    // Test 26
    it("26. Should reject revocation by a removed issuer", async function () {

        await registry.connect(issuer).issueCredential(
            credentialId,
            holderIdHash,
            documentHash
        );

        await registry.removeIssuer(issuer.address);

        await expect(
            registry.connect(issuer).revokeCredential(
                credentialId,
                reasonHash
            )
        ).to.be.revertedWithCustomError(
            registry,
            "Unauthorized"
        );
    });

    // Test 27
    it("27. Should allow emergency revocation by admin", async function () {

        await registry.connect(issuer).issueCredential(
            credentialId,
            holderIdHash,
            documentHash
        );

        await registry.removeIssuer(issuer.address);

        await registry.connect(admin).revokeCredential(
            credentialId,
            reasonHash
        );

        const credential =
            await registry.getCredential(credentialId);

        expect(Number(credential.status)).to.equal(2);

        expect(credential.revocationReasonHash)
            .to.equal(reasonHash);

        expect(credential.revokedAt)
            .to.be.greaterThan(0n);

        expect(
            await registry.verifyCredential(
                credentialId,
                documentHash
            )
        ).to.equal(false);
    });

    // Test 28
    it("28. Should reject reissuing a revoked credential ID", async function () {

        await registry.connect(issuer).issueCredential(
            credentialId,
            holderIdHash,
            documentHash
        );

        await registry.connect(issuer).revokeCredential(
            credentialId,
            reasonHash
        );

        await expect(
            registry.connect(issuer).issueCredential(
                credentialId,
                holderIdHash,
                secondDocumentHash
            )
        ).to.be.revertedWithCustomError(
            registry,
            "CredentialAlreadyExists"
        );
    });

});
