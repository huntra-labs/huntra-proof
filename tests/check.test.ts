import assert from "node:assert/strict";
import { test } from "node:test";
import { privateKeyToAccount } from "viem/accounts";
import { checkProof } from "../src/check.ts";
import { messageOf, readProof } from "../src/format.ts";
import { fixture, TEST_KEY } from "./helpers.ts";

const names = (rows: { name: string; ok: boolean }[]) => rows.filter((r) => !r.ok).map((r) => r.name);

test("a real API reply passes all checks", async () => {
  const r = await checkProof(readProof(await fixture()));
  assert.ok(r.ok);
  assert.deepEqual(r.rows.map((x) => x.name), ["Engine", "Strategy", "Report hash", "Checks"]);
});

test("an edited number, strategy or engine fails", async () => {
  const p = readProof(await fixture());
  assert.deepEqual(names((await checkProof({ ...p, report: { ...p.report, unseen: { ...p.report.unseen, return: 9 } } })).rows), ["Report hash"]);
  assert.deepEqual(names((await checkProof({ ...p, strategy: { ...p.strategy, p: [13, 60] } })).rows), ["Strategy"]);
  assert.deepEqual(names((await checkProof({ ...p, report: { ...p.report, engine: "x" } })).rows), ["Engine", "Report hash"]);
  assert.deepEqual(names((await checkProof({ ...p, report: { ...p.report, passed: true } })).rows), ["Report hash", "Checks"]);
});

test("a signature from the author passes, and another address fails", async () => {
  const p = readProof(await fixture()), me = privateKeyToAccount(TEST_KEY);
  const author = { address: me.address, signature: await me.signMessage({ message: messageOf(p.report) }) };
  assert.ok((await checkProof({ ...p, author })).ok);
  assert.deepEqual(names((await checkProof({ ...p, author: { ...author, address: "0x0000000000000000000000000000000000000001" } })).rows), ["Author"]);
  assert.deepEqual(names((await checkProof({ ...p, author: { ...author, signature: "0x1234" } })).rows), ["Author"]);
});
