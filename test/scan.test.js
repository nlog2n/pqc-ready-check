// Headless verification: JS port must reproduce the v3 prototype scores
// exactly, including format auto-detection (no format argument passed).
const assert = require("assert");
const { scan, KB } = require("../scan.js");

assert.strictEqual(KB.length, 63, "KB must carry all 63 v3 entries");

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
];

let failed = 0;
for (const [name, text, fmt, score] of cases) {
  const r = scan(text);
  const ok = r.format === fmt && r.score === score;
  console.log(`${ok ? "PASS" : "FAIL"} ${name}: format=${r.format} (want ${fmt}) score=${r.score} (want ${score}) findings=${r.findings.map(f => f.dependency).join(",")}`);
  if (!ok) failed++;
}
if (failed) { console.error(failed + " case(s) failed"); process.exit(1); }
console.log(`All ${cases.length} cases passed (auto-detection + exact v3 scores).`);
