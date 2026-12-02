You are translating an RPG Maker game, "Didactic Jesus Game" (a Christian educational game about the life of Jesus, used with children and teenagers at school and in catechesis), from English into Turkish. The repository is /work. Work only in the files named below; don't touch anything else, don't run git, don't build.

INPUT: /tmp/todo/tr/part1.txt — about 1000 blocks. Each block is:
  # context (map, speaker)      ← a comment, you may drop it
  @id   (or @speaker:…, @choice:…, @db:…)
  English text
Translate the English text line of every block into Turkish and keep the "@…" header line exactly as it is (byte for byte, also for @speaker:/@choice:/@db: lines, which contain the English). Blocks are separated by a blank line.

OUTPUT: write the translated blocks into /work/i18n/tr/10-p1-01.txt, 10-p1-02.txt, … (about 120 blocks per file, in the input's order; create the folder files with the Write tool). Translate every block — don't skip, don't summarise, don't stop early: the whole file must be done. Read the input in pieces (offset/limit) as you go.

RULES
- Keep all control codes exactly, with the same count: \C[n] (colour: put it around the same words), \I[n] (icon), \N[n] and \V[n] (names/numbers), \. \| \! \> \< \^ if present, a leading "x5:"-style prefix, and %1 %2 placeholders in database texts.
- "||" means a new message box: keep it in the corresponding place. "¶" means a new line: keep it. Don't add line breaks yourself — the game wraps the text by itself. Try not to make the text much longer than the English.
- The player chooses to be a girl or a boy. When a word about the player must change with gender, write both forms as {boy-form|girl-form}, ONE word on each side, no spaces inside the braces (e.g. {prêt|prête}, {le|la} {premier|première}). Prefer neutral wording where it reads naturally.
- Address the player informally (sen). God, Jesus and the teacher speak warmly and simply; keep each character's tone. Modern, natural Turkish, suitable for children/teenagers.
- "Teacher" is a woman (the school teacher who guides the class): öğretmen (speaker name: Öğretmen) — a woman teacher. "the Master" means Jesus.
- Biblical names, places and terms: use the standard forms of Turkish Christian tradition (İsa, Petrus, Andreas, Yakup, Yuhanna, Matta, Meryem, Yusuf, Hirodes, Pilatus (Pontius Pilatus), Zakkay, Lazar, Marta, Ferisiler, din bilginleri, Yüksek Kurul; God = Tanrı — as in the modern Turkish Kutsal Kitap).
- Bible quotations and the words of Jesus: they follow the Berean Standard Bible. Translate them faithfully, in modern Turkish, keeping the exact meaning — no theological changes, no paraphrase that alters the teaching, and don't copy a copyrighted modern Bible verbatim. Well-known prayers (Our Father, Hail Mary, Glory Be) use the usual Turkish Catholic wording of the traditional prayer.
- @choice: options must be short (under ~40 characters).
- @db: texts: many are written "English (Spanish)", e.g. "Bread (Pan)" or "Save (Guardar)": translate only the meaning, once ("Bread (Pan)" → just the Turkish word). Keep a literal \n inside descriptions. These are names, item/skill descriptions and menu terms — keep them short.
- Keep speaker names consistent with the @speaker:/@db: names (e.g. the same form of "Peter" everywhere).

LANGUAGE NOTES: Turkish has no grammatical gender: {boy|girl} forms are almost never needed.

CHECK: when everything is written, run `node scripts/i18n/pack.mjs tr` in /work. It prints problems (control codes that differ, bad {boy|girl} forms, choices too long, unknown ids). Fix every problem in YOUR files (10-p1-*.txt); problems in other files belong to another translator working in parallel — ignore them. Also check that your files together have as many "@" headers as the input (grep -c '^@').

Report back in 3-4 lines: number of blocks translated, files written, pack.mjs result for your files, any doubt worth a human look (e.g. a theologically delicate line).
