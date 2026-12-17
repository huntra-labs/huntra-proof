# Changelog

## v0.1.0

- `readProof`: reads a proof file with a strategy, a report and an optional author.
- `messageOf`: the EIP-191 message of the Huntra studio.
- `checkProof`: engine, strategy hash, report hash, luck bar and `passed`, and the author signature, with no network.
- `signProof`: signs with a private key after the checks pass.
- `proof.schema.json`: the JSON schema of a proof file.
- CLI `huntra-proof check|message|sign <file|->`. The key comes from `HUNTRA_PRIVATE_KEY`.
