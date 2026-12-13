// PQC Ready Check UI — built in-window, Merry Shipmas Dec 12-19 2026.
(function () {
  "use strict";
  var SAMPLES = {
    node: JSON.stringify({ name: "wallet-api", dependencies: {
      ethers: "^6.13.0", jsonwebtoken: "^9.0.2", bcrypt: "^5.1.1",
      express: "^4.19.2", "libsodium-wrappers": "^0.7.13" } }, null, 2),
    java: [
      "<dependencies>",
      "  <dependency>",
      "    <groupId>com.auth0</groupId>",
      "    <artifactId>java-jwt</artifactId>",
      "    <version>4.4.0</version>",
      "  </dependency>",
      "  <dependency>",
      "    <groupId>org.springframework.boot</groupId>",
      "    <artifactId>spring-boot-starter-security</artifactId>",
      "  </dependency>",
      "</dependencies>"
    ].join("\n"),
    go: [
      "module payments",
      "",
      "go 1.24",
      "",
      "require golang.org/x/crypto v0.27.0",
      "",
      "// main.go imports:",
      "import (",
      '\t"crypto/tls"',
      '\t"crypto/rsa"',
      '\t"crypto/ecdsa"',
      ")"
    ].join("\n"),
    python: "cryptography==43.0.0\nparamiko==3.5.0\npyjwt==2.9.0\nrequests==2.32.3\n",
    clean: JSON.stringify({ name: "marketing-site", dependencies: {
      express: "^4.19.2", react: "^18.3.1" } }, null, 2)
  };

  var input = document.getElementById("input");
  var results = document.getElementById("results");
  var last = null;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function toneColor(tone) {
    return { clean: "#34d399", low: "#34d399", medium: "#fbbf24",
             high: "#fb923c", critical: "#f87171" }[tone] || "#f87171";
  }

  function render(r) {
    last = r;
    var b = PQCScan.band(r.score);
    results.style.display = "block";
    document.getElementById("bandLabel").textContent = b.label;
    var counts = { high: 0, medium: 0, low: 0 };
    r.findings.forEach(function (f) { counts[f.quantum_risk]++; });
    document.getElementById("metaLine").textContent =
      "Detected format: " + r.formatLabel + " · " + r.findings.length +
      " crypto dependenc" + (r.findings.length === 1 ? "y" : "ies") +
      " found · scanned locally in your browser";
    document.getElementById("counts").innerHTML =
      ["high", "medium", "low"].map(function (k) {
        return '<span class="pill ' + k + '">' + counts[k] + " " + k + "</span>";
      }).join("");

    // Animated score reveal.
    var arc = document.getElementById("ringArc");
    var num = document.getElementById("scoreNum");
    arc.style.stroke = toneColor(b.tone);
    arc.style.strokeDashoffset = String(603 * (1 - r.score / 100));
    var start = null;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / 900);
      num.textContent = String(Math.round(r.score * p));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    var body = document.getElementById("cbomBody");
    if (!r.findings.length) {
      body.innerHTML = '<tr><td colspan="4" class="empty">No known crypto dependencies in the declared file. ' +
        "Check transitive dependencies and TLS/runtime config before concluding you are ready.</td></tr>";
    } else {
      body.innerHTML = r.findings.map(function (f) {
        return "<tr><td class='dep'>" + esc(f.dependency) +
          "<span class='note'>" + esc(f.note) + "</span></td><td>" +
          esc(f.algorithms.join(", ")) + "</td><td><span class='risk " + f.quantum_risk + "'>" +
          f.quantum_risk + "</span></td><td>" + esc(f.migration) + "</td></tr>";
      }).join("");
    }

    document.getElementById("checklist").innerHTML = PQCScan.checklist(r).map(function (g) {
      return "<div class='group'><h3>" + esc(g.priority) + "</h3><ul>" +
        g.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul></div>";
    }).join("");

    results.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function run() {
    var text = input.value.trim();
    if (!text) { input.focus(); return; }
    render(PQCScan.scan(text));
  }

  document.getElementById("scanBtn").addEventListener("click", run);

  // File drop / picker: read locally with FileReader, never uploaded.
  var fileInput = document.getElementById("fileInput");
  var fileNote = document.getElementById("fileNote");
  function loadFile(file) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      fileNote.textContent = file.name + " is over 5 MB — paste the dependency section instead.";
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      input.value = String(reader.result || "");
      fileNote.textContent = file.name + " loaded locally (" +
        Math.max(1, Math.round(file.size / 1024)) + " KB) — not uploaded.";
      run();
    };
    reader.onerror = function () {
      fileNote.textContent = "Could not read " + file.name + " — try pasting its contents.";
    };
    reader.readAsText(file);
  }
  document.getElementById("fileBtn").addEventListener("click", function () { fileInput.click(); });
  fileInput.addEventListener("change", function () { loadFile(fileInput.files[0]); fileInput.value = ""; });
  ["dragenter", "dragover"].forEach(function (ev) {
    input.addEventListener(ev, function (e) { e.preventDefault(); input.classList.add("dragover"); });
  });
  ["dragleave", "drop"].forEach(function (ev) {
    input.addEventListener(ev, function (e) { e.preventDefault(); input.classList.remove("dragover"); });
  });
  input.addEventListener("drop", function (e) {
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) loadFile(f);
  });
  document.querySelectorAll("[data-sample]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      input.value = SAMPLES[btn.getAttribute("data-sample")];
      run();
    });
  });
  input.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") run();
  });

  function reportMarkdown(r) {
    var lines = [
      "# PQC Ready Check report",
      "",
      "- Format: " + r.formatLabel,
      "- Exposure score: " + r.score + "/100 — " + PQCScan.band(r.score).label,
      "- Crypto dependencies found: " + r.findings.length,
      "",
      "## CBOM",
      "",
      "| Dependency | Algorithms | Quantum risk | Migration target |",
      "|---|---|---|---|"
    ];
    r.findings.forEach(function (f) {
      lines.push("| " + f.dependency + " | " + f.algorithms.join(", ") + " | " +
                 f.quantum_risk + " | " + f.migration + " |");
    });
    lines.push("", "## Migration checklist", "");
    PQCScan.checklist(r).forEach(function (g) {
      lines.push("### " + g.priority, "");
      g.items.forEach(function (i) { lines.push("- " + i); });
      lines.push("");
    });
    lines.push("Scope: the file supplied (lockfiles include their transitive entries); no runtime audit. " +
               "Score is an inventory heuristic, not a probability.");
    return lines.join("\n");
  }

  document.getElementById("copyBtn").addEventListener("click", function () {
    if (!last) return;
    var btn = this;
    navigator.clipboard.writeText(reportMarkdown(last)).then(function () {
      btn.textContent = "Copied ✓";
      setTimeout(function () { btn.textContent = "Copy report (Markdown)"; }, 2000);
    });
  });
  var SITE = "https://pqc-ready-check.vercel.app/";
  function shareText() {
    if (!last) return "What's your post-quantum exposure score?";
    return "My stack scored " + last.score + "/100 on PQC Ready Check — " +
      last.findings.length + " crypto dependencies inventoried. " +
      "Paste your dependency file and get your CBOM + PQC migration checklist in 60 seconds:";
  }
  document.getElementById("shareXBtn").addEventListener("click", function () {
    window.open("https://twitter.com/intent/tweet?text=" +
      encodeURIComponent(shareText()) + "&url=" + encodeURIComponent(SITE),
      "_blank", "noopener");
  });
  document.getElementById("shareLiBtn").addEventListener("click", function () {
    window.open("https://www.linkedin.com/sharing/share-offsite/?url=" +
      encodeURIComponent(SITE), "_blank", "noopener");
  });
  document.getElementById("copyLinkBtn").addEventListener("click", function () {
    var btn = this;
    navigator.clipboard.writeText(SITE).then(function () {
      btn.textContent = "Link copied ✓";
      setTimeout(function () { btn.textContent = "Copy link"; }, 2000);
    });
  });
  document.getElementById("jsonBtn").addEventListener("click", function () {
    if (!last) return;
    var payload = { tool: "PQC Ready Check", format: last.format,
      exposure_score: last.score, band: PQCScan.band(last.score).label,
      cbom: last.findings, checklist: PQCScan.checklist(last),
      scope: "File supplied only (lockfiles include transitive entries); no runtime audit." };
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)],
      { type: "application/json" }));
    a.download = "pqc-ready-check-cbom.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });
})();
