# huntra-proof

The proof of backtest file of [Huntra](https://dapp.huntra.app): format, JSON schema, hash checks and EIP-191 author signatures.

A proof file holds the strategy, the report and, if the builder signed it, the author. The Huntra studio downloads this file, and `POST https://dapp.huntra.app/api/proof` returns it.

This package checks a proof file with no network. It does not re-run the backtest. For a re-run on Lighter data, use [huntra-verify](https://github.com/huntra-labs/huntra-verify).

## Install

```sh
npm install github:huntra-labs/huntra-proof#v0.1.0
```

Node.js 22 or later. Dependencies: [huntra-backtest](https://github.com/huntra-labs/huntra-backtest) for the hashes, and viem for signatures.

## Quickstart

Get a proof file from the API, then check it:

```sh
curl -s -X POST https://dapp.huntra.app/api/proof -H 'content-type: application/json' \
  -d '{"strategy":{"kind":"trend","market":"BTC","hours":1,"p":[12,60],"side":"both","size":50,"leverage":2,"maxDrawdown":20,"slippageBps":3},"attempts":1,"to":1797465600}' > proof.json
npx huntra-proof check proof.json
```

Output of a real run:

```
ok    Engine: The report comes from huntra-engine/0.1.
ok    Strategy: The strategy in the file has the hash in the report.
ok    Report hash: The report fields give the report hash.
ok    Checks: The luck bar fits the attempts, and passed fits the checks.

OK  0xbfd246bc9303dc82fb489306117779da923e063bce073f1d2f474311e8e0fd21
```

Sign it as the author. The key comes from the environment, never from an argument:

```sh
HUNTRA_PRIVATE_KEY=0x... npx huntra-proof sign proof.json --out signed.json
npx huntra-proof check signed.json
```

From code:

```js
import { readFile } from "node:fs/promises";
import { checkProof, readProof } from "huntra-proof";

const proof = readProof(await readFile("proof.json", "utf8"));
const { ok, rows } = await checkProof(proof);
console.log(ok, rows.map((r) => r.name).join(", "));
```

## The file

```json
{
  "strategy": { "kind": "trend", "market": "BTC", "hours": 1, "p": [12, 60], "side": "both", "size": 50, "leverage": 2, "maxDrawdown": 20, "slippageBps": 3 },
  "report": { "engine": "huntra-engine/0.1", "market": "BTC", "from": 1782504000, "split": 1792976400, "to": 1797465600, "dataHash": "0x…", "strategyHash": "0x…", "attempts": 1, "…": "…", "hash": "0x…" },
  "author": { "address": "0x…", "signature": "0x…" }
}
```

A full signed example is in [`examples/btc-trend-signed.json`](examples/btc-trend-signed.json). It is signed with a public test key (`0x11` repeated 32 times) that holds no funds.

The full schema is in [`proof.schema.json`](proof.schema.json). Import it as `huntra-proof/proof.schema.json`.

- `report.hash` is the SHA-256 of the JSON of the report without `hash`, in the key order of the engine.
- `report.strategyHash` is the SHA-256 of the JSON of the parsed strategy.
- `report.to` is the end of the data. A re-run with the same `to` reads the same Lighter rows.
- `author.signature` is an EIP-191 signature of this message:

```
Huntra proof of backtest
Market: BTC
Attempts: 1
Strategy hash: 0x9ebf2336e101c0f2269fcccca8b16351110eb3dfa824033b2d7151e91c6d6277
Report hash: 0xbfd246bc9303dc82fb489306117779da923e063bce073f1d2f474311e8e0fd21
```

## CLI

```
huntra-proof check <file|-> [--json]
huntra-proof message <file|->
huntra-proof sign <file|-> [--out <file>]
```

| Command | Use |
|---|---|
| `check` | Checks the engine, the strategy hash, the report hash, the luck bar and `passed`, and the author signature. |
| `message` | Prints the message that an author signs. |
| `sign` | Signs with `HUNTRA_PRIVATE_KEY`. It refuses a file that fails `check`. |

Exit codes: 0 ok, 1 a check failed or an error, 2 usage error or not a proof file.

## API

| Export | Use |
|---|---|
| `readProof(text)` | Reads a proof file. Throws when it is not a Huntra proof. The strategy is parsed. |
| `checkProof(proof)` | Rows `{ name, ok, text }` and `ok`. No network. |
| `signProof(proof, privateKey)` | Returns the proof with an `author`. |
| `messageOf(report)` | The EIP-191 message. Same text as in the studio. |

## Limits

- `check` shows that the file is not edited. It does not show that the numbers come from real data. Use huntra-verify for a re-run.
- A signature shows who published a report. It does not make the strategy good.
- A report shows the past. It does not promise profit.

## Tests

```sh
npm test
```

The tests use a real reply of the proof API in `tests/fixtures/btc-trend.json`.

## License

Apache-2.0
