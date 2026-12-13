// PQC Ready Check — client-side scan engine.
// Ported in-window (Merry Shipmas, Dec 12-19 2026) from the pre-event
// starter-research prototype (knowledge base + scoring, v3, Dec 11 2026).
// Disclosure: the original 63-entry knowledge base and 30/15/5 scoring originated as
// pre-event starter research; this entered app, format auto-detection, UI
// and checklist generation were built during the event window.
// The scan runs entirely in the browser: pasted text never leaves the device.
(function (global) {
  "use strict";

  var KB = [
 {
  "dependency": "jsonwebtoken",
  "formats": [
   "npm"
  ],
  "patterns": [
   "\"jsonwebtoken\"\\s*:"
  ],
  "algorithms": [
   "RSA",
   "ECDSA",
   "HMAC-SHA256"
  ],
  "quantum_risk": "high",
  "migration": "ML-DSA (FIPS 204) for signatures; keep HMAC-SHA256 symmetric",
  "note": "JWT alg depends on key type; RS256/ES256 are Shor-vulnerable"
 },
 {
  "dependency": "jose",
  "formats": [
   "npm"
  ],
  "patterns": [
   "\"jose\"\\s*:"
  ],
  "algorithms": [
   "RSA",
   "ECDSA",
   "ECDH",
   "AES-GCM"
  ],
  "quantum_risk": "high",
  "migration": "ML-KEM (FIPS 203) key establishment + ML-DSA signatures",
  "note": "JWE/JWS with RSA/ECDH key management is quantum-exposed"
 },
 {
  "dependency": "node-forge",
  "formats": [
   "npm"
  ],
  "patterns": [
   "\"node-forge\"\\s*:"
  ],
  "algorithms": [
   "RSA",
   "AES",
   "SHA-1",
   "MD5"
  ],
  "quantum_risk": "high",
  "migration": "Replace RSA key transport with ML-KEM; drop SHA-1/MD5",
  "note": "Legacy defaults; check PKCS#1 v1.5 usage"
 },
 {
  "dependency": "ethers",
  "formats": [
   "npm"
  ],
  "patterns": [
   "\"ethers\"\\s*:"
  ],
  "algorithms": [
   "secp256k1 ECDSA",
   "Keccak-256"
  ],
  "quantum_risk": "high",
  "migration": "No standardized PQC replacement on Ethereum yet; plan crypto-agility",
  "note": "ECDSA signatures are Shor-vulnerable; addresses are hash-protected until key revealed"
 },
 {
  "dependency": "viem",
  "formats": [
   "npm"
  ],
  "patterns": [
   "\"viem\"\\s*:"
  ],
  "algorithms": [
   "secp256k1 ECDSA",
   "Keccak-256"
  ],
  "quantum_risk": "high",
  "migration": "No standardized PQC replacement on Ethereum yet; plan crypto-agility",
  "note": "Same secp256k1 exposure as ethers"
 },
 {
  "dependency": "@solana/web3.js",
  "formats": [
   "npm"
  ],
  "patterns": [
   "\"@solana/web3\\.js\"\\s*:"
  ],
  "algorithms": [
   "Ed25519",
   "SHA-256"
  ],
  "quantum_risk": "high",
  "migration": "Monitor Solana post-quantum proposals; plan key-rotation agility",
  "note": "Ed25519 account keys are Shor-vulnerable once the public key is on-chain"
 },
 {
  "dependency": "bitcoinjs-lib",
  "formats": [
   "npm"
  ],
  "patterns": [
   "\"bitcoinjs-lib\"\\s*:"
  ],
  "algorithms": [
   "secp256k1 ECDSA",
   "SHA-256",
   "RIPEMD-160"
  ],
  "quantum_risk": "high",
  "migration": "Monitor BIP post-quantum proposals; prefer hashed addresses",
  "note": "Exposed public keys are the quantum risk, not hashed addresses"
 },
 {
  "dependency": "libsodium-wrappers",
  "formats": [
   "npm"
  ],
  "patterns": [
   "\"libsodium-wrappers\"\\s*:"
  ],
  "algorithms": [
   "Ed25519",
   "X25519",
   "XSalsa20-Poly1305",
   "BLAKE2b"
  ],
  "quantum_risk": "high",
  "migration": "Hybrid X25519+ML-KEM for key exchange; ML-DSA for signatures",
  "note": "X25519/Ed25519 are Shor-vulnerable; symmetric parts remain sound"
 },
 {
  "dependency": "tweetnacl",
  "formats": [
   "npm"
  ],
  "patterns": [
   "\"tweetnacl\"\\s*:"
  ],
  "algorithms": [
   "Ed25519",
   "X25519",
   "XSalsa20-Poly1305"
  ],
  "quantum_risk": "high",
  "migration": "Hybrid X25519+ML-KEM; ML-DSA for signatures",
  "note": "NaCl box/sign are Shor-vulnerable at the public-key layer"
 },
 {
  "dependency": "@noble/curves",
  "formats": [
   "npm"
  ],
  "patterns": [
   "\"@noble/curves\"\\s*:"
  ],
  "algorithms": [
   "secp256k1",
   "Ed25519",
   "P-256 ECDSA/ECDH"
  ],
  "quantum_risk": "high",
  "migration": "ML-DSA / hybrid ML-KEM once protocol support lands; crypto-agility now",
  "note": "Curve choice is per-call; all listed curves are Shor-vulnerable"
 },
 {
  "dependency": "@noble/hashes",
  "formats": [
   "npm"
  ],
  "patterns": [
   "\"@noble/hashes\"\\s*:"
  ],
  "algorithms": [
   "SHA-256",
   "SHA-3",
   "BLAKE2/3"
  ],
  "quantum_risk": "low",
  "migration": "Keep; prefer 256-bit+ outputs",
  "note": "Hash-only library; Grover halves strength, no Shor exposure"
 },
 {
  "dependency": "crypto-js",
  "formats": [
   "npm"
  ],
  "patterns": [
   "\"crypto-js\"\\s*:"
  ],
  "algorithms": [
   "AES",
   "SHA-1",
   "MD5",
   "DES"
  ],
  "quantum_risk": "medium",
  "migration": "Move to WebCrypto / noble; drop MD5/SHA-1/DES",
  "note": "Unmaintained; classical weaknesses matter more than quantum here"
 },
 {
  "dependency": "bcrypt",
  "formats": [
   "npm",
   "pip"
  ],
  "patterns": [
   "\"bcrypt\"\\s*:",
   "^bcrypt\\b"
  ],
  "algorithms": [
   "Blowfish-based hashing"
  ],
  "quantum_risk": "low",
  "migration": "Argon2id for new password hashing",
  "note": "Not a quantum issue; modernize for classical security"
 },
 {
  "dependency": "cryptography",
  "formats": [
   "pip"
  ],
  "patterns": [
   "^cryptography\\b",
   "\"cryptography\"\\s*[=<>~]"
  ],
  "algorithms": [
   "RSA",
   "ECDSA",
   "Ed25519",
   "X25519",
   "AES-GCM",
   "ChaCha20-Poly1305"
  ],
  "quantum_risk": "high",
  "migration": "ML-KEM/ML-DSA via newer providers; hybrid TLS",
  "note": "Risk depends on which primitives the app actually calls"
 },
 {
  "dependency": "pycryptodome",
  "formats": [
   "pip"
  ],
  "patterns": [
   "^pycryptodome\\b"
  ],
  "algorithms": [
   "RSA",
   "ECC",
   "AES",
   "SHA-1"
  ],
  "quantum_risk": "high",
  "migration": "ML-KEM/ML-DSA; drop SHA-1",
  "note": "Check RSA key generation and OAEP vs PKCS#1 v1.5"
 },
 {
  "dependency": "paramiko",
  "formats": [
   "pip"
  ],
  "patterns": [
   "^paramiko\\b"
  ],
  "algorithms": [
   "RSA",
   "ECDSA",
   "Ed25519",
   "DH"
  ],
  "quantum_risk": "high",
  "migration": "Hybrid sntrup761x25519 / ML-KEM SSH key exchange",
  "note": "SSH host keys and key exchange are quantum-exposed"
 },
 {
  "dependency": "pyjwt",
  "formats": [
   "pip"
  ],
  "patterns": [
   "^pyjwt\\b"
  ],
  "algorithms": [
   "RSA",
   "ECDSA",
   "HMAC"
  ],
  "quantum_risk": "high",
  "migration": "ML-DSA for asymmetric JWT signing",
  "note": "Same alg caveat as jsonwebtoken"
 },
 {
  "dependency": "pynacl",
  "formats": [
   "pip"
  ],
  "patterns": [
   "^pynacl\\b"
  ],
  "algorithms": [
   "Ed25519",
   "X25519",
   "XSalsa20-Poly1305"
  ],
  "quantum_risk": "high",
  "migration": "Hybrid X25519+ML-KEM; ML-DSA for signatures",
  "note": "libsodium bindings; public-key layer is Shor-vulnerable"
 },
 {
  "dependency": "ecdsa",
  "formats": [
   "pip"
  ],
  "patterns": [
   "^ecdsa\\b"
  ],
  "algorithms": [
   "ECDSA (secp256k1, NIST curves)"
  ],
  "quantum_risk": "high",
  "migration": "ML-DSA (FIPS 204)",
  "note": "Pure-Python ECDSA; also slow and side-channel-prone classically"
 },
 {
  "dependency": "coincurve",
  "formats": [
   "pip"
  ],
  "patterns": [
   "^coincurve\\b"
  ],
  "algorithms": [
   "secp256k1 ECDSA"
  ],
  "quantum_risk": "high",
  "migration": "Crypto-agility; no standardized PQC replacement in Bitcoin/Ethereum yet",
  "note": "secp256k1 keys are Shor-vulnerable once exposed"
 },
 {
  "dependency": "hashlib",
  "formats": [
   "pip",
   "code"
  ],
  "patterns": [
   "\\bhashlib\\b"
  ],
  "algorithms": [
   "SHA-256",
   "SHA-1",
   "MD5"
  ],
  "quantum_risk": "medium",
  "migration": "SHA-256/384 or SHA3; remove MD5/SHA-1",
  "note": "MD5/SHA-1 already classically broken; SHA-256 itself is quantum-sound"
 },
 {
  "dependency": "golang.org/x/crypto",
  "formats": [
   "go"
  ],
  "patterns": [
   "golang\\.org/x/crypto\\b"
  ],
  "algorithms": [
   "Ed25519",
   "X25519 (curve25519)",
   "ChaCha20-Poly1305",
   "bcrypt"
  ],
  "quantum_risk": "high",
  "migration": "Hybrid X25519MLKEM768 for TLS; ML-DSA for signatures",
  "note": "x/crypto public-key packages are Shor-vulnerable; symmetric parts sound"
 },
 {
  "dependency": "crypto/tls",
  "formats": [
   "go"
  ],
  "patterns": [
   "\"crypto/tls\""
  ],
  "algorithms": [
   "ECDH",
   "RSA",
   "ECDSA",
   "AES-GCM",
   "ChaCha20"
  ],
  "quantum_risk": "high",
  "migration": "TLS 1.3 hybrid X25519MLKEM768",
  "note": "Go 1.24+ supports ML-KEM hybrid key exchange"
 },
 {
  "dependency": "crypto/rsa",
  "formats": [
   "go"
  ],
  "patterns": [
   "\"crypto/rsa\""
  ],
  "algorithms": [
   "RSA"
  ],
  "quantum_risk": "high",
  "migration": "ML-KEM (encryption) / ML-DSA (signatures)",
  "note": "Fully Shor-vulnerable"
 },
 {
  "dependency": "crypto/ecdsa",
  "formats": [
   "go"
  ],
  "patterns": [
   "\"crypto/ecdsa\""
  ],
  "algorithms": [
   "ECDSA"
  ],
  "quantum_risk": "high",
  "migration": "ML-DSA (FIPS 204)",
  "note": "Fully Shor-vulnerable"
 },
 {
  "dependency": "crypto/ed25519",
  "formats": [
   "go"
  ],
  "patterns": [
   "\"crypto/ed25519\""
  ],
  "algorithms": [
   "Ed25519"
  ],
  "quantum_risk": "high",
  "migration": "ML-DSA (FIPS 204)",
  "note": "Fully Shor-vulnerable"
 },
 {
  "dependency": "github.com/golang-jwt/jwt",
  "formats": [
   "go"
  ],
  "patterns": [
   "github\\.com/golang-jwt/jwt"
  ],
  "algorithms": [
   "RSA",
   "ECDSA",
   "HMAC"
  ],
  "quantum_risk": "high",
  "migration": "ML-DSA for asymmetric JWT signing",
  "note": "RS256/ES256 tokens are Shor-vulnerable"
 },
 {
  "dependency": "ring",
  "formats": [
   "cargo"
  ],
  "patterns": [
   "^ring\\s*="
  ],
  "algorithms": [
   "ECDSA",
   "Ed25519",
   "X25519",
   "AES-GCM",
   "ChaCha20-Poly1305"
  ],
  "quantum_risk": "high",
  "migration": "Hybrid X25519+ML-KEM; ML-DSA signatures",
  "note": "ring has no PQC; public-key layer is Shor-vulnerable"
 },
 {
  "dependency": "rustls",
  "formats": [
   "cargo"
  ],
  "patterns": [
   "^rustls\\s*="
  ],
  "algorithms": [
   "X25519",
   "P-256 ECDHE",
   "RSA/ECDSA certs"
  ],
  "quantum_risk": "high",
  "migration": "Enable hybrid X25519MLKEM768 key exchange",
  "note": "rustls supports ML-KEM hybrid groups in recent versions"
 },
 {
  "dependency": "ed25519-dalek",
  "formats": [
   "cargo"
  ],
  "patterns": [
   "^ed25519-dalek\\s*="
  ],
  "algorithms": [
   "Ed25519"
  ],
  "quantum_risk": "high",
  "migration": "ML-DSA (FIPS 204)",
  "note": "Fully Shor-vulnerable"
 },
 {
  "dependency": "k256",
  "formats": [
   "cargo"
  ],
  "patterns": [
   "^k256\\s*="
  ],
  "algorithms": [
   "secp256k1 ECDSA/ECDH"
  ],
  "quantum_risk": "high",
  "migration": "Crypto-agility; no standardized PQC replacement in Bitcoin/Ethereum yet",
  "note": "secp256k1 keys are Shor-vulnerable once exposed"
 },
 {
  "dependency": "p256",
  "formats": [
   "cargo"
  ],
  "patterns": [
   "^p256\\s*="
  ],
  "algorithms": [
   "P-256 ECDSA/ECDH"
  ],
  "quantum_risk": "high",
  "migration": "ML-DSA / hybrid ML-KEM",
  "note": "NIST P-256 is Shor-vulnerable"
 },
 {
  "dependency": "rsa",
  "formats": [
   "cargo"
  ],
  "patterns": [
   "^rsa\\s*="
  ],
  "algorithms": [
   "RSA"
  ],
  "quantum_risk": "high",
  "migration": "ML-KEM (encryption) / ML-DSA (signatures)",
  "note": "Fully Shor-vulnerable"
 },
 {
  "dependency": "x25519-dalek",
  "formats": [
   "cargo"
  ],
  "patterns": [
   "^x25519-dalek\\s*="
  ],
  "algorithms": [
   "X25519"
  ],
  "quantum_risk": "high",
  "migration": "Hybrid X25519+ML-KEM",
  "note": "Key exchange is Shor-vulnerable; recorded sessions are harvest-now relevant"
 },
 {
  "dependency": "sha2",
  "formats": [
   "cargo"
  ],
  "patterns": [
   "^sha2\\s*="
  ],
  "algorithms": [
   "SHA-256",
   "SHA-512"
  ],
  "quantum_risk": "low",
  "migration": "Keep",
  "note": "Hash-only; Grover halves strength, no Shor exposure"
 },
 {
  "dependency": "bouncycastle",
  "formats": [
   "java"
  ],
  "patterns": [
   "bcprov|bouncycastle|org\\.bouncycastle"
  ],
  "algorithms": [
   "RSA",
   "ECDSA",
   "ML-KEM",
   "ML-DSA",
   "SLH-DSA"
  ],
  "quantum_risk": "medium",
  "migration": "Already ships PQC; enable ML-KEM/ML-DSA providers",
  "note": "One of the few libraries with production PQC today"
 },
 {
  "dependency": "jjwt",
  "formats": [
   "java"
  ],
  "patterns": [
   "jjwt|io\\.jsonwebtoken"
  ],
  "algorithms": [
   "RSA",
   "ECDSA",
   "HMAC"
  ],
  "quantum_risk": "high",
  "migration": "ML-DSA for asymmetric JWT signing",
  "note": "RS256/ES256 tokens are Shor-vulnerable"
 },
 {
  "dependency": "nimbus-jose-jwt",
  "formats": [
   "java"
  ],
  "patterns": [
   "nimbus-jose-jwt|com\\.nimbusds"
  ],
  "algorithms": [
   "RSA",
   "ECDSA",
   "ECDH"
  ],
  "quantum_risk": "high",
  "migration": "ML-KEM key establishment + ML-DSA signatures",
  "note": "JWE/JWS RSA/ECDH key management is quantum-exposed"
 },
 {
  "dependency": "elliptic",
  "formats": [
   "npm"
  ],
  "patterns": [
   "\"elliptic\"\\s*:"
  ],
  "algorithms": [
   "secp256k1",
   "P-256 ECDSA/ECDH"
  ],
  "quantum_risk": "high",
  "migration": "ML-DSA / hybrid ML-KEM; crypto-agility for chain keys",
  "note": "Widely used EC library; all curves Shor-vulnerable"
 },
 {
  "dependency": "@noble/secp256k1",
  "formats": [
   "npm"
  ],
  "patterns": [
   "\"@noble/secp256k1\"\\s*:"
  ],
  "algorithms": [
   "secp256k1 ECDSA/Schnorr"
  ],
  "quantum_risk": "high",
  "migration": "Crypto-agility; no standardized PQC replacement in Bitcoin/Ethereum yet",
  "note": "secp256k1 keys are Shor-vulnerable once exposed"
 },
 {
  "dependency": "openpgp",
  "formats": [
   "npm"
  ],
  "patterns": [
   "\"openpgp\"\\s*:"
  ],
  "algorithms": [
   "RSA",
   "ECDH",
   "Ed25519",
   "AES"
  ],
  "quantum_risk": "high",
  "migration": "Hybrid ML-KEM key packets + ML-DSA signatures as OpenPGP PQC matures",
  "note": "Key packets are harvest-now relevant: recorded messages decrypt later"
 },
 {
  "dependency": "bcryptjs",
  "formats": [
   "npm"
  ],
  "patterns": [
   "\"bcryptjs\"\\s*:"
  ],
  "algorithms": [
   "Blowfish-based hashing"
  ],
  "quantum_risk": "low",
  "migration": "Argon2id for new password hashing",
  "note": "Pure-JS bcrypt; not a quantum issue"
 },
 {
  "dependency": "ssh2",
  "formats": [
   "npm"
  ],
  "patterns": [
   "\"ssh2\"\\s*:"
  ],
  "algorithms": [
   "RSA",
   "Ed25519",
   "ECDH"
  ],
  "quantum_risk": "high",
  "migration": "Hybrid ML-KEM SSH key exchange",
  "note": "SSH host keys and key exchange are quantum-exposed"
 },
 {
  "dependency": "web3/eth-account",
  "formats": [
   "pip"
  ],
  "patterns": [
   "^web3\\b",
   "^eth-account\\b",
   "^eth_account\\b"
  ],
  "algorithms": [
   "secp256k1 ECDSA"
  ],
  "quantum_risk": "high",
  "migration": "Crypto-agility; no standardized PQC replacement on Ethereum yet",
  "note": "Account keys are Shor-vulnerable once the public key is revealed"
 },
 {
  "dependency": "python-jose",
  "formats": [
   "pip"
  ],
  "patterns": [
   "^python-jose\\b"
  ],
  "algorithms": [
   "RSA",
   "ECDSA",
   "HMAC"
  ],
  "quantum_risk": "high",
  "migration": "ML-DSA for asymmetric JWT signing",
  "note": "Same alg caveat as PyJWT"
 },
 {
  "dependency": "bitcoinlib",
  "formats": [
   "pip"
  ],
  "patterns": [
   "^bitcoinlib\\b",
   "^pycoin\\b"
  ],
  "algorithms": [
   "secp256k1 ECDSA"
  ],
  "quantum_risk": "high",
  "migration": "Prefer hashed addresses; monitor BIP post-quantum proposals",
  "note": "Exposed public keys are the quantum risk"
 },
 {
  "dependency": "argon2-cffi",
  "formats": [
   "pip"
  ],
  "patterns": [
   "^argon2-cffi\\b"
  ],
  "algorithms": [
   "Argon2id hashing"
  ],
  "quantum_risk": "low",
  "migration": "Keep",
  "note": "Modern password hashing; not a quantum issue"
 },
 {
  "dependency": "go-ethereum",
  "formats": [
   "go"
  ],
  "patterns": [
   "github\\.com/ethereum/go-ethereum"
  ],
  "algorithms": [
   "secp256k1 ECDSA",
   "Keccak-256"
  ],
  "quantum_risk": "high",
  "migration": "Crypto-agility; no standardized PQC replacement on Ethereum yet",
  "note": "Node/account keys are Shor-vulnerable once exposed"
 },
 {
  "dependency": "btcd",
  "formats": [
   "go"
  ],
  "patterns": [
   "github\\.com/btcsuite/btcd"
  ],
  "algorithms": [
   "secp256k1 ECDSA/Schnorr"
  ],
  "quantum_risk": "high",
  "migration": "Prefer hashed addresses; monitor BIP post-quantum proposals",
  "note": "Exposed public keys are the quantum risk"
 },
 {
  "dependency": "cloudflare/circl",
  "formats": [
   "go"
  ],
  "patterns": [
   "github\\.com/cloudflare/circl"
  ],
  "algorithms": [
   "ML-KEM",
   "X25519",
   "Ed25519",
   "P-256"
  ],
  "quantum_risk": "medium",
  "migration": "Already ships ML-KEM; prefer hybrid groups",
  "note": "One of the few libraries with production PQC today; classical groups remain Shor-vulnerable"
 },
 {
  "dependency": "auth0/java-jwt",
  "formats": [
   "java"
  ],
  "patterns": [
   "com\\.auth0|java-jwt"
  ],
  "algorithms": [
   "RSA",
   "ECDSA",
   "HMAC"
  ],
  "quantum_risk": "high",
  "migration": "ML-DSA for asymmetric JWT signing",
  "note": "RS256/ES256 tokens are Shor-vulnerable"
 },
 {
  "dependency": "spring-security",
  "formats": [
   "java"
  ],
  "patterns": [
   "spring-boot-starter-security|spring-security"
  ],
  "algorithms": [
   "BCrypt",
   "RSA/ECDSA (JWT resource server)"
  ],
  "quantum_risk": "medium",
  "migration": "ML-DSA for JWT validation keys; keep BCrypt/Argon2 for passwords",
  "note": "Risk depends on whether the app validates asymmetric JWTs or only hashes passwords"
 },
 {
  "dependency": "google/tink",
  "formats": [
   "java",
   "pip"
  ],
  "patterns": [
   "com\\.google\\.crypto\\.tink",
   "^tink\\b"
  ],
  "algorithms": [
   "ECDSA",
   "Ed25519",
   "RSA",
   "AES-GCM"
  ],
  "quantum_risk": "medium",
  "migration": "Check key templates; migrate signing templates to ML-DSA where supported",
  "note": "Risk is per key template, not per library"
 },
 {
  "dependency": "phpseclib",
  "formats": [
   "php"
  ],
  "patterns": [
   "phpseclib/phpseclib"
  ],
  "algorithms": [
   "RSA",
   "ECDSA",
   "Ed25519",
   "X25519"
  ],
  "quantum_risk": "high",
  "migration": "ML-KEM (encryption) / ML-DSA (signatures)",
  "note": "Fully Shor-vulnerable at the public-key layer"
 },
 {
  "dependency": "firebase/php-jwt",
  "formats": [
   "php"
  ],
  "patterns": [
   "firebase/php-jwt"
  ],
  "algorithms": [
   "RSA",
   "ECDSA",
   "HMAC"
  ],
  "quantum_risk": "high",
  "migration": "ML-DSA for asymmetric JWT signing",
  "note": "RS256/ES256 tokens are Shor-vulnerable"
 },
 {
  "dependency": "defuse/php-encryption",
  "formats": [
   "php"
  ],
  "patterns": [
   "defuse/php-encryption"
  ],
  "algorithms": [
   "AES-256-CTR + HMAC-SHA256"
  ],
  "quantum_risk": "low",
  "migration": "Keep; symmetric only",
  "note": "No public-key exposure; key storage is the real risk"
 },
 {
  "dependency": "bouncycastle.net",
  "formats": [
   "dotnet"
  ],
  "patterns": [
   "BouncyCastle\\.Cryptography"
  ],
  "algorithms": [
   "RSA",
   "ECDSA",
   "ML-KEM",
   "ML-DSA",
   "SLH-DSA"
  ],
  "quantum_risk": "medium",
  "migration": "Already ships PQC; enable ML-KEM/ML-DSA providers",
  "note": "One of the few libraries with production PQC today"
 },
 {
  "dependency": "identitymodel-jwt",
  "formats": [
   "dotnet"
  ],
  "patterns": [
   "System\\.IdentityModel\\.Tokens\\.Jwt|Microsoft\\.IdentityModel\\.Tokens"
  ],
  "algorithms": [
   "RSA",
   "ECDSA",
   "HMAC"
  ],
  "quantum_risk": "high",
  "migration": "ML-DSA for asymmetric JWT signing",
  "note": "RS256/ES256 tokens are Shor-vulnerable"
 },
 {
  "dependency": "nsec",
  "formats": [
   "dotnet"
  ],
  "patterns": [
   "NSec\\.Cryptography"
  ],
  "algorithms": [
   "Ed25519",
   "X25519",
   "ChaCha20-Poly1305"
  ],
  "quantum_risk": "high",
  "migration": "Hybrid X25519+ML-KEM; ML-DSA for signatures",
  "note": "libsodium-style API; public-key layer is Shor-vulnerable"
 },
 {
  "dependency": "ruby-jwt",
  "formats": [
   "ruby"
  ],
  "patterns": [
   "gem\\s+['\\\"]jwt['\\\"]"
  ],
  "algorithms": [
   "RSA",
   "ECDSA",
   "HMAC"
  ],
  "quantum_risk": "high",
  "migration": "ML-DSA for asymmetric JWT signing",
  "note": "RS256/ES256 tokens are Shor-vulnerable"
 },
 {
  "dependency": "ruby-ecdsa",
  "formats": [
   "ruby"
  ],
  "patterns": [
   "gem\\s+['\\\"]ecdsa['\\\"]"
  ],
  "algorithms": [
   "ECDSA (secp256k1, NIST curves)"
  ],
  "quantum_risk": "high",
  "migration": "ML-DSA (FIPS 204)",
  "note": "Fully Shor-vulnerable"
 },
 {
  "dependency": "ruby-eth",
  "formats": [
   "ruby"
  ],
  "patterns": [
   "gem\\s+['\\\"]eth['\\\"]"
  ],
  "algorithms": [
   "secp256k1 ECDSA"
  ],
  "quantum_risk": "high",
  "migration": "Crypto-agility; no standardized PQC replacement on Ethereum yet",
  "note": "Account keys are Shor-vulnerable once exposed"
 },
 {
  "dependency": "rbnacl",
  "formats": [
   "ruby"
  ],
  "patterns": [
   "gem\\s+['\\\"]rbnacl['\\\"]"
  ],
  "algorithms": [
   "Ed25519",
   "X25519",
   "XSalsa20-Poly1305"
  ],
  "quantum_risk": "high",
  "migration": "Hybrid X25519+ML-KEM; ML-DSA for signatures",
  "note": "libsodium bindings; public-key layer is Shor-vulnerable"
 }
,
 // Day 2 coverage expansion (built in-window, Dec 12-13 2026): modern
 // wallet/auth stacks that stress-testing showed scoring a false 0.
 {dependency:"wagmi / @wagmi/core",formats:["npm"],patterns:["\"(@wagmi/core|wagmi)\"\\s*:"],algorithms:["secp256k1 ECDSA","Keccak-256"],quantum_risk:"high",migration:"No standardized PQC replacement on Ethereum yet; plan crypto-agility",note:"Wallet connector stack; account keys are secp256k1"},
 {dependency:"secp256k1 (npm)",formats:["npm"],patterns:["\"secp256k1\"\\s*:"],algorithms:["secp256k1 ECDSA/ECDH"],quantum_risk:"high",migration:"ML-DSA / hybrid ML-KEM once protocol support lands; crypto-agility now",note:"Direct curve bindings; Shor-vulnerable"},
 {dependency:"paseto",formats:["npm"],patterns:["\"paseto\"\\s*:"],algorithms:["Ed25519","X25519","XChaCha20-Poly1305"],quantum_risk:"high",migration:"ML-DSA for public tokens; hybrid ML-KEM for key wrapping",note:"PASETO public/local modes rest on Ed25519/X25519"},
 {dependency:"age-encryption",formats:["npm"],patterns:["\"age-encryption\"\\s*:"],algorithms:["X25519","ChaCha20-Poly1305"],quantum_risk:"high",migration:"Hybrid X25519+ML-KEM recipients (age PQ plugin direction)",note:"X25519 recipient stanza is harvest-now-decrypt-later exposed"},
 {dependency:"@scure/bip39",formats:["npm"],patterns:["\"@scure/bip39\"\\s*:"],algorithms:["PBKDF2-HMAC-SHA512","SHA-256"],quantum_risk:"low",migration:"Keep; protect the mnemonic itself — it derives every key",note:"Seed-phrase layer is symmetric; the derived curve keys are the exposure"},
 {dependency:"argon2 (npm)",formats:["npm"],patterns:["\"argon2\"\\s*:"],algorithms:["Argon2id"],quantum_risk:"low",migration:"Keep; memory-hard hashing resists Grover well",note:"Password hashing only; no public-key exposure"},
 {dependency:"authlib",formats:["pip"],patterns:["^authlib\\b"],algorithms:["RSA","ECDSA","ECDH","AES-GCM"],quantum_risk:"high",migration:"ML-KEM key establishment + ML-DSA signatures for JOSE",note:"OAuth/JOSE stack; JWE/JWS key management is quantum-exposed"},
 {dependency:"jwcrypto",formats:["pip"],patterns:["^jwcrypto\\b"],algorithms:["RSA","ECDSA","ECDH"],quantum_risk:"high",migration:"ML-KEM + ML-DSA once JOSE PQC profiles land",note:"JWK/JWE/JWS implementation on RSA/EC keys"},
 {dependency:"asyncssh",formats:["pip"],patterns:["^asyncssh\\b"],algorithms:["RSA","ECDSA","Ed25519","X25519"],quantum_risk:"high",migration:"Hybrid PQ key exchange (ML-KEM) for SSH transport",note:"SSH host/user keys and key exchange are Shor-vulnerable"},
 {dependency:"solders",formats:["pip"],patterns:["^solders\\b"],algorithms:["Ed25519","SHA-256"],quantum_risk:"high",migration:"Monitor Solana post-quantum proposals; plan key-rotation agility",note:"Solana keypairs are Ed25519, public keys on-chain"},
 {dependency:"solana (py)",formats:["pip"],patterns:["^solana\\b"],algorithms:["Ed25519","SHA-256"],quantum_risk:"high",migration:"Monitor Solana post-quantum proposals; plan key-rotation agility",note:"Solana client; account keys are Ed25519"},
 {dependency:"go-libp2p",formats:["go"],patterns:["github\\.com/libp2p/go-libp2p"],algorithms:["Ed25519","ECDSA","RSA","Noise X25519"],quantum_risk:"high",migration:"Hybrid ML-KEM in Noise handshake; ML-DSA peer identities",note:"Peer identity keys and Noise transport are Shor-vulnerable"},
 {dependency:"filippo.io/age",formats:["go"],patterns:["filippo\\.io/age\\b"],algorithms:["X25519","ChaCha20-Poly1305"],quantum_risk:"high",migration:"Hybrid X25519+ML-KEM recipients",note:"age X25519 recipients are harvest-now-decrypt-later exposed"},
 {dependency:"secp256k1 (crate)",formats:["cargo"],patterns:["^secp256k1\\s*="],algorithms:["secp256k1 ECDSA/Schnorr"],quantum_risk:"high",migration:"ML-DSA / hybrid ML-KEM once protocol support lands; crypto-agility now",note:"Bitcoin/Ethereum curve bindings; Shor-vulnerable"},
 {dependency:"bitcoin (crate)",formats:["cargo"],patterns:["^bitcoin\\s*="],algorithms:["secp256k1 ECDSA/Schnorr","SHA-256"],quantum_risk:"high",migration:"Monitor BIP post-quantum proposals; prefer hashed addresses",note:"Exposed public keys are the quantum risk, not hashed addresses"},
 {dependency:"solana-sdk",formats:["cargo"],patterns:["^solana-sdk\\s*="],algorithms:["Ed25519","SHA-256"],quantum_risk:"high",migration:"Monitor Solana post-quantum proposals; plan key-rotation agility",note:"Account keys are Ed25519 with public keys on-chain"},
 {dependency:"aes-gcm (crate)",formats:["cargo"],patterns:["^aes-gcm\\s*="],algorithms:["AES-GCM"],quantum_risk:"low",migration:"Keep AES-256; Grover only halves strength",note:"Symmetric only; key establishment is the exposure to check"},
 {dependency:"chacha20poly1305 (crate)",formats:["cargo"],patterns:["^chacha20poly1305\\s*="],algorithms:["ChaCha20-Poly1305"],quantum_risk:"low",migration:"Keep; 256-bit symmetric keys resist Grover",note:"Symmetric only; key establishment is the exposure to check"},
 {dependency:"lcobucci/jwt",formats:["php"],patterns:["lcobucci/jwt"],algorithms:["RSA","ECDSA","EdDSA","HMAC-SHA256"],quantum_risk:"high",migration:"ML-DSA for asymmetric signing; keep HMAC symmetric",note:"JWT signer choice decides exposure; RSA/ECDSA/EdDSA are Shor-vulnerable"},
 {dependency:"paragonie/sodium_compat",formats:["php"],patterns:["paragonie/sodium_compat"],algorithms:["Ed25519","X25519","XSalsa20-Poly1305"],quantum_risk:"high",migration:"Hybrid X25519+ML-KEM; ML-DSA for signatures",note:"libsodium polyfill; public-key layer is Shor-vulnerable"},
 {dependency:"web3p/web3.php",formats:["php"],patterns:["web3p/web3\\.php"],algorithms:["secp256k1 ECDSA","Keccak-256"],quantum_risk:"high",migration:"No standardized PQC replacement on Ethereum yet; plan crypto-agility",note:"Ethereum account keys are secp256k1"},
 {dependency:"microsoft.identitymodel.jsonwebtokens",formats:["dotnet"],patterns:["Microsoft\\.IdentityModel\\.JsonWebTokens"],algorithms:["RSA","ECDSA","HMAC-SHA256"],quantum_risk:"medium",migration:"ML-DSA for asymmetric JWT signing/validation",note:"Exposure depends on configured signing keys; HMAC use is symmetric"},
 {dependency:"nbitcoin",formats:["dotnet"],patterns:["\\bNBitcoin\\b"],algorithms:["secp256k1 ECDSA/Schnorr","SHA-256"],quantum_risk:"high",migration:"Monitor BIP post-quantum proposals; prefer hashed addresses",note:"Exposed public keys are the quantum risk, not hashed addresses"},
 {dependency:"bitcoin-ruby",formats:["ruby"],patterns:["gem\\s+['\"]bitcoin(-ruby)?['\"]"],algorithms:["secp256k1 ECDSA","SHA-256"],quantum_risk:"high",migration:"Monitor BIP post-quantum proposals; prefer hashed addresses",note:"Exposed public keys are the quantum risk, not hashed addresses"},
 {dependency:"devise",formats:["ruby"],patterns:["gem\\s+['\"]devise['\"]"],algorithms:["bcrypt"],quantum_risk:"low",migration:"Keep; password hashing is symmetric-side",note:"Auth framework; check its token-signing configuration separately"}

];

  var RISK_SCORE = { high: 30, medium: 15, low: 5 };

  var FORMAT_LABELS = {
    npm: "package.json / lockfile (npm)",
    pip: "requirements.txt / pyproject / poetry.lock (Python)",
    go: "go.mod / go.sum / Go imports",
    cargo: "Cargo.toml / Cargo.lock (Rust)",
    java: "pom.xml / Gradle (Java)",
    php: "composer.json / composer.lock (PHP)",
    dotnet: ".csproj / packages.lock.json (.NET)",
    ruby: "Gemfile / Gemfile.lock (Ruby)"
  };

  // Heuristic format detection from pasted content. Order matters:
  // specific markers first, generic JSON / line lists last.
  function detectFormat(text) {
    var t = text || "";
    if (/PackageReference\s+Include=|<Project\s+Sdk=/i.test(t)) return "dotnet";
    if (/^\s*gem\s+['"]/m.test(t)) return "ruby";
    if (/<dependency>|<groupId>|<artifactId>|implementation\s+['"]|api\s+['"][a-z0-9_.-]+:[a-z0-9_.-]+:/i.test(t)) return "java";
    if (/"require(-dev)?"\s*:/.test(t) && /"[a-z0-9_.-]+\/[a-z0-9_.-]+"\s*:/i.test(t)) return "php";
    if (/^\s*module\s+\S+/m.test(t) || /^\s*require\s+[\w./-]+\s+v\d/m.test(t) ||
        /"(crypto\/(tls|rsa|ecdsa|ed25519)|golang\.org\/x\/crypto)"/.test(t) ||
        /github\.com\/(ethereum\/go-ethereum|btcsuite\/btcd|golang-jwt\/jwt|cloudflare\/circl)/.test(t)) return "go";
    if (/\[project\]|\[tool\.poetry|dependencies\s*=\s*\[/.test(t)) return "pip";
    if (/\[dependencies\]|\[dev-dependencies\]/.test(t) ||
        /^\s*(ring|rustls|ed25519-dalek|k256|p256|x25519-dalek|sha2|tokio|serde)\s*=/m.test(t)) return "cargo";
    if (/"(dependencies|devDependencies|peerDependencies)"\s*:/.test(t)) return "npm";
    if (/^\s*[A-Za-z0-9_.-]+(\[[^\]]*\])?\s*(==|>=|<=|~=|!=|>|<)/m.test(t) ||
        /^\s*(cryptography|paramiko|pyjwt|pynacl|ecdsa|coincurve|web3|eth-account|python-jose|pycryptodome|bcrypt|requests|flask|django)\b/im.test(t)) return "pip";
    // Lockfiles: people paste these at least as often as manifests.
    if (/^GEM\s*$|^\s+specs:\s*$/m.test(t)) return "ruby";
    if (/\[\[package\]\]/.test(t) && /checksum\s*=\s*"sha256:/.test(t)) return "cargo";
    if (/\[\[package\]\]/.test(t) && /(python-versions|category\s*=|description\s*=)/.test(t)) return "pip";
    if (/"packages"\s*:\s*\[[\s\S]{0,400}?"name"\s*:\s*"[a-z0-9_.-]+\/[a-z0-9_.-]+"/.test(t)) return "php";
    if (/"lockfileVersion"\s*:/.test(t) && /"node_modules\//.test(t)) return "npm";
    if (/lockfileVersion\s*:/.test(t) && /(specifier:|resolution:)/.test(t)) return "npm";
    if (/^"?(@?[a-z0-9_.-]+(?:\/[a-z0-9_.-]+)?)@[^:\n]+"?:\s*$/m.test(t) && /^\s+version\s+"/m.test(t)) return "npm";
    if (/^[a-z0-9_.\/-]+\s+v\d+\.\d+\.\d+\S*\s+h1:/m.test(t)) return "go";
    if (/(BouncyCastle\.Cryptography|NSec\.Cryptography|Microsoft\.IdentityModel|NBitcoin)/.test(t)) return "dotnet";
    if (/^\s*\{/.test(t)) return "npm";
    return null;
  }


  // Lockfile syntax differs from manifests ("node_modules/ethers",
  // yarn/pnpm headers, [[package]] name = "...", Gemfile.lock specs).
  // Extract dependency names and append them in manifest form so the
  // same knowledge-base patterns match. Names only — no versions read.
  function normalizeLockfile(text, fmt) {
    var extra = [], m;
    if (fmt === "npm") {
      var re1 = /node_modules\/((?:@[a-z0-9_.-]+\/)?[a-z0-9_.-]+)/gi;
      while ((m = re1.exec(text))) extra.push('"' + m[1] + '": "lockfile"');
      var re2 = /^"?(@?[a-z0-9_.-]+(?:\/[a-z0-9_.-]+)?)@[^:\n]+"?:\s*$/gim;
      while ((m = re2.exec(text))) extra.push('"' + m[1] + '": "lockfile"');
      if (/lockfileVersion\s*:/.test(text) && /(specifier:|resolution:)/.test(text)) {
        var re3 = /^\s{2,}'?(@?[a-z0-9_.-]+(?:\/[a-z0-9_.-]+)?)'?\s*:\s*$/gim;
        while ((m = re3.exec(text))) extra.push('"' + m[1] + '": "lockfile"');
        var re4 = /^\s+\/(@?[a-z0-9_.-]+(?:\/[a-z0-9_.-]+)?)@/gim;
        while ((m = re4.exec(text))) extra.push('"' + m[1] + '": "lockfile"');
      }
    } else if (fmt === "cargo" && /\[\[package\]\]/.test(text)) {
      var re5 = /^name\s*=\s*"([a-z0-9_.-]+)"/gim;
      while ((m = re5.exec(text))) extra.push(m[1] + ' = "lockfile"');
    } else if (fmt === "pip" && /\[\[package\]\]/.test(text)) {
      var re6 = /^name\s*=\s*"([a-z0-9_.-]+)"/gim;
      while ((m = re6.exec(text))) extra.push(m[1] + "==0");
    } else if (fmt === "ruby") {
      var re7 = /^\s{4}([a-z0-9_.-]+)\s+\(\d/gim;
      while ((m = re7.exec(text))) extra.push("gem '" + m[1] + "'");
    } else if (fmt === "php") {
      var re8 = /"name"\s*:\s*"([a-z0-9_.-]+\/[a-z0-9_.-]+)"/gi;
      while ((m = re8.exec(text))) extra.push('"' + m[1] + '": "lockfile"');
    }
    return extra.length ? text + "\n" + extra.join("\n") : text;
  }

  function scanFormat(text, fmt) {
    text = normalizeLockfile(text, fmt);
    var found = [];
    for (var i = 0; i < KB.length; i++) {
      var e = KB[i];
      if (e.formats.indexOf(fmt) === -1) continue;
      var hit = false;
      for (var j = 0; j < e.patterns.length; j++) {
        if (new RegExp(e.patterns[j], "im").test(text)) { hit = true; break; }
      }
      if (hit) {
        found.push({
          dependency: e.dependency,
          algorithms: e.algorithms.slice(),
          quantum_risk: e.quantum_risk,
          migration: e.migration,
          note: e.note
        });
      }
    }
    var order = { high: 0, medium: 1, low: 2 };
    found.sort(function (a, b) { return order[a.quantum_risk] - order[b.quantum_risk]; });
    var score = Math.min(100, found.reduce(function (s, f) { return s + RISK_SCORE[f.quantum_risk]; }, 0));
    return { format: fmt, formatLabel: FORMAT_LABELS[fmt] || fmt, findings: found, score: score };
  }

  // Main entry: auto-detect; if detection fails, try every format and keep
  // the one with the most findings (never a false "clean" from a wrong guess).
  function scan(text) {
    var fmt = detectFormat(text);
    if (fmt) {
      var r = scanFormat(text, fmt);
      if (r.findings.length) { r.detected = true; return r; }
      var alt = null;
      Object.keys(FORMAT_LABELS).forEach(function (f) {
        if (f === fmt) return;
        var o = scanFormat(text, f);
        if (!alt || o.findings.length > alt.findings.length) alt = o;
      });
      if (alt && alt.findings.length) { alt.detected = false; return alt; }
      r.detected = true;
      return r;
    }
    var best = null;
    Object.keys(FORMAT_LABELS).forEach(function (f) {
      var r = scanFormat(text, f);
      if (!best || r.findings.length > best.findings.length) best = r;
    });
    best.detected = false;
    return best;
  }

  function band(score) {
    if (score === 0) return { label: "No quantum-vulnerable crypto found", tone: "clean" };
    if (score < 40) return { label: "Low exposure", tone: "low" };
    if (score < 70) return { label: "Moderate exposure — plan the migration", tone: "medium" };
    if (score < 90) return { label: "High exposure — start now", tone: "high" };
    return { label: "Critical exposure — inventory done, migration overdue", tone: "critical" };
  }

  // P0-P2 checklist derived from findings. Honest scope: the supplied
  // file only (lockfiles include transitive entries); no runtime audit.
  function checklist(result) {
    var high = result.findings.filter(function (f) { return f.quantum_risk === "high"; });
    var med = result.findings.filter(function (f) { return f.quantum_risk === "medium"; });
    var low = result.findings.filter(function (f) { return f.quantum_risk === "low"; });
    var p0 = [], p1 = [], p2 = [];
    if (high.length) {
      p0.push("Inventory every key and certificate behind: " + high.map(function (f) { return f.dependency; }).join(", ") + ". You cannot migrate what you cannot locate.");
      high.forEach(function (f) { p0.push(f.dependency + " → " + f.migration + "."); });
      p0.push("Treat recorded traffic and long-lived signatures as harvest-now-decrypt-later exposed: prioritise key exchange (hybrid X25519MLKEM768) and signing keys (ML-DSA, FIPS 204) first.");
    }
    if (med.length) {
      med.forEach(function (f) { p1.push(f.dependency + ": " + f.migration + " (" + f.note + ")"); });
      p1.push("Audit actual algorithm usage in code — medium ratings mean exposure depends on which primitives you call.");
    }
    if (low.length) {
      low.forEach(function (f) { p2.push(f.dependency + ": " + f.migration + "."); });
    }
    p2.push("Keep symmetric crypto (AES-256, ChaCha20-Poly1305, SHA-256+) — Grover only halves its strength; no Shor exposure.");
    p2.push("Re-run this scan on your lockfile (for transitive entries) and runtime config; this report covers the file you supplied.");
    if (!result.findings.length) {
      p0.push("No known crypto dependencies detected in the supplied file. Verify your lockfile and TLS/runtime configuration before concluding you are ready.");
    }
    return [
      { priority: "P0 — do first", items: p0 },
      { priority: "P1 — plan next", items: p1 },
      { priority: "P2 — keep / tidy", items: p2 }
    ].filter(function (g) { return g.items.length; });
  }

  var api = { KB: KB, RISK_SCORE: RISK_SCORE, FORMAT_LABELS: FORMAT_LABELS,
              detectFormat: detectFormat, scanFormat: scanFormat, scan: scan,
              band: band, checklist: checklist };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.PQCScan = api;
})(typeof window !== "undefined" ? window : globalThis);
