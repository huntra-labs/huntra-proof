import assert from "node:assert/strict";
import { test } from "node:test";
import { privateKeyToAccount } from "viem/accounts";
import { checkProof } from "../src/check.ts";
import { readProof } from "../src/format.ts";
import { signProof } from "../src/sign.ts";
import { fixture, TEST_KEY } from "./helpers.ts";

test("signProof adds an author that checkProof accepts", async () => {
  const p = await signProof(readProof(await fixture()), TEST_KEY);
  assert.equal(p.author!.address, privateKeyToAccount(TEST_KEY).address);
  assert.ok((await checkProof(p)).ok);
});

test("signProof refuses an edited report and a bad key", async () => {
  const p = readProof(await fixture());
  await assert.rejects(signProof({ ...p, report: { ...p.report, attempts: 2 } }, TEST_KEY), /Failed: Report hash, Checks/);
  await assert.rejects(signProof(p, "0x12"), /64 hex/);
});
