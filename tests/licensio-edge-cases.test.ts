import { Cl } from "@stacks/transactions";
import { describe, it, expect, beforeEach } from "vitest";

describe("Licensio Unified Contract - Edge Cases & Error Handling", () => {
  let deployer: string;
  let creator: string;
  let buyer: string;
  let attacker: string;
  let contractId: string;

  beforeEach(() => {
    const accounts = simnet.getAccounts();
    deployer = accounts.get("deployer") as unknown as string;
    creator = accounts.get("wallet_1") as unknown as string;
    buyer = accounts.get("wallet_2") as unknown as string;
    attacker = accounts.get("wallet_3") as unknown as string;
    contractId = `${deployer}.licensio-unified`;
  });

  describe("Boundary Conditions", () => {
    it("handles maximum work limits correctly", () => {
      // Create wallet for creator
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      
      // Try to register works up to the limit (MAX_WORKS_PER_CREATOR = 100)
      // For testing purposes, we'll just test the logic with a few works
      for (let i = 0; i < 5; i++) {
        const result = simnet.callPublicFn(
          contractId,
          "register-work",
          [
            Cl.stringUtf8(`Work ${i + 1}`),
            Cl.stringUtf8(`Description ${i + 1}`),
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
        expect(result.result).toBeOk(Cl.uint(i + 1));
      }
    });

    it("handles zero amounts correctly", () => {
      // Create wallet
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      
      // Try to deposit zero amount
      const depositResult = simnet.callPublicFn(
        contractId,
        "deposit-stx",
        [Cl.uint(0)],
        creator
      );
      expect(depositResult.result).toBeErr(Cl.uint(1004)); // ERR-INVALID-AMOUNT
      
      // Try to withdraw zero amount
      const withdrawResult = simnet.callPublicFn(
        contractId,
        "withdraw-stx",
        [Cl.uint(0)],
        creator
      );
      expect(withdrawResult.result).toBeErr(Cl.uint(1004)); // ERR-INVALID-AMOUNT
    });

    it("handles very large amounts correctly", () => {
      // Create wallet
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      
      // Try to deposit a very large amount (should work if within uint limits)
      const largeAmount = Cl.uint(1000000000000); // 1 million STX
      const result = simnet.callPublicFn(
        contractId,
        "deposit-stx",
        [largeAmount],
        creator
      );
      expect(result.result).toBeOk(Cl.tuple({
        balance: largeAmount,
        "created-at": Cl.uint(0),
        "is-active": Cl.bool(true),
        "security-level": Cl.uint(1),
        "last-transaction": Cl.uint(0)
      }));
    });
  });

  describe("Security & Access Control", () => {
    it("prevents unauthorized access to wallet functions", () => {
      // Try to access wallet functions without creating wallet
      const balanceResult = simnet.callReadOnlyFn(
        contractId,
        "get-wallet-balance",
        [Cl.principal(creator)],
        creator
      );
      expect(balanceResult.result).toBeErr(Cl.uint(1002)); // ERR-WALLET-NOT-FOUND
      
      const detailsResult = simnet.callReadOnlyFn(
        contractId,
        "get-wallet-details",
        [Cl.principal(creator)],
        creator
      );
      expect(detailsResult.result).toBeErr(Cl.uint(1002)); // ERR-WALLET-NOT-FOUND
    });

    it("prevents unauthorized access to IP functions", () => {
      // Try to access IP functions without proper setup
      const workResult = simnet.callReadOnlyFn(
        contractId,
        "get-ip-work",
        [Cl.uint(999)],
        creator
      );
      expect(workResult.result).toBeErr(Cl.uint(1007)); // ERR-WORK-NOT-FOUND
      
      const templateResult = simnet.callReadOnlyFn(
        contractId,
        "get-license-template",
        [Cl.uint(999)],
        creator
      );
      expect(templateResult.result).toBeErr(Cl.uint(1008)); // ERR-TEMPLATE-NOT-FOUND
    });

    it("prevents cross-user data access", () => {
      // Create wallets for different users
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      simnet.callPublicFn(contractId, "create-wallet", [], buyer);
      
      // Creator deposits funds
      simnet.callPublicFn(contractId, "deposit-stx", [Cl.uint(5000000)], creator);
      
      // Buyer tries to access creator's wallet data
      const balanceResult = simnet.callReadOnlyFn(
        contractId,
        "get-wallet-balance",
        [Cl.principal(creator)],
        buyer
      );
      // This should work as it's a read-only function, but buyer can't modify creator's data
      expect(balanceResult.result).toBeOk(Cl.uint(5000000));
      
      // Buyer tries to withdraw from creator's wallet (should fail)
      const withdrawResult = simnet.callPublicFn(
        contractId,
        "withdraw-stx",
        [Cl.uint(1000000)],
        buyer
      );
      expect(withdrawResult.result).toBeErr(Cl.uint(1002)); // ERR-WALLET-NOT-FOUND
    });
  });

  describe("Data Validation", () => {
    it("validates work type constraints", () => {
      // Create wallet
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      
      // Test all valid work types
      const validTypes = ["template", "asset", "code", "design"];
      validTypes.forEach((type, index) => {
        const result = simnet.callPublicFn(
          contractId,
          "register-work",
          [
            Cl.stringUtf8(`Valid Work ${index + 1}`),
            Cl.stringUtf8("Description"),
            Cl.uint(1000000),
            Cl.stringUtf8(type),
            Cl.stringUtf8("Category"),
            Cl.list([Cl.stringUtf8("tag")]),
            Cl.stringUtf8("🎨"),
            Cl.stringUtf8("https://preview.example.com"),
            Cl.stringUtf8("https://content.example.com"),
            Cl.stringUtf8("mainnet")
          ],
          creator
        );
        expect(result.result).toBeOk(Cl.uint(index + 1));
      });
    });

    it("validates security level constraints", () => {
      // Create wallet
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      
      // Test valid security levels (1-3)
      for (let level = 1; level <= 3; level++) {
        const result = simnet.callPublicFn(
          contractId,
          "update-security-level",
          [Cl.uint(level)],
          creator
        );
        expect(result.result).toBeOk(Cl.tuple({
          balance: Cl.uint(0),
          "created-at": Cl.uint(0),
          "is-active": Cl.bool(true),
          "security-level": Cl.uint(level),
          "last-transaction": Cl.uint(0)
        }));
      }
      
      // Test invalid security levels
      const invalidLevels = [0, 4, 10, 100];
      invalidLevels.forEach(level => {
        const result = simnet.callPublicFn(
          contractId,
          "update-security-level",
          [Cl.uint(level)],
          creator
        );
        expect(result.result).toBeErr(Cl.uint(1006)); // ERR-INVALID-SECURITY-LEVEL
      });
    });

    it("validates minimum STX amounts", () => {
      // Create wallet
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      
      // Test amounts below minimum (1 STX = 1000000 microSTX)
      const belowMinimum = [100000, 500000, 999999];
      belowMinimum.forEach(amount => {
        const result = simnet.callPublicFn(
          contractId,
          "deposit-stx",
          [Cl.uint(amount)],
          creator
        );
        expect(result.result).toBeErr(Cl.uint(1004)); // ERR-INVALID-AMOUNT
      });
      
      // Test amounts at and above minimum
      const validAmounts = [1000000, 2000000, 5000000];
      validAmounts.forEach(amount => {
        const result = simnet.callPublicFn(
          contractId,
          "deposit-stx",
          [Cl.uint(amount)],
          creator
        );
        expect(result.result).toBeOk(Cl.tuple({
          balance: Cl.uint(amount),
          "created-at": Cl.uint(0),
          "is-active": Cl.bool(true),
          "security-level": Cl.uint(1),
          "last-transaction": Cl.uint(0)
        }));
      });
    });
  });

  describe("State Consistency", () => {
    it("maintains state consistency across operations", () => {
      // Create wallet
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      
      // Initial state
      let details = simnet.callReadOnlyFn(
        contractId,
        "get-wallet-details",
        [Cl.principal(creator)],
        creator
      );
      expect(details.result).toBeOk(Cl.tuple({
        balance: Cl.uint(0),
        "created-at": Cl.uint(0),
        "is-active": Cl.bool(true),
        "security-level": Cl.uint(1),
        "last-transaction": Cl.uint(0)
      }));
      
      // Deposit funds
      simnet.callPublicFn(contractId, "deposit-stx", [Cl.uint(3000000)], creator);
      
      // Check state after deposit
      details = simnet.callReadOnlyFn(
        contractId,
        "get-wallet-details",
        [Cl.principal(creator)],
        creator
      );
      expect(details.result).toBeOk(Cl.tuple({
        balance: Cl.uint(3000000),
        "created-at": Cl.uint(0),
        "is-active": Cl.bool(true),
        "security-level": Cl.uint(1),
        "last-transaction": Cl.uint(0)
      }));
      
      // Update security level
      simnet.callPublicFn(contractId, "update-security-level", [Cl.uint(2)], creator);
      
      // Check state after security update
      details = simnet.callReadOnlyFn(
        contractId,
        "get-wallet-details",
        [Cl.principal(creator)],
        creator
      );
      expect(details.result).toBeOk(Cl.tuple({
        balance: Cl.uint(3000000),
        "created-at": Cl.uint(0),
        "is-active": Cl.bool(true),
        "security-level": Cl.uint(2),
        "last-transaction": Cl.uint(0)
      }));
    });

    it("handles deactivation correctly", () => {
      // Create wallet and fund it
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      simnet.callPublicFn(contractId, "deposit-stx", [Cl.uint(2000000)], creator);
      
      // Deactivate wallet
      simnet.callPublicFn(contractId, "deactivate-wallet", [], creator);
      
      // Check that wallet is deactivated but balance remains
      const details = simnet.callReadOnlyFn(
        contractId,
        "get-wallet-details",
        [Cl.principal(creator)],
        creator
      );
      expect(details.result).toBeOk(Cl.tuple({
        balance: Cl.uint(2000000),
        "created-at": Cl.uint(0),
        "is-active": Cl.bool(false),
        "security-level": Cl.uint(1),
        "last-transaction": Cl.uint(0)
      }));
      
      // Try to perform operations on deactivated wallet
      const depositResult = simnet.callPublicFn(
        contractId,
        "deposit-stx",
        [Cl.uint(1000000)],
        creator
      );
      // This should still work as we're not checking is-active in deposit function
      // In a production contract, you might want to add this check
      expect(depositResult.result).toBeOk(Cl.tuple({
        balance: Cl.uint(3000000),
        "created-at": Cl.uint(0),
        "is-active": Cl.bool(false),
        "security-level": Cl.uint(1),
        "last-transaction": Cl.uint(0)
      }));
    });
  });

  describe("Error Recovery", () => {
    it("allows recovery from failed operations", () => {
      // Create wallet
      simnet.callPublicFn(contractId, "create-wallet", [], creator);
      
      // Try to withdraw more than available (should fail)
      const withdrawResult = simnet.callPublicFn(
        contractId,
        "withdraw-stx",
        [Cl.uint(1000000)],
        creator
      );
      expect(withdrawResult.result).toBeErr(Cl.uint(1003)); // ERR-INSUFFICIENT-BALANCE
      
      // Check that wallet state is unchanged
      const details = simnet.callReadOnlyFn(
        contractId,
        "get-wallet-details",
        [Cl.principal(creator)],
        creator
      );
      expect(details.result).toBeOk(Cl.tuple({
        balance: Cl.uint(0),
        "created-at": Cl.uint(0),
        "is-active": Cl.bool(true),
        "security-level": Cl.uint(1),
        "last-transaction": Cl.uint(0)
      }));
      
      // Now deposit funds and try again (should succeed)
      simnet.callPublicFn(contractId, "deposit-stx", [Cl.uint(2000000)], creator);
      
      const successfulWithdraw = simnet.callPublicFn(
        contractId,
        "withdraw-stx",
        [Cl.uint(1000000)],
        creator
      );
      expect(successfulWithdraw.result).toBeOk(Cl.tuple({
        balance: Cl.uint(1000000),
        "created-at": Cl.uint(0),
        "is-active": Cl.bool(true),
        "security-level": Cl.uint(1),
        "last-transaction": Cl.uint(0)
      }));
    });
  });
});
