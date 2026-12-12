// Headless verification: JS port must reproduce the v3 prototype scores
// exactly, including format auto-detection (no format argument passed).
const assert = require("assert");
const { scan, KB } = require("../scan.js");

assert.strictEqual(KB.length, 88, "KB: 63 pre-event v3 entries + 25 Day 2 in-window additions");

const cases = [
  // [name, pasted text, expected format, expected score]
  ["Node wallet API",
   JSON.stringify({ dependencies: { ethers: "^6.13.0", jsonwebtoken: "^9.0.2", bcrypt: "^5.1.1", express: "^4.19.2", "libsodium-wrappers": "^0.7.13" } }),
   "npm", 95],
  ["Python custody service",
   "cryptography==43.0.0\nparamiko==3.5.0\npyjwt==2.9.0\nrequests==2.32.3\n",
   "pip", 90],
  ["Go payments service",
   'module payments\nrequire golang.org/x/crypto v0.27.0\nimport (\n "crypto/tls"\n "crypto/rsa"\n "crypto/ecdsa"\n)\n',
   "go", 100],
  ["Rust signing service",
   '[dependencies]\nring = "0.17"\ned25519-dalek = "2"\nk256 = "0.13"\nsha2 = "0.10"\ntokio = "1"\n',
   "cargo", 95],
  ["Solana dApp",
   JSON.stringify({ dependencies: { "@solana/web3.js": "^1.95.0", "@noble/hashes": "^1.4.0", react: "^18.3.1" } }),
   "npm", 35],
  ["Clean control",
   JSON.stringify({ dependencies: { express: "^4.19.2", react: "^18.3.1" } }),
   "npm", 0],
  // v3 stress cases (all scored a false 0 on the earlier 38-entry base)
  ["Java pom.xml Auth0 + Spring",
   "<dependency><groupId>com.auth0</groupId><artifactId>java-jwt</artifactId></dependency>" +
   "<dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-security</artifactId></dependency>",
   "java", 45],
  ["PHP composer.json",
   JSON.stringify({ require: { "phpseclib/phpseclib": "^3.0", "firebase/php-jwt": "^6.0" } }),
   "php", 60],
  [".NET csproj",
   '<PackageReference Include="BouncyCastle.Cryptography" Version="2.3.0"/>' +
   '<PackageReference Include="System.IdentityModel.Tokens.Jwt" Version="7.0.0"/>',
   "dotnet", 45],
  ["Ruby Gemfile", "gem 'jwt'\ngem 'ecdsa'\ngem 'eth'\n", "ruby", 90],
  ["Go go-ethereum + btcd",
   "module wallet\nrequire github.com/ethereum/go-ethereum v1.14.0\nrequire github.com/btcsuite/btcd v0.24.0\n",
   "go", 60],
  ["Python web3 + python-jose",
   "web3==7.0.0\neth-account==0.13.0\npython-jose==3.3.0\n",
   "pip", 60],
  ["Node elliptic + bcryptjs + openpgp",
   JSON.stringify({ dependencies: { elliptic: "^6.5.4", bcryptjs: "^2.4.3", openpgp: "^5.0.0" } }),
   "npm", 65],
  // Day 2 coverage: modern stacks that scored a false 0 on Day 1
  ["Node wagmi + paseto + age",
   JSON.stringify({ dependencies: { wagmi: "^2.0.0", paseto: "^3.0.0", "age-encryption": "^0.2.0", argon2: "^0.40.0" } }),
   "npm", 95],
  ["Python authlib + asyncssh + solders",
   "authlib==1.3.0\nasyncssh==2.14.0\nsolders==0.21.0\n",
   "pip", 90],
  ["Go libp2p + age",
   "module x\nrequire github.com/libp2p/go-libp2p v0.36.0\nrequire filippo.io/age v1.2.0\n",
   "go", 60],
  ["Rust secp256k1 + solana-sdk + aes-gcm",
   '[dependencies]\nsecp256k1 = "0.29"\nsolana-sdk = "2"\naes-gcm = "0.10"\n',
   "cargo", 65],
  ["PHP lcobucci/jwt + sodium_compat",
   JSON.stringify({ require: { "lcobucci/jwt": "^5.0", "paragonie/sodium_compat": "^1.0" } }),
   "php", 60],
  [".NET NBitcoin + JsonWebTokens",
   '<PackageReference Include="NBitcoin" Version="7.0.0"/><PackageReference Include="Microsoft.IdentityModel.JsonWebTokens" Version="7.0.0"/>',
   "dotnet", 45],
  // Day 2 lockfiles: same dependencies, lockfile syntax
  ["package-lock.json",
   JSON.stringify({ name: "x", lockfileVersion: 3, packages: { "node_modules/ethers": { version: "6.0.0" }, "node_modules/jsonwebtoken": { version: "9.0.0" }, "node_modules/bcrypt": { version: "5.0.0" } } }),
   "npm", 65],
  ["yarn.lock",
   'ethers@^6.13.0:\n  version "6.13.0"\n\njsonwebtoken@^9.0.2:\n  version "9.0.2"\n',
   "npm", 60],
  ["pnpm-lock.yaml",
   "lockfileVersion: '9.0'\ndependencies:\n  ethers:\n    specifier: ^6.13.0\n    version: 6.13.0\n  jsonwebtoken:\n    specifier: ^9.0.2\n    version: 9.0.2\n",
   "npm", 60],
  ["Cargo.lock",
   '[[package]]\nname = "ring"\nversion = "0.17.8"\nchecksum = "sha256:abc"\n\n[[package]]\nname = "ed25519-dalek"\nversion = "2.1.1"\nchecksum = "sha256:def"\n',
   "cargo", 60],
  ["poetry.lock",
   '[[package]]\nname = "cryptography"\nversion = "43.0.0"\ndescription = "x"\npython-versions = ">=3.7"\n\n[[package]]\nname = "paramiko"\nversion = "3.5.0"\ndescription = "y"\npython-versions = ">=3.6"\n',
   "pip", 60],
  ["Gemfile.lock",
   "GEM\n  remote: https://rubygems.org/\n  specs:\n    jwt (2.8.0)\n    ecdsa (1.2.0)\n    rake (13.0.0)\n",
   "ruby", 60],
  ["composer.lock",
   JSON.stringify({ packages: [{ name: "phpseclib/phpseclib", version: "3.0.0" }, { name: "firebase/php-jwt", version: "6.0.0" }] }),
   "php", 60],
  ["go.sum",
   "github.com/ethereum/go-ethereum v1.14.0 h1:abc=\ngolang.org/x/crypto v0.27.0 h1:def=\n",
   "go", 60],
];

let failed = 0;
for (const [name, text, fmt, score] of cases) {
  const r = scan(text);
  const ok = r.format === fmt && r.score === score;
  console.log(`${ok ? "PASS" : "FAIL"} ${name}: format=${r.format} (want ${fmt}) score=${r.score} (want ${score}) findings=${r.findings.map(f => f.dependency).join(",")}`);
  if (!ok) failed++;
}
if (failed) { console.error(failed + " case(s) failed"); process.exit(1); }
console.log(`All ${cases.length} cases passed (auto-detection, exact v3 scores, Day 2 coverage + lockfiles).`);
