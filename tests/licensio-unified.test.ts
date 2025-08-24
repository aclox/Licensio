import { Cl } from "@stacks/transactions";
import { describe, it, expect, beforeEach } from "vitest";

describe("Licensio Unified Contract", () => {
  let deployer: string;
  let creator: string;
  let buyer: string;
  let contractId: string;

  beforeEach(() => {
    const accounts = simnet.getAccounts();
    deployer = accounts.get("deployer") as unknown as string;
    creator = accounts.get("wallet_1") as unknown as string;
    buyer = accounts.get("wallet_2") as unknown as string;
    contractId = `${deployer}.licensio-unified`;
  });

  describe("Wallet Management", () => {
    it("creates a new wallet successfully", () => {
      const result = simnet.callPublicFn(
        contractId,
        "create-wallet",
        [],
        creator
      );
      expect(result.result).toBeOk(Cl.tuple({
        balance: Cl.uint(0),
        "created-at": Cl.uint(0),
        "is-active": Cl.bool(true),
        "security-level": Cl.uint(1),
        "last-transaction": Cl.uint(0)
      }));
    });

    it("prevents creating duplicate wallets", () => {
      // Create first wallet
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      
      // Try to create second wallet
      const result = simnet.callPublicFn(
        contractId,
        "create-wallet",
        [],
        creator
      );
      expect(result.result).toBeErr(Cl.uint(1001)); // ERR-WALLET-EXISTS
    });

    it("deposits STX to wallet successfully", () => {
      // Create wallet first
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      
      // Deposit STX
      const result = simnet.callPublicFn(
        contractId,
        "deposit-stx",
        [Cl.uint(2000000)], // 2 STX
        creator
      );
      expect(result.result).toBeOk(Cl.tuple({
        balance: Cl.uint(2000000),
        "created-at": Cl.uint(0),
        "is-active": Cl.bool(true),
        "security-level": Cl.uint(1),
        "last-transaction": Cl.uint(0)
      }));
    });

    it("rejects deposits below minimum amount", () => {
      // Create wallet first
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      
      // Try to deposit below minimum (1 STX = 1000000 microSTX)
      const result = simnet.callPublicFn(
        contractId,
        "deposit-stx",
        [Cl.uint(500000)], // 0.5 STX
        creator
      );
      expect(result.result).toBeErr(Cl.uint(1004)); // ERR-INVALID-AMOUNT
    });

    it("withdraws STX from wallet successfully", () => {
      // Create wallet and deposit
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      simnet.callPublicFn(contractId, "deposit-stx", [Cl.uint(3000000)], creator);
      
      // Withdraw STX
      const result = simnet.callPublicFn(
        contractId,
        "withdraw-stx",
        [Cl.uint(1000000)], // 1 STX
        creator
      );
      expect(result.result).toBeOk(Cl.tuple({
        balance: Cl.uint(2000000),
        "created-at": Cl.uint(0),
        "is-active": Cl.bool(true),
        "security-level": Cl.uint(1),
        "last-transaction": Cl.uint(0)
      }));
    });

    it("rejects withdrawal with insufficient balance", () => {
      // Create wallet with small balance
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      simnet.callPublicFn(contractId, "deposit-stx", [Cl.uint(1000000)], creator);
      
      // Try to withdraw more than available
      const result = simnet.callPublicFn(
        contractId,
        "withdraw-stx",
        [Cl.uint(2000000)], // 2 STX
        creator
      );
      expect(result.result).toBeErr(Cl.uint(1003)); // ERR-INSUFFICIENT-BALANCE
    });

    it("transfers STX between wallets successfully", () => {
      // Create wallets and fund sender
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      simnet.callPublicFn(contractId, "create-wallet", [], buyer);
      simnet.callPublicFn(contractId, "deposit-stx", [Cl.uint(3000000)], creator);
      
      // Transfer STX
      const result = simnet.callPublicFn(
        contractId,
        "transfer-stx",
        [Cl.principal(buyer), Cl.uint(1000000)], // 1 STX
        creator
      );
      expect(result.result).toBeOk(Cl.tuple({
        balance: Cl.uint(2000000),
        "created-at": Cl.uint(0),
        "is-active": Cl.bool(true),
        "security-level": Cl.uint(1),
        "last-transaction": Cl.uint(0)
      }));
    });

    it("updates security level successfully", () => {
      // Create wallet
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      
      // Update security level
      const result = simnet.callPublicFn(
        contractId,
        "update-security-level",
        [Cl.uint(3)],
        creator
      );
      expect(result.result).toBeOk(Cl.tuple({
        balance: Cl.uint(0),
        "created-at": Cl.uint(0),
        "is-active": Cl.bool(true),
        "security-level": Cl.uint(3),
        "last-transaction": Cl.uint(0)
      }));
    });

    it("rejects invalid security level", () => {
      // Create wallet
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      
      // Try to set invalid security level
      const result = simnet.callPublicFn(
        contractId,
        "update-security-level",
        [Cl.uint(5)], // Invalid level
        creator
      );
      expect(result.result).toBeErr(Cl.uint(1006)); // ERR-INVALID-SECURITY-LEVEL
    });

    it("deactivates wallet successfully", () => {
      // Create wallet
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      
      // Deactivate wallet
      const result = simnet.callPublicFn(
        contractId,
        "deactivate-wallet",
        [],
        creator
      );
      expect(result.result).toBeOk(Cl.tuple({
        balance: Cl.uint(0),
        "created-at": Cl.uint(0),
        "is-active": Cl.bool(false),
        "security-level": Cl.uint(1),
        "last-transaction": Cl.uint(0)
      }));
    });

    it("checks wallet existence correctly", () => {
      // Check before creation
      let result = simnet.callReadOnlyFn(
        contractId,
        "wallet-exists",
        [Cl.principal(creator)],
        creator
      );
      expect(result.result).toBeOk(Cl.bool(false));
      
      // Create wallet
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      
      // Check after creation
      result = simnet.callReadOnlyFn(
        contractId,
        "wallet-exists",
        [Cl.principal(creator)],
        creator
      );
      expect(result.result).toBeOk(Cl.bool(true));
    });

    it("gets wallet balance correctly", () => {
      // Create wallet and deposit
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      simnet.callPublicFn(contractId, "deposit-stx", [Cl.uint(2500000)], creator);
      
      // Get balance
      const result = simnet.callReadOnlyFn(
        contractId,
        "get-wallet-balance",
        [Cl.principal(creator)],
        creator
      );
      expect(result.result).toBeOk(Cl.uint(2500000));
    });

    it("gets wallet details correctly", () => {
      // Create wallet
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      
      // Get details
      const result = simnet.callReadOnlyFn(
        contractId,
        "get-wallet-details",
        [Cl.principal(creator)],
        creator
      );
      expect(result.result).toBeOk(Cl.tuple({
        balance: Cl.uint(0),
        "created-at": Cl.uint(0),
        "is-active": Cl.bool(true),
        "security-level": Cl.uint(1),
        "last-transaction": Cl.uint(0)
      }));
    });
  });

  describe("IP Licensing", () => {
    beforeEach(() => {
      // Create wallets for testing
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      simnet.callPublicFn(contractId, "create-wallet", [], buyer);
      simnet.callPublicFn(contractId, "deposit-stx", [Cl.uint(5000000)], buyer); // Fund buyer
    });

    it("registers new IP work successfully", () => {
      const result = simnet.callPublicFn(
        contractId,
        "register-work",
        [
          Cl.stringUtf8("Amazing UI Component"),
          Cl.stringUtf8("A beautiful React component library"),
          Cl.uint(5000000), // 5 STX
          Cl.stringUtf8("code"),
          Cl.stringUtf8("Frontend"),
          Cl.list([
            Cl.stringUtf8("React"),
            Cl.stringUtf8("TypeScript"),
            Cl.stringUtf8("UI")
          ]),
          Cl.stringUtf8("🚀"),
          Cl.stringUtf8("https://preview.example.com"),
          Cl.stringUtf8("https://content.example.com"),
          Cl.stringUtf8("mainnet")
        ],
        creator
      );
      expect(result.result).toBeOk(Cl.uint(1));
    });

    it("rejects invalid work type", () => {
      const result = simnet.callPublicFn(
        contractId,
        "register-work",
        [
          Cl.stringUtf8("Invalid Work"),
          Cl.stringUtf8("Description"),
          Cl.uint(1000000),
          Cl.stringUtf8("invalid-type"), // Invalid type
          Cl.stringUtf8("Category"),
          Cl.list([Cl.stringUtf8("tag1")]),
          Cl.stringUtf8("🎨"),
          Cl.stringUtf8("https://preview.example.com"),
          Cl.stringUtf8("https://content.example.com"),
          Cl.stringUtf8("mainnet")
        ],
        creator
      );
      expect(result.result).toBeErr(Cl.uint(1011)); // ERR-INVALID-WORK-TYPE
    });

    it("creates license template successfully", () => {
      // Register work first
      simnet.callPublicFn(
        contractId,
        "register-work",
        [
          Cl.stringUtf8("Test Work"),
          Cl.stringUtf8("Test Description"),
          Cl.uint(1000000),
          Cl.stringUtf8("code"),
          Cl.stringUtf8("Test"),
          Cl.list([Cl.stringUtf8("test")]),
          Cl.stringUtf8("🧪"),
          Cl.stringUtf8("https://preview.example.com"),
          Cl.stringUtf8("https://content.example.com"),
          Cl.stringUtf8("mainnet")
        ],
        creator
      );
      
      // Create template
      const result = simnet.callPublicFn(
        contractId,
        "create-template",
        [
          Cl.uint(1), // work-id
          Cl.stringUtf8("Basic License"),
          Cl.stringUtf8("Basic usage rights"),
          Cl.uint(1000000), // 1 STX
          Cl.uint(144), // Duration
          Cl.stringUtf8("Standard terms")
        ],
        creator
      );
      expect(result.result).toBeOk(Cl.uint(1));
    });

    it("rejects template creation by non-owner", () => {
      // Register work
      simnet.callPublicFn(
        contractId,
        "register-work",
        [
          Cl.stringUtf8("Test Work"),
          Cl.stringUtf8("Test Description"),
          Cl.uint(1000000),
          Cl.stringUtf8("code"),
          Cl.stringUtf8("Test"),
          Cl.list([Cl.stringUtf8("test")]),
          Cl.stringUtf8("🧪"),
          Cl.stringUtf8("https://preview.example.com"),
          Cl.stringUtf8("https://content.example.com"),
          Cl.stringUtf8("mainnet")
        ],
        creator
      );
      
      // Try to create template as different user
      const result = simnet.callPublicFn(
        contractId,
        "create-template",
        [
          Cl.uint(1), // work-id
          Cl.stringUtf8("Basic License"),
          Cl.stringUtf8("Basic usage rights"),
          Cl.uint(1000000),
          Cl.uint(144),
          Cl.stringUtf8("Standard terms")
        ],
        buyer // Different user
      );
      expect(result.result).toBeErr(Cl.uint(1005)); // ERR-UNAUTHORIZED
    });

    it("purchases license successfully", () => {
      // Setup: Register work and create template
      simnet.callPublicFn(
        contractId,
        "register-work",
        [
          Cl.stringUtf8("Premium Component"),
          Cl.stringUtf8("High-quality React component"),
          Cl.uint(2000000),
          Cl.stringUtf8("code"),
          Cl.stringUtf8("Premium"),
          Cl.list([Cl.stringUtf8("premium")]),
          Cl.stringUtf8("💎"),
          Cl.stringUtf8("https://preview.example.com"),
          Cl.stringUtf8("https://content.example.com"),
          Cl.stringUtf8("mainnet")
        ],
        creator
      );
      
      simnet.callPublicFn(
        contractId,
        "create-template",
        [
          Cl.uint(1),
          Cl.stringUtf8("Premium License"),
          Cl.stringUtf8("Full usage rights"),
          Cl.uint(2000000), // 2 STX
          Cl.uint(288),
          Cl.stringUtf8("Premium terms")
        ],
        creator
      );
      
      // Purchase license
      const result = simnet.callPublicFn(
        contractId,
        "purchase-license",
        [Cl.uint(1), Cl.uint(1)], // template-id, work-id
        buyer
      );
      expect(result.result).toBeOk(Cl.uint(1));
    });

    it("rejects license purchase with insufficient balance", () => {
      // Setup: Register work and create expensive template
      simnet.callPublicFn(
        contractId,
        "register-work",
        [
          Cl.stringUtf8("Expensive Work"),
          Cl.stringUtf8("Very expensive component"),
          Cl.uint(10000000), // 10 STX
          Cl.stringUtf8("code"),
          Cl.stringUtf8("Premium"),
          Cl.list([Cl.stringUtf8("expensive")]),
          Cl.stringUtf8("💰"),
          Cl.stringUtf8("https://preview.example.com"),
          Cl.stringUtf8("https://content.example.com"),
          Cl.stringUtf8("mainnet")
        ],
        creator
      );
      
      simnet.callPublicFn(
        contractId,
        "create-template",
        [
          Cl.uint(1),
          Cl.stringUtf8("Expensive License"),
          Cl.stringUtf8("Full usage rights"),
          Cl.uint(10000000), // 10 STX
          Cl.uint(288),
          Cl.stringUtf8("Expensive terms")
        ],
        creator
      );
      
      // Try to purchase with insufficient balance (buyer only has 5 STX)
      const result = simnet.callPublicFn(
        contractId,
        "purchase-license",
        [Cl.uint(1), Cl.uint(1)],
        buyer
      );
      expect(result.result).toBeErr(Cl.uint(1003)); // ERR-INSUFFICIENT-BALANCE
    });

    it("revokes license successfully by creator", () => {
      // Setup: Register work, create template, purchase license
      simnet.callPublicFn(
        contractId,
        "register-work",
        [
          Cl.stringUtf8("Test Work"),
          Cl.stringUtf8("Test Description"),
          Cl.uint(1000000),
          Cl.stringUtf8("code"),
          Cl.stringUtf8("Test"),
          Cl.list([Cl.stringUtf8("test")]),
          Cl.stringUtf8("🧪"),
          Cl.stringUtf8("https://preview.example.com"),
          Cl.stringUtf8("https://content.example.com"),
          Cl.stringUtf8("mainnet")
        ],
        creator
      );
      
      simnet.callPublicFn(
        contractId,
        "create-template",
        [
          Cl.uint(1),
          Cl.stringUtf8("Test License"),
          Cl.stringUtf8("Test usage rights"),
          Cl.uint(1000000),
          Cl.uint(144),
          Cl.stringUtf8("Test terms")
        ],
        creator
      );
      
      simnet.callPublicFn(
        contractId,
        "purchase-license",
        [Cl.uint(1), Cl.uint(1)],
        buyer
      );
      
      // Revoke license as creator
      const result = simnet.callPublicFn(
        contractId,
        "revoke-license",
        [Cl.uint(1)],
        creator
      );
      expect(result.result).toBeOk(Cl.tuple({
        "work-id": Cl.uint(1),
        "template-id": Cl.uint(1),
        "buyer": Cl.principal(buyer),
        "buyer-name": Cl.stringUtf8("Buyer"),
        "purchased-at": Cl.uint(0),
        "expires-at": Cl.uint(144),
        "is-active": Cl.bool(false),
        "network": Cl.stringUtf8("mainnet")
      }));
    });

    it("rejects license revocation by non-creator", () => {
      // Setup: Register work, create template, purchase license
      simnet.callPublicFn(
        contractId,
        "register-work",
        [
          Cl.stringUtf8("Test Work"),
          Cl.stringUtf8("Test Description"),
          Cl.uint(1000000),
          Cl.stringUtf8("code"),
          Cl.stringUtf8("Test"),
          Cl.list([Cl.stringUtf8("test")]),
          Cl.stringUtf8("🧪"),
          Cl.stringUtf8("https://preview.example.com"),
          Cl.stringUtf8("https://content.example.com"),
          Cl.stringUtf8("mainnet")
        ],
        creator
      );
      
      simnet.callPublicFn(
        contractId,
        "create-template",
        [
          Cl.uint(1),
          Cl.stringUtf8("Test License"),
          Cl.stringUtf8("Test usage rights"),
          Cl.uint(1000000),
          Cl.uint(144),
          Cl.stringUtf8("Test terms")
        ],
        creator
      );
      
      simnet.callPublicFn(
        contractId,
        "purchase-license",
        [Cl.uint(1), Cl.uint(1)],
        buyer
      );
      
      // Try to revoke license as buyer (not creator)
      const result = simnet.callPublicFn(
        contractId,
        "revoke-license",
        [Cl.uint(1)],
        buyer
      );
      expect(result.result).toBeErr(Cl.uint(1005)); // ERR-UNAUTHORIZED
    });
  });

  describe("Utility Functions", () => {
    it("gets contract statistics correctly", () => {
      const result = simnet.callReadOnlyFn(
        contractId,
        "get-contract-stats",
        [],
        deployer
      );
      expect(result.result).toBeOk(Cl.tuple({
        "total-works": Cl.uint(0),
        "total-templates": Cl.uint(0),
        "total-licenses": Cl.uint(0),
        "total-wallets": Cl.uint(0),
        "contract-owner": Cl.principal(deployer)
      }));
    });

    it("allows emergency pause by contract owner", () => {
      const result = simnet.callPublicFn(
        contractId,
        "emergency-pause",
        [],
        deployer
      );
      expect(result.result).toBeOk(Cl.bool(true));
    });

    it("rejects emergency pause by non-owner", () => {
      const result = simnet.callPublicFn(
        contractId,
        "emergency-pause",
        [],
        creator
      );
      expect(result.result).toBeErr(Cl.uint(1005)); // ERR-UNAUTHORIZED
    });
  });
});
