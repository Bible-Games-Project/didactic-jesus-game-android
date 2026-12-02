import fs from "node:fs";
const blocks = fs.readFileSync("/tmp/todo/fr/part1.txt","utf8").split(/\n\s*\n/).map(b=>b.split("\n").filter(l=>l.trim()));
const [from,to]=process.argv.slice(2).map(Number);
blocks.forEach((b,i)=>{ if(i<from||i>to) return; const h=b.find(l=>l.startsWith("@")); const t=b.find(l=>!l.startsWith("@")&&!l.startsWith("#")); const c=b.find(l=>l.startsWith("#"));
 const key=h.replace(/^@(speaker:|choice:|db:)?/,"");
 console.log(i+" "+(/^@[0-9a-f]{8}$/.test(h)? (c?"["+c.slice(2,40)+"] ":"") : (key===t?"":"{"+h+"} "))+t);});
console.error("total",blocks.length);
