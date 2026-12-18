# Changelog — progress record for judging

## Pre-event starter research (declared, not part of the entered build)

- **Dec 9, 2026** — Knowledge-base draft (17 dependencies) and scoring
  prototype; three sample stacks scored.
- **Dec 9, 2026** — KB expanded to 38 dependencies, Cargo.toml/Rust and Solana
  coverage added; five demo scores + clean control.
- **Dec 11, 2026** — Stress test: seven realistic pastes (Java, PHP, .NET,
  Ruby, Go-Ethereum, Python web3, Node elliptic) all scored a false 0/100.
  KB expanded to 63 dependencies / 8 formats; all seven fixed
  (45/60/45/90/60/60/65), demo scores unchanged, regression assertions added.

## Entered build (Merry Shipmas window, Dec 12–19, 2026)

- **Dec 12, 2026 (day 1)** — Entered application built and deployed:
  - Rules engine ported faithfully to client-side JavaScript (`scan.js`),
    100% in-browser scanning (pasted file never leaves the device).
  - Format auto-detection for all 8 formats (prototype required a format
    argument); unknown content falls back to best-match format instead of a
    false "clean".
  - Single-page UI: paste → animated exposure-score reveal → CBOM table →
    P0–P2 migration checklist; one-click samples (Node 95, Java 45, Go 100,
    Python 90, clean 0).
  - Export: copy Markdown report, download CBOM JSON.
  - Headless test suite (`test/scan.test.js`): 13/13 cases reproduce the
    prototype scores exactly through auto-detection.
  - Honest-scope copy and pre-event disclosure in UI footer and README.
  - Deployed to Vercel (public link, no password wall).
- **Dec 12, 2026 (day 1, later)** — Added the Merry Shipmas event user
  counter (`u.js`) so real outside users are counted for scoring. The scan
  itself remains 100% client-side; the counter is not part of the offline
  tests.
- **Dec 12, 2026 (day 1, evening)** — Share-ready upgrade: Open Graph /
  Twitter card meta with a 1200×630 preview image (Node wallet 95 sample),
  favicon, "Share my score" buttons (X / LinkedIn / copy link) on the
  results card, and a GitHub-issues feedback link so testers can report
  missed dependencies — the feedback loop for the 2/2/1 requirement.

- **Dec 12, 2026 (day 1, night — Day 2 upgrade prepared, pending deploy
  approval)** — Coverage stress test found modern stacks and lockfiles
  scoring a false 0. Knowledge base 63 → 88 (wagmi, paseto, age, authlib,
  asyncssh, solders, go-libp2p, secp256k1/solana-sdk crates, lcobucci/jwt,
  NBitcoin, and more, all added in-window) and lockfile support:
  package-lock.json, yarn.lock, pnpm-lock.yaml, Cargo.lock, poetry.lock,
  Gemfile.lock, composer.lock, go.sum are normalized to manifest form
  before matching. A detected format with zero findings now falls through
  to other formats instead of reporting a false clean. Test suite
  13 → 27 cases; all original sample scores unchanged; clean lockfiles
  still score 0.

- **Dec 13, 2026 (day 2)** — Usability upgrade, recorded in Shipmas as v3:
  drag-and-drop / file picker for dependency files (read locally in the
  browser via FileReader, 5MB guard, auto-scan on load) so users no longer
  paste a huge lockfile by hand; honest-scope wording corrected for lockfiles
  (their transitive entries are scanned); footer disclosure updated to
  63 pre-event + 25 in-window = 88 dependencies. 27/27 tests pass, sample
  scores unchanged, deployed and verified live signed-out.
- **Dec 18, 2026 (day 6)** — Feedback-driven upgrade, recorded in Shipmas as v4:
  plain-language explanation of harvest-now-decrypt-later next to the exposure
  score, answering peer feedback that non-crypto users need to know why a
  finding is urgent. Scoring logic unchanged; 27/27 tests pass.
