import fs from "node:fs";
const f = "js/plugins/BGP_Translate.js"; let s = fs.readFileSync(f, "utf8");
const a = s.indexOf("  const _Game_Interpreter_setupChoices"), b = s.indexOf("  // After a language is chosen");
s = s.slice(0, a) + `  const _Game_Interpreter_command102 = Game_Interpreter.prototype.command102;
  Game_Interpreter.prototype.command102 = function(params) {
    const extra = window.$bgpLanguages || [];
    if (!params || !isBaseMenu(params[0]) || !extra.length) return _Game_Interpreter_command102.call(this, params);
    const p = params.slice();
    p[0] = BASE_CHOICES.concat(extra.map(l => l.name));
    p[1] = -1; // no cancel
    const result = _Game_Interpreter_command102.call(this, p);
    const callback = $gameMessage._choiceCallback;
    $gameMessage._choiceCallback = n => {
      if (n >= 3) {
        $gameSystem._bgpLang = extra[n - 3].code;
        this._bgpRetranslate = true;
        requestPack($gameSystem._bgpLang);
        n = 0; // the English branch
      } else if ($gameSystem._bgpLang) {
        $gameSystem._bgpLang = null;
        restoreDatabase();
        this._bgpRetranslate = true;
      }
      if (callback) callback(n);
    };
    return result;
  };

` + s.slice(b);
fs.writeFileSync(f, s);
