import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { main } from "../src/run.ts";
import { fixture, TEST_KEY } from "./helpers.ts";

const file = join(import.meta.dirname, "fixtures", "btc-trend.json");
const run = async (args: string[], stdin?: string, env: Record<string, string> = {}) => {
  const out: string[] = [], err: string[] = [];
  const code = await main(args, { out: (s) => out.push(s), err: (s) => err.push(s), stdin: async () => stdin ?? "", env });
  return { code, out: out.join("\n"), err: err.join("\n") };
};

test("check passes a real proof file", async () => {
  const r = await run(["check", file]);
  assert.equal(r.code, 0);
  assert.match(r.out, /OK {2}0xbfd246bc/);
  assert.equal(JSON.parse((await run(["check", file, "--json"])).out).ok, true);
});

test("check fails an edited file with exit code 1", async () => {
  const p = JSON.parse(await fixture());
  p.report.unseen.return = 0.9;
  const r = await run(["check", "-"], JSON.stringify(p));
  assert.equal(r.code, 1);
  assert.match(r.out, /FAIL {2}Report hash/);
});

test("sign then check gives an author row", async () => {
  const signed = await run(["sign", file], undefined, { HUNTRA_PRIVATE_KEY: TEST_KEY });
  assert.equal(signed.code, 0);
  const r = await run(["check", "-"], signed.out);
  assert.equal(r.code, 0);
  assert.match(r.out, /ok {4}Author: 0x/);
  assert.equal((await run(["sign", file])).code, 2);
});

test("message prints the EIP-191 text; bad input exits with 2", async () => {
  assert.match((await run(["message", file])).out, /^Huntra proof of backtest\nMarket: BTC/);
  assert.equal((await run([])).code, 2);
  assert.equal((await run(["check", "-"], "{}")).code, 2);
  assert.equal((await run(["nope", file])).code, 2);
});
