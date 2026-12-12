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
