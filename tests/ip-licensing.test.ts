import { Cl } from "@stacks/transactions";
import { describe, it, expect } from "vitest";

describe("ip-licensing", () => {
  it("registers, creates template, purchases license, queries state", () => {
    const accounts = simnet.getAccounts();
    const deployer = accounts.get("deployer") as unknown as string;
    const buyer = accounts.get("wallet_1") as unknown as string;

    const contractId = `${deployer}.ip-licensing`;

    const reg = simnet.callPublicFn(
      contractId,
      "register-work",
      [Cl.stringUtf8("ipfs://demo-cid")],
      deployer,
    );
    expect(reg.result).toBeOk(Cl.uint(1));

    const tpl = simnet.callPublicFn(
      contractId,
      "create-template",
      [Cl.uint(1000), Cl.uint(144), Cl.stringUtf8("weekly use rights")],
      deployer,
    );
    expect(tpl.result).toBeOk(Cl.uint(1));

    const buy = simnet.callPublicFn(
      contractId,
      "purchase-license",
      [Cl.uint(1), Cl.uint(1), Cl.stringUtf8("license://u1")],
      buyer,
    );
    expect(buy.result).toBeOk(Cl.uint(1));

    const owner = simnet.callReadOnlyFn(contractId, "get-owner", [Cl.uint(1)], buyer);
    expect(owner.result).toBeOk(Cl.some(Cl.principal(buyer)));

    const uri = simnet.callReadOnlyFn(contractId, "get-token-uri", [Cl.uint(1)], buyer);
    expect(uri.result).toBeOk(Cl.some(Cl.stringUtf8("license://u1")));

    const revoked = simnet.callReadOnlyFn(contractId, "is-revoked", [Cl.uint(1)], buyer);
    expect(revoked.result).toBeOk(Cl.bool(false));
  });

  it("rejects purchase when template inactive", () => {
    const accounts = simnet.getAccounts();
    const deployer = accounts.get("deployer") as unknown as string;
    const buyer = accounts.get("wallet_2") as unknown as string;
    const contractId = `${deployer}.ip-licensing`;

    // fresh setup: register a work and create template id 1
    expect(
      simnet.callPublicFn(contractId, "register-work", [Cl.stringUtf8("ipfs://w2")], deployer).result,
    ).toBeOk(Cl.uint(1));
    expect(
      simnet.callPublicFn(
        contractId,
        "create-template",
        [Cl.uint(500), Cl.uint(10), Cl.stringUtf8("short")],
        deployer,
      ).result,
    ).toBeOk(Cl.uint(1));

    // deactivate template 1
    expect(
      simnet.callPublicFn(contractId, "set-template-active", [Cl.uint(1), Cl.bool(false)], deployer).result,
    ).toBeOk(Cl.bool(true));

    // attempt to buy -> err u102 (inactive)
    const buy2 = simnet.callPublicFn(
      contractId,
      "purchase-license",
      [Cl.uint(1), Cl.uint(1), Cl.stringUtf8("license://u2")],
      buyer,
    );
    expect(buy2.result).toBeErr(Cl.uint(102));
  });

  it("rejects revoke from non-creator", () => {
    const accounts = simnet.getAccounts();
    const deployer = accounts.get("deployer") as unknown as string;
    const attacker = accounts.get("wallet_3") as unknown as string;
    const buyer = accounts.get("wallet_4") as unknown as string;
    const contractId = `${deployer}.ip-licensing`;

    // setup: register work, create template, buyer purchases (license id 1)
    expect(
      simnet.callPublicFn(contractId, "register-work", [Cl.stringUtf8("ipfs://w3")], deployer).result,
    ).toBeOk(Cl.uint(1));
    expect(
      simnet.callPublicFn(
        contractId,
        "create-template",
        [Cl.uint(777), Cl.uint(7), Cl.stringUtf8("t")],
        deployer,
      ).result,
    ).toBeOk(Cl.uint(1));
    expect(
      simnet.callPublicFn(
        contractId,
        "purchase-license",
        [Cl.uint(1), Cl.uint(1), Cl.stringUtf8("license://x")],
        buyer,
      ).result,
    ).toBeOk(Cl.uint(1));

    // attacker tries to revoke license 1 -> unauthorized
    const r = simnet.callPublicFn(contractId, "revoke", [Cl.uint(1)], attacker);
    expect(r.result).toBeErr(Cl.uint(100));
  });
});



