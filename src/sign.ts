import { privateKeyToAccount } from "viem/accounts";
import { checkProof } from "./check.ts";
import { messageOf, type Hex, type Proof } from "./format.ts";

/**
 * Signs the report with EIP-191 and returns the proof with an `author`.
 * Refuses a proof that fails `checkProof`, so a key never signs an edited report.
 */
export async function signProof(proof: Proof, privateKey: string): Promise<Proof> {
  if (!/^0x[0-9a-fA-F]{64}$/.test(privateKey)) throw new Error("The private key must be 0x and 64 hex characters.");
  const { author: _, ...plain } = proof, bad = (await checkProof(plain)).rows.filter((r) => !r.ok);
  if (bad.length) throw new Error(`Not signed. Failed: ${bad.map((r) => r.name).join(", ")}.`);
  const me = privateKeyToAccount(privateKey as Hex);
  return { ...plain, author: { address: me.address, signature: await me.signMessage({ message: messageOf(proof.report) }) } };
}
