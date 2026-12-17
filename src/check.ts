import { ENGINE, luckBar, reportHash, strategyHash } from "huntra-backtest";
import { verifyMessage } from "viem";
import { messageOf, type Proof } from "./format.ts";

export type Row = { name: string; ok: boolean; text: string };

/**
 * Checks a proof file with no network: hashes, report fields and the author signature.
 * This does not re-run the backtest. Use huntra-verify for a re-run on Lighter data.
 */
export async function checkProof(proof: Proof): Promise<{ rows: Row[]; ok: boolean }> {
  const r = proof.report, { hash, ...body } = r, a = proof.author;
  const rows: Row[] = [
    { name: "Engine", ok: r.engine === ENGINE, text: `The report comes from ${ENGINE}.` },
    { name: "Strategy", ok: r.strategyHash === strategyHash(proof.strategy), text: "The strategy in the file has the hash in the report." },
    { name: "Report hash", ok: reportHash(body) === hash, text: "The report fields give the report hash." },
    { name: "Checks", ok: r.luckBar === luckBar(r.attempts) && r.passed === r.checks.every((c) => c.ok), text: "The luck bar fits the attempts, and passed fits the checks." },
  ];
  if (a) rows.push({ name: "Author", ok: await verifyMessage({ address: a.address, message: messageOf(r), signature: a.signature }).catch(() => false), text: `${a.address} signed this report.` });
  return { rows, ok: rows.every((x) => x.ok) };
}
