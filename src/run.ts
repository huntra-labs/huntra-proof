import { readFile, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { checkProof } from "./check.ts";
import { messageOf, readProof } from "./format.ts";
import { signProof } from "./sign.ts";

export const HELP = `huntra-proof: check and sign Huntra proof of backtest files.

Usage:
  huntra-proof check <file|-> [--json]
  huntra-proof message <file|->
  huntra-proof sign <file|-> [--out <file>]

check    Checks hashes, report fields and the author signature. No network. No re-run.
message  Prints the EIP-191 message that an author signs.
sign     Signs with the key in HUNTRA_PRIVATE_KEY and writes the proof with an author.

Exit codes: 0 ok, 1 a check failed or an error, 2 usage error or not a proof file.`;

export type Io = { out: (s: string) => void; err: (s: string) => void; stdin?: () => Promise<string>; env?: Record<string, string | undefined> };

const stdin = async () => { let s = ""; for await (const c of process.stdin) s += c; return s; };

/** Runs the CLI. Returns the exit code. */
export async function main(argv: string[], io: Io): Promise<number> {
  let a;
  try { a = parseArgs({ args: argv, allowPositionals: true, options: { json: { type: "boolean" }, out: { type: "string" }, help: { type: "boolean", short: "h" } } }); }
  catch (e) { io.err(`${(e as Error).message}\n\n${HELP}`); return 2; }
  const [cmd, file] = a.positionals;
  if (a.values.help) { io.out(HELP); return 0; }
  if (!cmd || !file || !["check", "message", "sign"].includes(cmd)) { io.err(HELP); return 2; }
  let proof;
  try { proof = readProof(file === "-" ? await (io.stdin ?? stdin)() : await readFile(file, "utf8")); }
  catch (e) { io.err((e as Error).message); return 2; }
  try {
    if (cmd === "message") { io.out(messageOf(proof.report)); return 0; }
    if (cmd === "sign") {
      const key = (io.env ?? process.env).HUNTRA_PRIVATE_KEY;
      if (!key) { io.err("Set HUNTRA_PRIVATE_KEY to the key that signs."); return 2; }
      const signed = JSON.stringify(await signProof(proof, key), null, 2);
      if (a.values.out) await writeFile(a.values.out, signed + "\n"); else io.out(signed);
      io.err(`Signed by ${JSON.parse(signed).author.address}.`);
      return 0;
    }
    const r = await checkProof(proof);
    if (a.values.json) io.out(JSON.stringify({ ok: r.ok, rows: r.rows, report: proof.report.hash }, null, 2));
    else io.out([...r.rows.map((x) => `${x.ok ? "ok  " : "FAIL"}  ${x.name}: ${x.text}`), "", r.ok ? `OK  ${proof.report.hash}` : "NOT OK"].join("\n"));
    return r.ok ? 0 : 1;
  } catch (e) { io.err((e as Error).message); return 1; }
}
