import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

// Exact SHA-256 fingerprints from the original v0.5.3 generated asset pack.
// Never classify a new user asset solely by its filename or appearance.
const known = new Set([
"2ece5a0718f29676fe8af759923607f807e4e95fc98460fe4fa0b97a2a484c4c",
"e2728d5407677d8c96a589afa7a5f8e18ee520d2cccc08e7a7eb97eef3b032a7",
"c59fe6c9686294c38ca179976a03710e130603f2103ab3686f3ad303a50eb37e",
"3ace5ad47e61c897ee5bdd34210f7df6b4ac4e9cf7d464371f8698f5e18f9068",
"c15d9ab20b00aa3391f5c29cd881dd1fec21e934682733b00b9ab8a2135d1cd0",
"a484cdbe665560d2bf983445ae673f890b6e28e2e2eb78edc3686ce13a94e8d1",
"8a1076995c5ea3a464698363a5f052cb0d86cc596a76eb5b21b834002ad34eff",
"84da0b762789a9ed73949624d9b71651bd26c4c443088eee0c330755d75650e5",
"8ad3a8c79d62eebea76695701b9ab0e69e1296285fa55a25fbcddbb583f754e7",
"9959a1091cb2da8d30fe2effd2032fe165c24c401ceddab0ae251567256fd08f",
"8e02f895280b2f7652f0f2abdcb97df021e6ff2362365e84eef83264aeb0a487",
"635d8dbed1b30d816dcc683c4715e20b0d394822f5def126c2696fbb104d1a73",
"420ca0ddd4794ddfd5897db6ec331e609bc2ab0381189b6705b5e137aeca0fec",
"021f9dd46e47897c9d28d655b0b18cad21759f4d244ee898ba62ea54e70d09a1",
"1628e3b0ea161a6d9f961dc573ace42027ee5e266e3ff368805fbb910c30f627",
"c75e9f0dbf972fceba62c6d107e304aa6d8710797ee1d4620d5824200be1c68a",
"212c64100b80bae61b51066b83bda8ae0b4c7197e7fad79ef1a7da1d4c3b0d7e",
"e5e3a6c8b7d851f616f3070b546a6ccd6ddbd09bb5cbd5144a905804c8523335",
"6cbd0531fb9e33d246c4f154522ee5061729345b71e3114f81bdd1fccc122d68",
"a7305eb94d78072c71a1c258d3627dc72690d0c9b482ddc50d6a81b470780fd9"
]);
export async function inspectAssets(root) {
  const manifest = JSON.parse(await fs.readFile(path.join(root,"assets","asset-manifest.json"),"utf8"));
  const paths = [...new Set([
    ...Object.values(manifest.models || {}).flat().flatMap(x=>[x.src,x.thumbnail]),
    ...Object.values(manifest.gui || {}), ...Object.values(manifest.minigames || {})
  ].filter(x=>typeof x==="string" && x.startsWith("assets/")))];
  const result = {};
  await Promise.all(paths.map(async (src)=>{
    const file=path.resolve(root,src);
    if(!file.startsWith(path.resolve(root)+path.sep)) return;
    try {
      const stat=await fs.stat(file);
      if(!stat.isFile() || !stat.size) {result[src]="missing";return;}
      // Old generated models and thumbnails are small. Avoid reading large production models into RAM.
      if(stat.size<=2*1024*1024 && known.has(crypto.createHash("sha256").update(await fs.readFile(file)).digest("hex"))) {
        result[src]="placeholder"; return;
      }
      if(src.endsWith(".glb")) {
        const fd=await fs.open(file,"r");
        try {
          const header=Buffer.alloc(12);
          const {bytesRead}=await fd.read(header,0,12,0);
          if(bytesRead!==12 || header.toString("ascii",0,4)!=="glTF" || header.readUInt32LE(4)!==2 || header.readUInt32LE(8)!==stat.size) {
            result[src]="invalid";return;
          }
        } finally { await fd.close(); }
      }
      result[src]="ready";
    } catch {result[src]="missing";}
  }));
  return result;
}
