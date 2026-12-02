import fs from "node:fs";
const blocks = fs.readFileSync("/tmp/todo/fr/part1.txt","utf8").split(/\n\s*\n/).map(b=>b.split("\n").filter(l=>l.trim()));
const tr = new Map();
for (const f of fs.readdirSync("/tmp/scripts/fr1").filter(f=>/^t\d+\.txt$/.test(f)).sort()) {
  for (const line of fs.readFileSync("/tmp/scripts/fr1/"+f,"utf8").split("\n")) {
    if (!line.trim()) continue;
    const m = line.match(/^(\d+)\t(.*)$/); if (!m) { console.log("bad line in",f,line); continue; }
    if (tr.has(+m[1])) console.log("dup",m[1]); tr.set(+m[1], m[2].trim());
  }
}
const missing = blocks.map((_,i)=>i).filter(i=>!tr.has(i));
console.log("translated",tr.size,"of",blocks.length,"missing",missing.length, missing.slice(0,20).join(","));
if (process.argv[2]==="write") {
  const dir="/work/i18n/fr"; for (const f of fs.readdirSync(dir).filter(f=>/^10-p1-/.test(f))) fs.unlinkSync(dir+"/"+f);
  const per=120; let n=0;
  for (let s=0;s<blocks.length;s+=per) {
    n++; const out=[];
    for (let i=s;i<Math.min(s+per,blocks.length);i++) { if(!tr.has(i)) continue; const b=blocks[i]; const c=b.find(l=>l.startsWith("#")); const h=b.find(l=>l.startsWith("@"));
      out.push((c?c+"\n":"")+h+"\n"+tr.get(i)); }
    fs.writeFileSync(`${dir}/10-p1-${String(n).padStart(2,"0")}.txt`, out.join("\n\n")+"\n");
  }
  console.log("wrote",n,"files");
}
