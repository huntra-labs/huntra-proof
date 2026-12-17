import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** A real reply of POST https://dapp.huntra.app/api/proof for the BTC trend starter with to = 1797465600. */
export const fixture = () => readFile(join(import.meta.dirname, "fixtures", "btc-trend.json"), "utf8");
/** A public test key. It is not a secret and it holds no funds. */
export const TEST_KEY = `0x${"11".repeat(32)}` as const;
