import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const game = await readFile(new URL("../src/game.js", import.meta.url), "utf8");
const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const arena = await readFile(new URL("../src/arena3d.js", import.meta.url), "utf8");
test("roster remains eight distinct original anime fighter identities", () => {
  const names = [...game.matchAll(/name:"([A-Z ]+)"/g)].map(match => match[1]);
  const models = [...game.matchAll(/model:"([a-z]+)"/g)].map(match => match[1]);
  assert.equal(names.length, 8); assert.equal(new Set(names).size, 8);
  assert.equal(models.length, 8); assert.equal(new Set(models).size, 8);
  for (const name of ["EMBER RONIN","MIRAGE","IRON COIL","ORACLE ZERO","TIDEBOUND","NIGHT VOW","SIGIL FORGE","COMET SAINT"]) assert.ok(names.includes(name));
});
test("Three.js arena is active with a canvas fallback", () => {
  assert.ok(game.includes('const canvas = $("game-canvas"), ctx = canvas.getContext("2d")'));
  assert.ok(game.includes("function drawFighter(f){")); assert.ok(game.includes("function drawArena(){"));
  assert.ok(game.includes('import("./arena3d.js")'));
  assert.ok(game.includes("arena3d.render({player,cpu,elapsed})"));
  assert.ok(game.includes("drawFighter(player);drawFighter(cpu);drawAbility(player);drawAbility(cpu);"));
  assert.ok(html.includes("3D anime-inspired arena fighter"));
});
test("2D fighter animation includes articulated limbs and move-specific poses", () => {
  for (const token of ["const arm=(angle,side)=>","const leg=(angle,offset,front=false)=>","phase===","actionName===","c.arc(32,-104,48","actionName==="]) assert.ok(game.includes(token), "missing 2D animation feature: "+token);
  for (const move of ["attack","heavy","kick","uppercut","sweep","jumpPunch","jumpKick","grab","special","hit","knockdown"]) assert.ok(game.includes('actionName==="' + move + '"') || game.includes('"'+move+'"'), "missing move pose: "+move);
});
test("combat retains stages, controls, combos and active-frame hit resolution", () => {
  for (const stage of ['value="neon"','value="temple"','value="dojo"']) assert.ok(html.includes(stage));
  for (const key of ['"arrowup"','"arrowdown"','"j"','"k"','"g"','"l"']) assert.ok(game.includes(key));
  for (const combo of ['"triple"','"launcher"','"finisher"','"double-heavy"','"double"','"cross"']) assert.ok(game.includes(combo));
  assert.ok(game.includes("attacker.pendingHit={defender,kind,delay:attacker.actionDuration*(MOVE_TIMELINES[kind]?.startup??.28)}"));
  assert.ok(game.includes("resolveHit(f,pending.defender,pending.kind)"));
});
test("combat uses eased move timelines, hit-stop, camera shake and impact particles", () => {
  for (const token of ["MOVE_TIMELINES","function moveProgress(f)","function spawnImpact(","hitStop=Math.max(hitStop,profile.hitstop","cameraShake=Math.max(cameraShake","combatFX.push","const wind=easeInOut(timeline.wind)","strike=easeOut(timeline.strike)"]) assert.ok(game.includes(token), "missing combat feel feature: "+token);
});
test("combo input is recorded and chained during recovery cancel windows", () => {
  assert.ok(game.includes('recordCombo(k);'));
  assert.ok(game.includes('const chainable=!!MOVE_TIMELINES[f.action]'));
  assert.ok(game.includes('seq.endsWith("jjj")?"triple"'));
  assert.ok(game.includes('seq.endsWith("jjk")?"launcher"'));
  assert.ok(game.includes('seq.endsWith("jkk")?"finisher"'));
});

test("2D animation uses articulated two-bone limbs and squash/stretch follow-through", () => {
  assert.ok(game.includes("const squash=actionName===\"knockdown\""));
  assert.ok(game.includes("const leg=(angle,offset,front=false)"));
  assert.ok(game.includes("const bend=actionName===\"guard\""));
  assert.ok(game.includes("const flow=Math.sin(elapsed*8"));
  assert.ok(game.includes("c.lineWidth=5+strike*4"));
});

test("each anime fighter has an original character-specific super effect", () => {
  for (const fighter of ["ember","mirage","coil","astral","tide","dusk","glyph"]) {
    assert.ok(game.includes(`f.data.id==="${fighter}"`), `missing signature super for ${fighter}`);
  }
  assert.ok(game.includes("const pulse=15+Math.sin(elapsed*24)*4"));
  assert.ok(game.includes("c.bezierCurveTo"));
  assert.ok(game.includes("c.strokeRect"));
});

test("jump and uppercut vertical impulses rise in the 3D scene", () => {
  assert.ok(game.includes("f.vy=430;f.grounded=false;"));
  assert.ok(game.includes("defender.vy=520;defender.grounded=false"));
  assert.ok(arena.includes("1.16+Math.max(0,f.y)/100"));
});

test("3D fighters keep contact spacing and use character-specific motion profiles", () => {
  assert.ok(game.includes("minimumGap=132"));
  assert.ok(arena.includes("const MOTION_PROFILES"));
  assert.ok(arena.includes("profile.runLean"));
  assert.ok(arena.includes("model.visible=true"));
});

