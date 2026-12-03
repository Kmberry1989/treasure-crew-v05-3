import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { makeRoom, joinExistingRoom, startTreasureHuntState } from "../src/server/state.js";
import { handleAction, tickRoom } from "../src/server/actions.js";
import { TREASURE_ROUNDS } from "../src/server/config.js";
import { LIQUID_START } from "../public/app/content.js";
import { inspectAssets } from "../src/server/asset-status.js";

function crew() {
  const rooms = new Map();
  const {room, playerId: captain} = makeRoom(rooms, "Captain");
  const {playerId: engineer} = joinExistingRoom(rooms, room.code, "Engineer");
  return {room,captain,engineer};
}

test("task completion respects phase, seat, nonce and repeated submissions",()=>{
  const {room,captain,engineer}=crew();
  const initial = room.tasks.captain.nonce;
  assert.equal(handleAction(room,captain,"task:complete",{role:"captain",nonce:initial}).ok,false);
  assert.equal(handleAction(room,captain,"campaign:start").ok,true);
  assert.equal(handleAction(room,captain,"encounter:begin").ok,true);
  const nonce=room.tasks.captain.nonce;
  assert.equal(handleAction(room,engineer,"task:complete",{role:"captain",nonce}).ok,false);
  assert.equal(handleAction(room,captain,"task:complete",{role:"captain",nonce:"old"}).ok,false);
  assert.equal(handleAction(room,captain,"task:complete",{role:"captain",nonce}).ok,true);
  const score=room.players[captain].score;
  assert.equal(handleAction(room,captain,"task:complete",{role:"captain",nonce}).ok,true);
  assert.equal(room.players[captain].score,score);
  tickRoom(room);
  assert.equal(room.tasks.captain.nonce,nonce);
  assert.equal(handleAction(room,engineer,"task:complete",{role:"engineer",nonce:room.tasks.engineer.nonce}).ok,true);
  assert.equal(room.encounter.phase,"resolution");
});

test("liquid puzzle has a legal solution with 12 moves",()=>{
  const tubes=LIQUID_START.map(x=>[...x]);
  for (const [a,b] of [[0,3],[1,0],[2,1],[2,3],[2,3],[1,2],[1,2],[1,2],[0,1],[0,1],[0,1],[0,3]]) {
    const color=tubes[a].at(-1);
    assert.ok(color);
    assert.ok(tubes[b].length<4);
    assert.ok(!tubes[b].length||tubes[b].at(-1)===color);
    tubes[b].push(tubes[a].pop());
  }
  assert.ok(tubes.every(t=>!t.length||(t.length===4&&t.every(c=>c===t[0]))));
});

test("treasure guesses are seat-specific, valid coordinates, and not double-charged",()=>{
  const {room,captain,engineer}=crew();
  startTreasureHuntState(room);
  assert.equal(handleAction(room,captain,"treasure:guess",{coordinate:room.treasureHunt.target}).ok,false);
  assert.equal(handleAction(room,engineer,"treasure:guess",{coordinate:"Z9"}).ok,false);
  const miss=room.treasureHunt.hazards[0];
  assert.equal(handleAction(room,engineer,"treasure:guess",{coordinate:miss}).ok,true);
  assert.equal(handleAction(room,engineer,"treasure:guess",{coordinate:miss}).ok,true);
  assert.equal(room.treasureHunt.attempts,1);
  assert.equal(handleAction(room,engineer,"treasure:guess",{coordinate:room.treasureHunt.target}).ok,true);
  assert.equal(room.treasureHunt.solved,true);
  assert.equal(TREASURE_ROUNDS[0].target,"B4");
  assert.match(TREASURE_ROUNDS[0].clue,/one square east, then one square south/);
});

test("asset audit reports missing and malformed GLBs without opening large assets",async()=>{
  const root=await fs.mkdtemp(path.join(os.tmpdir(),"tc-assets-"));
  try {
    await fs.mkdir(path.join(root,"assets"));
    await fs.writeFile(path.join(root,"assets","asset-manifest.json"),JSON.stringify({models:{boats:[{src:"assets/bad.glb",thumbnail:"assets/missing.png"},{src:"assets/header.glb"}]}}));
    await fs.writeFile(path.join(root,"assets","bad.glb"),"not gltf");
    const header=Buffer.alloc(12);
    header.write("glTF");header.writeUInt32LE(2,4);header.writeUInt32LE(12,8);
    await fs.writeFile(path.join(root,"assets","header.glb"),header);
    assert.deepEqual(await inspectAssets(root),{"assets/bad.glb":"invalid","assets/missing.png":"missing","assets/header.glb":"ready"});
  } finally {await fs.rm(root,{recursive:true,force:true});}
});
