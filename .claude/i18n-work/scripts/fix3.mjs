import fs from "node:fs";
const f = "js/plugins/BGP_Translate.js"; let s = fs.readFileSync(f, "utf8");
s = s.replace(`    if (!params || !isBaseMenu(params[0]) || !extra.length) return _Game_Interpreter_command102.call(this, params);
    const p = params.slice();
    p[0] = BASE_CHOICES.concat(extra.map(l => l.name));
    p[1] = -1; // no cancel
    const result = _Game_Interpreter_command102.call(this, p);`,
`    if (!params || !params[0]._bgpMenu || !extra.length) return _Game_Interpreter_command102.call(this, params);
    const result = _Game_Interpreter_command102.call(this, params);`);
s = s.replace(`  // After a language is chosen`, `  // The message plugin reads the choices from the event list itself, so the list gets them.
  const menuCache = new WeakMap();
  function withLanguageMenu(list) {
    const extra = window.$bgpLanguages || [];
    if (!list || !extra.length || !list.some(c => c.code === 102 && isBaseMenu(c.parameters[0]))) return list;
    if (!menuCache.has(list)) {
      menuCache.set(list, list.map(c => {
        if (c.code !== 102 || !isBaseMenu(c.parameters[0])) return c;
        const choices = BASE_CHOICES.concat(extra.map(l => l.name));
        choices._bgpMenu = true;
        const p = c.parameters.slice();
        p[0] = choices;
        p[1] = -1; // no cancel
        return { code: 102, indent: c.indent, parameters: p };
      }));
    }
    return menuCache.get(list);
  }

  // After a language is chosen`);
s = s.replace(`    _Game_Interpreter_setup.call(this, list, eventId);
    this._bgpSource = list;`, `    list = withLanguageMenu(list);
    _Game_Interpreter_setup.call(this, list, eventId);
    this._bgpSource = list;`);
fs.writeFileSync(f, s);
