// Shared helpers for the guide tools (reading maps and summarizing event commands).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
export const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, "data", f), "utf8"));
export const mapFile = id => `Map${String(id).padStart(3, "0")}.json`;
export const readMap = id => read(mapFile(id));
export const mapIds = () => fs.readdirSync(path.join(ROOT, "data")).filter(f => /^Map\d+\.json$/.test(f)).map(f => +f.slice(3, 6)).sort((a, b) => a - b);
const SYS = read("System.json");
export const swName = id => `S${id}[${(SYS.switches[id] || "").slice(0, 28)}]`;
export const varName = id => `V${id}[${(SYS.variables[id] || "").slice(0, 20)}]`;

export function cond(c) {
  const o = [];
  if (c.switch1Valid) o.push(swName(c.switch1Id));
  if (c.switch2Valid) o.push(swName(c.switch2Id));
  if (c.variableValid) o.push(`${varName(c.variableId)}>=${c.variableValue}`);
  if (c.selfSwitchValid) o.push("self" + c.selfSwitchCh);
  if (c.itemValid) o.push(`item${c.itemId}`);
  if (c.actorValid) o.push(`actor${c.actorId}`);
  return o.join(" & ") || "-";
}

// One line per interesting command. lang: skip the Spanish/Catalan branches (IF S563/S564).
export function summarize(list, { en = true, text = true } = {}) {
  const out = [];
  let skip = -1;
  for (const c of list) {
    const p = c.parameters, pad = "  ".repeat(c.indent + 3);
    if (skip >= 0) { if (c.indent > skip || (c.indent === skip && c.code === 411)) continue; skip = -1; }
    if (en && c.code === 111 && p[0] === 0 && (p[1] === 563 || p[1] === 564)) { skip = c.indent; continue; }
    switch (c.code) {
      case 101: if (text) out.push(`${pad}MSG(${p[4] || ""})`); break;
      case 401: if (text) out.push(`${pad}  "${p[0].slice(0, 70)}"`); break;
      case 102: out.push(`${pad}CHOICES ${JSON.stringify(p[0])}`); break;
      case 402: out.push(`${pad}WHEN "${p[1]}"`); break;
      case 111: out.push(`${pad}IF ${p[0] === 0 ? `${swName(p[1])}=${p[2] ? "OFF" : "ON"}` : p[0] === 1 ? `${varName(p[1])} op${p[4]} ${p[3]}` : p[0] === 2 ? `self${p[1]}` : p[0] === 8 ? `has item ${p[1]}` : p[0] === 4 ? `actor ${p[1]} in party` : JSON.stringify(p)}`); break;
      case 411: out.push(`${pad}ELSE`); break;
      case 121: for (let i = p[0]; i <= p[1]; i++) out.push(`${pad}SW ${swName(i)} = ${p[2] ? "OFF" : "ON"}`); break;
      case 122: out.push(`${pad}VAR ${varName(p[0])} op${p[2]} ${JSON.stringify(p.slice(3))}`); break;
      case 123: out.push(`${pad}SELF ${p[0]} = ${p[1] ? "OFF" : "ON"}`); break;
      case 126: out.push(`${pad}ITEM ${p[0]} ${p[1] ? "-" : "+"}${p[3]}`); break;
      case 128: case 127: out.push(`${pad}${c.code === 127 ? "WEAPON" : "ARMOR"} ${p[0]} ${p[1] ? "-" : "+"}${p[3]}`); break;
      case 129: out.push(`${pad}PARTY ${p[1] ? "-" : "+"}actor ${p[0]}`); break;
      case 201: out.push(`${pad}TRANSFER → ${p[0] === 0 ? `map ${p[1]} (${p[2]},${p[3]})` : "by variables"}`); break;
      case 117: out.push(`${pad}COMMON ${p[0]}`); break;
      case 301: out.push(`${pad}BATTLE`); break;
      case 214: out.push(`${pad}ERASE EVENT`); break;
      case 230: break;
      case 355: out.push(`${pad}SCRIPT ${p[0].slice(0, 60)}`); break;
      case 357: out.push(`${pad}PLUGIN ${p[0]} ${p[1]}`); break;
    }
  }
  return out;
}
