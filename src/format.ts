import { parse, type Report, type Strategy } from "huntra-backtest";

export type Hex = `0x${string}`;
/** A proof file: the strategy, the report and, if the builder signed it, the author. */
export type Proof = { strategy: Strategy; report: Report; author?: { address: Hex; signature: Hex } };

/** The EIP-191 message that an author signs. Same text as in the Huntra studio. */
export const messageOf = (r: Report) => `Huntra proof of backtest\nMarket: ${r.market}\nAttempts: ${r.attempts}\nStrategy hash: ${r.strategyHash}\nReport hash: ${r.hash}`;

/** Reads the text of a proof file. Throws when it is not JSON or not a Huntra proof. The strategy is parsed. */
export function readProof(text: string): Proof {
  let x: Proof;
  try { x = JSON.parse(text); } catch { throw new Error("This is not a JSON file."); }
  const r = x?.report;
  if (!r || typeof r.hash !== "string" || !Number.isInteger(r.to) || !Number.isInteger(r.attempts) || r.attempts < 1 || !Array.isArray(r.checks)) throw new Error("This is not a Huntra proof file.");
  const a = x.author;
  if (a !== undefined && (!/^0x[0-9a-fA-F]{40}$/.test(String(a?.address)) || !/^0x[0-9a-fA-F]+$/.test(String(a?.signature)))) throw new Error("author must hold an address and a signature.");
  return { ...x, strategy: parse(x.strategy) };
}
