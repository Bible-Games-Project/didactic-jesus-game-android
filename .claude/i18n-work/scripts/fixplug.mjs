import fs from "node:fs";
const f = "js/plugins/BGP_Translate.js"; let s = fs.readFileSync(f, "utf8");
s = s.replace(/const norm = s => String\(s\)\.replace\(\/.*?\/g, ""\)/, 'const norm = s => String(s).replace(/\\u200B/g, "")');
s = s.replace("let loading = null;          // code being loaded", "let loading = null;          // code being loaded\n  let failed = null;           // code whose file could not be loaded");
s = s.replace("    }, () => { loading = null; });\n  }", "    }, () => { loading = null; failed = code; });\n  }");
s = s.replace("const isPackReady = () => !lang() || packCode === lang();", "const isPackReady = () => !lang() || packCode === lang() || failed === lang();");
s = s.replaceAll("$gameActors && $gameActors._data.forEach(a => { if (a) { a._name = a.actor().name; a._nickname = a.actor().nickname; a._profile = a.actor().profile; } });", "syncActors();");
s = s.replace("  function restoreDatabase() {", `  // Party members keep their own copy of the name: follow the database unless an event renamed them.
  let shown = {};
  function syncActors() {
    if (!$gameActors || !originals) return;
    const now = {};
    $gameActors._data.forEach((a, id) => {
      if (!a) return;
      const db = a.actor(), prev = shown[id];
      for (const k of ["name", "nickname", "profile"]) {
        const own = "_" + k, orig = originals.db[0][id] && originals.db[0][id][k];
        if (a[own] === orig || (prev && a[own] === prev[k])) a[own] = db[k];
      }
      now[id] = { name: db.name, nickname: db.nickname, profile: db.profile };
    });
    shown = now;
  }

  function restoreDatabase() {`);
fs.writeFileSync(f, s);
