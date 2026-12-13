# PQC Ready Check

Paste your dependency file, get your post-quantum migration checklist in 60 seconds.

PQC Ready Check scans a project's declared dependency file and outputs:

- a **Cryptographic Bill of Materials (CBOM)** — every crypto library found, its
  algorithms, quantum risk (high/medium/low), and migration target;
- a **0–100 exposure score** (inventory heuristic: high = 30, medium = 15, low = 5);
- a **P0–P2 migration checklist** mapped to NIST standards — ML-KEM (FIPS 203),
  ML-DSA (FIPS 204), and hybrid X25519MLKEM768 key exchange.

Supported formats, auto-detected from the pasted content: `package.json`,
`requirements.txt` / `pyproject.toml`, `go.mod` (+ Go imports), `Cargo.toml`,
`pom.xml` / Gradle, `composer.json`, `.csproj`, `Gemfile`, plus lockfiles
(package-lock.json, yarn.lock, pnpm-lock.yaml, Cargo.lock, poetry.lock,
Gemfile.lock, composer.lock, go.sum) — 88 crypto dependencies mapped
(63 pre-event starter research + 25 added in-window on Day 2), format-aware so short names (e.g. Rust crate `rsa`) do not
false-positive on other ecosystems.

## Privacy

The scan runs **entirely in the browser**. The pasted dependency file is never
uploaded, stored, or sent to any server. There is no backend.

## Honest scope

- Declared dependencies in the file you give it. A manifest lists direct
  dependencies; a lockfile also lists the transitive entries resolved in that
  file, and those are scanned too. No runtime-configuration or
  custom-implementation audit; a clean result is not a guarantee.
- Exposure ratings follow NIST IR 8547 categories. The score is an inventory
  heuristic, not a probability of compromise.
- Nothing here claims RSA or elliptic curves are broken today. This is
  migration readiness, not cryptanalysis.

## Disclosure (Merry Shipmas)

Built for **Merry Shipmas, Dec 12–19, 2026**. The 63-entry knowledge base and
scoring prototype began as **pre-event starter research** (Dec 11, 2026,
including a stress test of seven pastes that an earlier 38-entry base scored a
false 0/100). The entered application — JavaScript port of the engine, format
auto-detection, CBOM report, checklist generation, samples, UI, tests and
deployment — was built inside the event window. See `CHANGELOG.md` for the
version record.

## Architecture

Static single-page app, no build step, no dependencies:

- `index.html` — page, copy, styles
- `scan.js` — knowledge base + format detection + scoring + checklist
  (UMD: runs in the browser and under Node for tests)
- `app.js` — UI wiring, samples, score reveal, Markdown/JSON export,
  drag-and-drop / file picker (file read locally via FileReader, 5MB guard,
  auto-scan on load; nothing is uploaded)
- `test/scan.test.js` — headless verification that the JS port reproduces the
  prototype scores exactly, with auto-detection (no format argument)

## Run locally

```sh
cd app
python3 -m http.server 8000   # then open http://localhost:8000
node test/scan.test.js        # verify scores
```

## Verified sample scores

| Sample | Score |
|---|---|
| Node wallet API (ethers, jsonwebtoken, libsodium-wrappers, bcrypt) | 95 |
| Java pom.xml (Auth0 java-jwt + Spring Security) | 45 |
| Go payments (x/crypto, crypto/tls, crypto/rsa, crypto/ecdsa) | 100 |
| Python custody (cryptography, paramiko, pyjwt) | 90 |
| Rust signing (ring, ed25519-dalek, k256, sha2) | 95 |
| Solana dApp | 35 |
| Clean control (express, react) | 0 |
| Stress: PHP / .NET / Ruby / Go-Ethereum / Python web3 / Node elliptic | 60 / 45 / 90 / 60 / 60 / 65 |

Java scores 45 deliberately: java-jwt is high (30), Spring Security is medium
(15) because it may be only BCrypt password hashing or a JWT resource server —
the tool marks uncertainty instead of exaggerating.
