import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";

const read = async (f: string) => JSON.parse(await readFile(join(import.meta.dirname, f), "utf8"));

// No validator dependency: this test checks that the schema lists the fields of a real report, in the same order.
test("the schema has every field of a real report", async () => {
  const schema = await read("../proof.schema.json"), proof = await read("fixtures/btc-trend.json");
  assert.deepEqual(schema.$defs.report.required, Object.keys(proof.report));
  assert.deepEqual(schema.$defs.strategy.required, Object.keys(proof.strategy));
  assert.deepEqual(schema.$defs.result.required, Object.keys(proof.report.seen));
  assert.equal(schema.$defs.report.properties.engine.const, proof.report.engine);
});
