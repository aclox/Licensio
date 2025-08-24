import { Cl } from "@stacks/transactions";
import { describe, it, expect, beforeEach } from "vitest";

describe("Licensio Unified Contract - Integration Scenarios", () => {
  let deployer: string;
  let creator1: string;
  let creator2: string;
  let buyer1: string;
  let buyer2: string;
  let contractId: string;

  beforeEach(() => {
    const accounts = simnet.getAccounts();
    deployer = accounts.get("deployer") as unknown as string;
    creator1 = accounts.get("wallet_1") as unknown as string;
    creator2 = accounts.get("wallet_2") as unknown as string;
    buyer1 = accounts.get("wallet_3") as unknown as string;
    buyer2 = accounts.get("wallet_4") as unknown as string;
    contractId = `${deployer}.licensio-unified`;
  });

  describe("Complete Creator Workflow", () => {
    it("completes full creator lifecycle: wallet → work → template → sales", () => {
      // 1. Creator sets up wallet
      const walletResult = simnet.callPublicFn(
        contractId,
        "create-wallet",
        [],
        creator1
      );
      expect(walletResult.result).toBeOk(Cl.tuple({
        balance: Cl.uint(0),
        "created-at": Cl.uint(0),
        "is-active": Cl.bool(true),
        "security-level": Cl.uint(1),
        "last-transaction": Cl.uint(0)
      }));

      // 2. Creator deposits initial funds
      const depositResult = simnet.callPublicFn(
        contractId,
        "deposit-stx",
        [Cl.uint(10000000)], // 10 STX
        creator1
      );
      expect(depositResult.result).toBeOk(Cl.tuple({
        balance: Cl.uint(10000000),
        "created-at": Cl.uint(0),
        "is-active": Cl.bool(true),
        "security-level": Cl.uint(1),
        "last-transaction": Cl.uint(0)
      }));

      // 3. Creator registers IP work
      const workResult = simnet.callPublicFn(
        contractId,
        "register-work",
        [
          Cl.stringUtf8("Premium React Component Library"),
          Cl.stringUtf8("A comprehensive collection of high-quality React components"),
          Cl.uint(5000000), // 5 STX base price
          Cl.stringUtf8("code"),
          Cl.stringUtf8("Frontend Development"),
          Cl.list([
            Cl.stringUtf8("React"),
            Cl.stringUtf8("TypeScript"),
            Cl.stringUtf8("UI/UX"),
            Cl.stringUtf8("Component Library")
          ]),
          Cl.stringUtf8("🚀"),
          Cl.stringUtf8("https://preview.example.com/components"),
          Cl.stringUtf8("https://content.example.com/components"),
          Cl.stringUtf8("mainnet")
        ],
        creator1
      );
      expect(workResult.result).toBeOk(Cl.uint(1));

      // 4. Creator creates multiple license templates
      const basicTemplate = simnet.callPublicFn(
        contractId,
        "create-template",
        [
          Cl.uint(1), // work-id
          Cl.stringUtf8("Basic License"),
          Cl.stringUtf8("Basic usage rights for personal projects"),
          Cl.uint(2000000), // 2 STX
          Cl.uint(144), // Duration
          Cl.stringUtf8("Personal use only, no redistribution")
        ],
        creator1
      );
      expect(basicTemplate.result).toBeOk(Cl.uint(1));

      const proTemplate = simnet.callPublicFn(
        contractId,
        "create-template",
        [
          Cl.uint(1), // work-id
          Cl.stringUtf8("Professional License"),
          Cl.stringUtf8("Commercial usage rights"),
          Cl.uint(8000000), // 8 STX
          Cl.uint(288), // Duration
          Cl.stringUtf8("Commercial use, redistribution allowed")
        ],
        creator1
      );
      expect(proTemplate.result).toBeOk(Cl.uint(2));

      // 5. Check contract stats
      const stats = simnet.callReadOnlyFn(
        contractId,
        "get-contract-stats",
        [],
        deployer
      );
      expect(stats.result).toBeOk(Cl.tuple({
        "total-works": Cl.uint(1),
        "total-templates": Cl.uint(2),
        "total-licenses": Cl.uint(0),
        "total-wallets": Cl.uint(1),
        "contract-owner": Cl.principal(deployer)
      }));
    });
  });

  describe("Complete Buyer Workflow", () => {
    it("completes full buyer lifecycle: wallet → purchase → usage", () => {
      // Setup: Creator creates work and template
      simnet.callPublicFn(contractId, "create-wallet", [], creator1);
      simnet.callPublicFn(contractId, "deposit-stx", [Cl.uint(5000000)], creator1);
      
      simnet.callPublicFn(
        contractId,
        "register-work",
        [
          Cl.stringUtf8("Design System Kit"),
          Cl.stringUtf8("Complete design system with components and guidelines"),
          Cl.uint(3000000), // 3 STX
          Cl.stringUtf8("design"),
          Cl.stringUtf8("Design Systems"),
          Cl.list([Cl.stringUtf8("design"), Cl.stringUtf8("system")]),
          Cl.stringUtf8("🎨"),
          Cl.stringUtf8("https://preview.example.com/design"),
          Cl.stringUtf8("https://content.example.com/design"),
          Cl.stringUtf8("mainnet")
        ],
        creator1
      );

      simnet.callPublicFn(
        contractId,
        "create-template",
        [
          Cl.uint(1),
          Cl.stringUtf8("Standard License"),
          Cl.stringUtf8("Standard usage rights"),
          Cl.uint(3000000), // 3 STX
          Cl.uint(144),
          Cl.stringUtf8("Standard terms and conditions")
        ],
        creator1
      );

      // 1. Buyer sets up wallet
      const buyerWallet = simnet.callPublicFn(
        contractId,
        "create-wallet",
        [],
        buyer1
      );
      expect(buyerWallet.result).toBeOk(Cl.tuple({
        balance: Cl.uint(0),
        "created-at": Cl.uint(0),
        "is-active": Cl.bool(true),
        "security-level": Cl.uint(1),
        "last-transaction": Cl.uint(0)
      }));

      // 2. Buyer deposits funds
      const buyerDeposit = simnet.callPublicFn(
        contractId,
        "deposit-stx",
        [Cl.uint(10000000)], // 10 STX
        buyer1
      );
      expect(buyerDeposit.result).toBeOk(Cl.tuple({
        balance: Cl.uint(10000000),
        "created-at": Cl.uint(0),
        "is-active": Cl.bool(true),
        "security-level": Cl.uint(1),
        "last-transaction": Cl.uint(0)
      }));

      // 3. Buyer purchases license
      const purchaseResult = simnet.callPublicFn(
        contractId,
        "purchase-license",
        [Cl.uint(1), Cl.uint(1)], // template-id, work-id
        buyer1
      );
      expect(purchaseResult.result).toBeOk(Cl.uint(1));

      // 4. Check buyer's balance after purchase
      const buyerBalance = simnet.callReadOnlyFn(
        contractId,
        "get-wallet-balance",
        [Cl.principal(buyer1)],
        buyer1
      );
      expect(buyerBalance.result).toBeOk(Cl.uint(7000000)); // 10 - 3 = 7 STX

      // 5. Check license details
      const licenseDetails = simnet.callReadOnlyFn(
        contractId,
        "get-license",
        [Cl.uint(1)],
        buyer1
      );
      expect(licenseDetails.result).toBeOk(Cl.some(Cl.tuple({
        "work-id": Cl.uint(1),
        "template-id": Cl.uint(1),
        "buyer": Cl.principal(buyer1),
        "buyer-name": Cl.stringUtf8("Buyer"),
        "purchased-at": Cl.uint(0),
        "expires-at": Cl.uint(144),
        "is-active": Cl.bool(true),
        "network": Cl.stringUtf8("mainnet")
      })));
    });
  });

  describe("Multi-User Marketplace Scenario", () => {
    it("simulates a realistic marketplace with multiple creators and buyers", () => {
      // Setup: Multiple creators and buyers
      const creators = [creator1, creator2];
      const buyers = [buyer1, buyer2];

      // Create wallets for all users
      creators.forEach(creator => {
        simnet.callPublicFn(contractId, "create-wallet", [], creator);
        simnet.callPublicFn(contractId, "deposit-stx", [Cl.uint(5000000)], creator);
      });

      buyers.forEach(buyer => {
        simnet.callPublicFn(contractId, "create-wallet", [], buyer);
        simnet.callPublicFn(contractId, "deposit-stx", [Cl.uint(10000000)], buyer);
      });

      // Creator 1: Code Library
      const codeWork = simnet.callPublicFn(
        contractId,
        "register-work",
        [
          Cl.stringUtf8("Utility Functions Library"),
          Cl.stringUtf8("Collection of useful utility functions"),
          Cl.uint(2000000), // 2 STX
          Cl.stringUtf8("code"),
          Cl.stringUtf8("Utilities"),
          Cl.list([Cl.stringUtf8("utilities"), Cl.stringUtf8("functions")]),
          Cl.stringUtf8("⚡"),
          Cl.stringUtf8("https://preview.example.com/utils"),
          Cl.stringUtf8("https://content.example.com/utils"),
          Cl.stringUtf8("mainnet")
        ],
        creator1
      );
      expect(codeWork.result).toBeOk(Cl.uint(1));

      // Creator 2: Design Assets
      const designWork = simnet.callPublicFn(
        contractId,
        "register-work",
        [
          Cl.stringUtf8("Icon Pack"),
          Cl.stringUtf8("Professional icon collection"),
          Cl.uint(1500000), // 1.5 STX
          Cl.stringUtf8("asset"),
          Cl.stringUtf8("Icons"),
          Cl.list([Cl.stringUtf8("icons"), Cl.stringUtf8("design")]),
          Cl.stringUtf8("🎯"),
          Cl.stringUtf8("https://preview.example.com/icons"),
          Cl.stringUtf8("https://content.example.com/icons"),
          Cl.stringUtf8("mainnet")
        ],
        creator2
      );
      expect(designWork.result).toBeOk(Cl.uint(2));

      // Create templates for both works
      const codeTemplate = simnet.callPublicFn(
        contractId,
        "create-template",
        [
          Cl.uint(1),
          Cl.stringUtf8("Standard License"),
          Cl.stringUtf8("Standard usage rights"),
          Cl.uint(2000000),
          Cl.uint(144),
          Cl.stringUtf8("Standard terms")
        ],
        creator1
      );
      expect(codeTemplate.result).toBeOk(Cl.uint(1));

      const designTemplate = simnet.callPublicFn(
        contractId,
        "create-template",
        [
          Cl.uint(2),
          Cl.stringUtf8("Commercial License"),
          Cl.stringUtf8("Commercial usage rights"),
          Cl.uint(1500000),
          Cl.uint(144),
          Cl.stringUtf8("Commercial terms")
        ],
        creator2
      );
      expect(designTemplate.result).toBeOk(Cl.uint(2));

      // Multiple purchases
      const purchase1 = simnet.callPublicFn(
        contractId,
        "purchase-license",
        [Cl.uint(1), Cl.uint(1)], // code template
        buyer1
      );
      expect(purchase1.result).toBeOk(Cl.uint(1));

      const purchase2 = simnet.callPublicFn(
        contractId,
        "purchase-license",
        [Cl.uint(2), Cl.uint(2)], // design template
        buyer1
      );
      expect(purchase2.result).toBeOk(Cl.uint(2));

      const purchase3 = simnet.callPublicFn(
        contractId,
        "purchase-license",
        [Cl.uint(1), Cl.uint(1)], // code template
        buyer2
      );
      expect(purchase3.result).toBeOk(Cl.uint(3));

      // Check final contract stats
      const finalStats = simnet.callReadOnlyFn(
        contractId,
        "get-contract-stats",
        [],
        deployer
      );
      expect(finalStats.result).toBeOk(Cl.tuple({
        "total-works": Cl.uint(2),
        "total-templates": Cl.uint(2),
        "total-licenses": Cl.uint(3),
        "total-wallets": Cl.uint(4),
        "contract-owner": Cl.principal(deployer)
      }));

      // Check creator earnings
      const creator1Balance = simnet.callReadOnlyFn(
        contractId,
        "get-wallet-balance",
        [Cl.principal(creator1)],
        creator1
      );
      expect(creator1Balance.result).toBeOk(Cl.uint(7000000)); // 5 + 2 + 2 = 9 STX

      const creator2Balance = simnet.callReadOnlyFn(
        contractId,
        "get-wallet-balance",
        [Cl.principal(creator2)],
        creator2
      );
      expect(creator2Balance.result).toBeOk(Cl.uint(6500000)); // 5 + 1.5 = 6.5 STX
    });
  });

  describe("Network-Specific Scenarios", () => {
    it("handles different network environments correctly", () => {
      // Create wallet
      simnet.callPublicFn(contractId, "create-wallet", [], creator1);
      simnet.callPublicFn(contractId, "deposit-stx", [Cl.uint(3000000)], creator1);

      // Register work on mainnet
      const mainnetWork = simnet.callPublicFn(
        contractId,
        "register-work",
        [
          Cl.stringUtf8("Mainnet Product"),
          Cl.stringUtf8("Production-ready product"),
          Cl.uint(5000000), // 5 STX
          Cl.stringUtf8("code"),
          Cl.stringUtf8("Production"),
          Cl.list([Cl.stringUtf8("production"), Cl.stringUtf8("mainnet")]),
          Cl.stringUtf8("🌐"),
          Cl.stringUtf8("https://preview.example.com/mainnet"),
          Cl.stringUtf8("https://content.example.com/mainnet"),
          Cl.stringUtf8("mainnet")
        ],
        creator1
      );
      expect(mainnetWork.result).toBeOk(Cl.uint(1));

      // Register work on testnet
      const testnetWork = simnet.callPublicFn(
        contractId,
        "register-work",
        [
          Cl.stringUtf8("Testnet Product"),
          Cl.stringUtf8("Testing product"),
          Cl.uint(1000000), // 1 STX
          Cl.stringUtf8("code"),
          Cl.stringUtf8("Testing"),
          Cl.list([Cl.stringUtf8("testing"), Cl.stringUtf8("testnet")]),
          Cl.stringUtf8("🧪"),
          Cl.stringUtf8("https://preview.example.com/testnet"),
          Cl.stringUtf8("https://content.example.com/testnet"),
          Cl.stringUtf8("testnet")
        ],
        creator1
      );
      expect(testnetWork.result).toBeOk(Cl.uint(2));

      // Create templates for both
      simnet.callPublicFn(
        contractId,
        "create-template",
        [
          Cl.uint(1),
          Cl.stringUtf8("Mainnet License"),
          Cl.stringUtf8("Production license"),
          Cl.uint(5000000),
          Cl.uint(144),
          Cl.stringUtf8("Production terms")
        ],
        creator1
      );

      simnet.callPublicFn(
        contractId,
        "create-template",
        [
          Cl.uint(2),
          Cl.stringUtf8("Testnet License"),
          Cl.stringUtf8("Testing license"),
          Cl.uint(1000000),
          Cl.uint(144),
          Cl.stringUtf8("Testing terms")
        ],
        creator1
      );

      // Check that both works exist and are properly categorized
      const mainnetWorkDetails = simnet.callReadOnlyFn(
        contractId,
        "get-ip-work",
        [Cl.uint(1)],
        creator1
      );
      expect(mainnetWorkDetails.result).toBeOk(Cl.some(Cl.tuple({
        title: Cl.stringUtf8("Mainnet Product"),
        description: Cl.stringUtf8("Production-ready product"),
        creator: Cl.principal(creator1),
        "creator-name": Cl.stringUtf8("Creator"),
        price: Cl.uint(5000000),
        "work-type": Cl.stringUtf8("code"),
        category: Cl.stringUtf8("Production"),
        tags: Cl.list([
          Cl.stringUtf8("production"),
          Cl.stringUtf8("mainnet")
        ]),
        thumbnail: Cl.stringUtf8("🌐"),
        "preview-url": Cl.stringUtf8("https://preview.example.com/mainnet"),
        "content-url": Cl.stringUtf8("https://content.example.com/mainnet"),
        "created-at": Cl.uint(0),
        "updated-at": Cl.uint(0),
        "is-active": Cl.bool(true),
        "total-sales": Cl.uint(0),
        "average-rating": Cl.uint(0),
        "total-reviews": Cl.uint(0),
        network: Cl.stringUtf8("mainnet"),
        "is-protected": Cl.bool(true)
      })));

      const testnetWorkDetails = simnet.callReadOnlyFn(
        contractId,
        "get-ip-work",
        [Cl.uint(2)],
        creator1
      );
      expect(testnetWorkDetails.result).toBeOk(Cl.some(Cl.tuple({
        title: Cl.stringUtf8("Testnet Product"),
        description: Cl.stringUtf8("Testing product"),
        creator: Cl.principal(creator1),
        "creator-name": Cl.stringUtf8("Creator"),
        price: Cl.uint(1000000),
        "work-type": Cl.stringUtf8("code"),
        category: Cl.stringUtf8("Testing"),
        tags: Cl.list([
          Cl.stringUtf8("testing"),
          Cl.stringUtf8("testnet")
        ]),
        thumbnail: Cl.stringUtf8("🧪"),
        "preview-url": Cl.stringUtf8("https://preview.example.com/testnet"),
        "content-url": Cl.stringUtf8("https://content.example.com/testnet"),
        "created-at": Cl.uint(0),
        "updated-at": Cl.uint(0),
        "is-active": Cl.bool(true),
        "total-sales": Cl.uint(0),
        "average-rating": Cl.uint(0),
        "total-reviews": Cl.uint(0),
        network: Cl.stringUtf8("testnet"),
        "is-protected": Cl.bool(true)
      })));
    });
  });

  describe("Error Handling & Recovery", () => {
    it("handles complex error scenarios gracefully", () => {
      // Create wallets
      simnet.callPublicFn(contractId, "create-wallet", [], creator1);
      simnet.callPublicFn(contractId, "create-wallet", [], buyer1);
      simnet.callPublicFn(contractId, "deposit-stx", [Cl.uint(2000000)], buyer1);

      // Try to purchase license for non-existent work
      const invalidPurchase = simnet.callPublicFn(
        contractId,
        "purchase-license",
        [Cl.uint(999), Cl.uint(999)], // Non-existent template and work
        buyer1
      );
      expect(invalidPurchase.result).toBeErr(Cl.uint(1008)); // ERR-TEMPLATE-NOT-FOUND

      // Try to create template for non-existent work
      const invalidTemplate = simnet.callPublicFn(
        contractId,
        "create-template",
        [
          Cl.uint(999), // Non-existent work
          Cl.stringUtf8("Invalid Template"),
          Cl.stringUtf8("This should fail"),
          Cl.uint(1000000),
          Cl.uint(144),
          Cl.stringUtf8("Invalid terms")
        ],
        creator1
      );
      expect(invalidTemplate.result).toBeErr(Cl.uint(1007)); // ERR-WORK-NOT-FOUND

      // Try to revoke non-existent license
      const invalidRevoke = simnet.callPublicFn(
        contractId,
        "revoke-license",
        [Cl.uint(999)],
        creator1
      );
      expect(invalidRevoke.result).toBeErr(Cl.uint(1009)); // ERR-LICENSE-NOT-FOUND

      // Check that wallet states remain unchanged
      const buyerBalance = simnet.callReadOnlyFn(
        contractId,
        "get-wallet-balance",
        [Cl.principal(buyer1)],
        buyer1
      );
      expect(buyerBalance.result).toBeOk(Cl.uint(2000000)); // Balance unchanged
    });
  });
});
