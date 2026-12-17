import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { messageOf, readProof } from "../src/format.ts";

// A real reply of POST https://dapp.huntra.app/api/proof for the BTC trend starter with to = 1797465600.
export const fixture = () => readFile(join(import.meta.dirname, "fixtures", "btc-trend.json"), "utf8");

test("readProof reads a reply of the proof API", async () => {
  const p = readProof(await fixture());
  assert.equal(p.strategy.kind, "trend");
  assert.equal(p.report.hash, "0xbfd246bc9303dc82fb489306117779da923e063bce073f1d2f474311e8e0fd21");
});

test("messageOf is the text that the studio signs", async () => {
  const p = readProof(await fixture());
  assert.equal(messageOf(p.report), [
    "Huntra proof of backtest", "Market: BTC", "Attempts: 1",
    "Strategy hash: 0x9ebf2336e101c0f2269fcccca8b16351110eb3dfa824033b2d7151e91c6d6277",
    "Report hash: 0xbfd246bc9303dc82fb489306117779da923e063bce073f1d2f474311e8e0fd21",
  ].join("\n"));
});

test("readProof refuses other files", async () => {
  const p = JSON.parse(await fixture());
  assert.throws(() => readProof("x"), /not a JSON file/);
  assert.throws(() => readProof("{}"), /not a Huntra proof/);
  assert.throws(() => readProof(JSON.stringify({ ...p, report: { ...p.report, attempts: 0 } })), /not a Huntra proof/);
  assert.throws(() => readProof(JSON.stringify({ ...p, strategy: { ...p.strategy, kind: "x" } })), /kind/);
  assert.throws(() => readProof(JSON.stringify({ ...p, author: { address: "0x1" } })), /author/);
});
