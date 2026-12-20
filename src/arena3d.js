import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";
import { SpriteAtlasRenderer, FIGHTER_ATLAS_PATHS } from "./sprite-animation.js";

const PALETTES = {
  ember: { skin:"#d9a17f", hair:"#f4a34c", cloth:"#263c58", trim:"#ffb84f", accent:"#ff613d", hairStyle:"crest" },
  mirage:{ skin:"#a96f52", hair:"#d7d4c7", cloth:"#354b7b", trim:"#92d7ff", accent:"#735cff", hairStyle:"flow" },
  coil:  { skin:"#e0b18e", hair:"#253044", cloth:"#a53c45", trim:"#f0d4a2", accent:"#ff775d", hairStyle:"spikes" },
  astral:{ skin:"#e5c3a4", hair:"#202b4b", cloth:"#20243d", trim:"#a8c9ff", accent:"#77a7ff", hairStyle:"long" },
  tide:  { skin:"#bd8b6d", hair:"#1d4d4a", cloth:"#276b68", trim:"#b7f3d6", accent:"#52dfc2", hairStyle:"bob" },
  dusk:  { skin:"#c58d77", hair:"#2a263a", cloth:"#40324d", trim:"#e2a4c9", accent:"#b66cff", hairStyle:"spikes", weapon:"greatblade" },
  glyph: { skin:"#e4b995", hair:"#6b563c", cloth:"#826b42", trim:"#f1dc91", accent:"#e6a947", hairStyle:"tied" },
  meteor:{ skin:"#9e725c", hair:"#eee0bd", cloth:"#d7d5d0", trim:"#e9b94e", accent:"#fff0a8", hairStyle:"short" }
};

const FIGHTER_META = {
  ember:{ height:1.92, build:1.02, shoulder:1.0, cape:false, headgear:"band" },
  mirage:{ height:1.82, build:.88, shoulder:.86, cape:true, headgear:"hood" },
  coil:{ height:1.9, build:1.18, shoulder:1.18, cape:false, headgear:"none" },
  astral:{ height:1.94, build:.92, shoulder:.92, cape:true, headgear:"visor" },
  tide:{ height:1.84, build:.94, shoulder:.94, cape:false, headgear:"none" },
  dusk:{ height:2.02, build:1.12, shoulder:1.12, cape:true, headgear:"none" },
  glyph:{ height:1.78, build:.9, shoulder:.9, cape:false, headgear:"goggles" },
  meteor:{ height:1.88, build:1.05, shoulder:1.05, cape:false, headgear:"scarf" }
};

const hex = (v) => new THREE.Color(v);
const toonGradient=(()=>{
  const data=new Uint8Array([32,34,42,255,72,76,92,255,118,124,144,255,166,174,194,255,214,222,238,255,255,255,255,255]);
  const texture=new THREE.DataTexture(data,6,1,THREE.RGBAFormat);
  texture.magFilter=THREE.NearestFilter;texture.minFilter=THREE.NearestFilter;texture.generateMipmaps=false;texture.needsUpdate=true;
  return texture;
})();
function mat(color, roughness=.65, metalness=.05, emissive=null) {
  return new THREE.MeshToonMaterial({color,gradientMap:toonGradient,...(emissive?{emissive:color,emissiveIntensity:.32}:{})});
}
function mesh(geometry, material, parent, x=0,y=0,z=0) {
  const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function limb(parent, material, length, radius, x, y, z, angle=0) {
  const pivot=new THREE.Group();pivot.position.set(x,y,z);pivot.rotation.z=angle;parent.add(pivot);
  mesh(new THREE.CapsuleGeometry(radius,length,5,9),material,pivot,0,-length*.34,0);
  const joint=mesh(new THREE.SphereGeometry(radius*1.08,12,10),material,pivot,0,-length*.68,0);
  return pivot;
}
function makeFighter(id) {
  const p=PALETTES[id]||PALETTES.ember, meta=FIGHTER_META[id]||FIGHTER_META.ember;
  const root=new THREE.Group(), body=new THREE.Group();root.add(body);
  const skin=mat(p.skin), cloth=mat(p.cloth), trim=mat(p.trim,.38,.24), hair=mat(p.hair,.52,.04), dark=mat("#182033"), accent=mat(p.accent,.25,.28,p.accent);
  const scale=meta.height/1.9;body.scale.setScalar(scale);
  // Legs, layered boots and articulated joints.
  const legs=[];
  for(const side of [-1,1]){
    const leg=limb(body,cloth,.62,.135,side*.19,-.47,0,side*.04);legs.push(leg);
    mesh(new THREE.CapsuleGeometry(.13,.22,4,10),dark,leg,0,-.55,.015).scale.set(.92,.8,1.42);
    mesh(new THREE.SphereGeometry(.145,16,12),dark,leg,0,-.68,.13).scale.set(.9,.48,1.45);
    mesh(new THREE.BoxGeometry(.18,.025,.12),trim,leg,0,-.64,.255);
    mesh(new THREE.SphereGeometry(.145,12,10),skin,body,side*.19,-.9,0);
  }
  // Torso with chest plate, collar, waist wrap and asymmetric panels.
  const torso=mesh(new THREE.CylinderGeometry(.31*meta.build,.39*meta.build,.76,16),cloth,body,0,.12,0);
  torso.scale.set(meta.shoulder,1,.72);
  mesh(new THREE.CylinderGeometry(.105,.13,.23,12),skin,body,0,.58,.015);
  const collar=mesh(new THREE.TorusGeometry(.16,.03,8,24),trim,body,0,.49,.015);collar.rotation.x=Math.PI/2;
  mesh(new THREE.CylinderGeometry(.34,.34,.1,20),dark,body,0,-.25,0);
  const crest=mesh(new THREE.OctahedronGeometry(.075,0),accent,body,0,.08,.29);crest.scale.set(1,.9,.55);
  // Tailored battle robes with narrow trim and a wrapped waist sash.
  const sash=mesh(new THREE.CylinderGeometry(.35,.35,.085,20),trim,body,0,-.205,0);
  mesh(new THREE.OctahedronGeometry(.085,0),accent,body,.18,-.205,.32).rotation.z=.2;
  for(const side of [-1,1]){
    const shoulder=mesh(new THREE.SphereGeometry(.125,18,14),cloth,body,side*.4,.42,.015);shoulder.scale.set(1.12,.78,.92);
    const seam=mesh(new THREE.BoxGeometry(.12,.035,.035),trim,body,side*.42,.43,.13);seam.rotation.z=side*.18;
    const panel=mesh(new THREE.BoxGeometry(.13,.52,.045),cloth,body,side*.22,-.51,.16);panel.rotation.z=side*.12;
    mesh(new THREE.BoxGeometry(.13,.035,.045),accent,body,side*.22,-.34,.19);
  }
  for(let i=0;i<3;i++)mesh(new THREE.BoxGeometry(.055,.22,.025),trim,body,-.16+i*.16,.08,.292);
  // Arms with oversized cuffs and articulated forearms.
  const arms=[],forearms=[];
  for(const side of [-1,1]){
    const arm=limb(body,cloth,.5,.1,side*.41,.38,0,side*.22);arms.push(arm);
    const forearm=limb(arm,cloth,.34,.078,0,-.29,.01,0);forearms.push(forearm);
    mesh(new THREE.TorusGeometry(.105,.025,8,16),trim,arm,0,-.49,.015);
    mesh(new THREE.SphereGeometry(.09,14,12),skin,arm,0,-.62,.015);
    mesh(new THREE.SphereGeometry(.095,14,12),dark,arm,0,-.69,.03).scale.set(1.05,.72,1.15);
  }
  // Head, face, nose, eyes and brows.
  const head=new THREE.Group();head.position.set(0,.98,.015);head.scale.setScalar(.76);body.add(head);
  const face=mesh(new THREE.SphereGeometry(.265,28,24),skin,head,0,0,0);face.scale.set(.88,1.12,.86);
  mesh(new THREE.SphereGeometry(.045,12,10),skin,head,0,-.055,.222);
  const eyes=[],brows=[];
  const eyeWhite=mat("#fffaf1"), eyeDark=mat("#182033"), eyeHighlight=mat("#ffffff");
  for(const side of [-1,1]){
    const eye=mesh(new THREE.SphereGeometry(.05,18,14),eyeWhite,head,side*.098,.045,.231);eye.scale.set(1.24,.78,.52);eyes.push(eye);
    mesh(new THREE.SphereGeometry(.032,16,12),mat(p.accent),head,side*.098,.045,.263).scale.set(.88,1.08,.55);
    mesh(new THREE.SphereGeometry(.016,12,10),eyeDark,head,side*.098,.045,.279).scale.set(.9,1.1,.55);
    mesh(new THREE.SphereGeometry(.009,10,8),eyeHighlight,head,side*.088,.056,.291);
    const brow=mesh(new THREE.BoxGeometry(.105,.024,.024),hair,head,side*.098,.115,.237);brow.rotation.z=side*.12;brows.push(brow);
    mesh(new THREE.SphereGeometry(.055,14,10),skin,head,side*.235,-.025,0).scale.set(.65,.88,.55);
  }
  const mouth=mesh(new THREE.SphereGeometry(.055,14,10),dark,head,0,-.14,.241);mouth.scale.set(.78,.2,.38);
  const mouthLine=mesh(new THREE.BoxGeometry(.1,.014,.02),mat("#713f45"),head,0,-.136,.265);
  const nose=mesh(new THREE.SphereGeometry(.031,12,10),skin,head,0,-.045,.25);nose.scale.set(.8,1,.72);
  // Signature hair silhouettes are original and deliberately varied.
  if(p.hairStyle==="crest"||p.hairStyle==="spikes"){
    const count=p.hairStyle==="crest"?7:9;
    for(let i=0;i<count;i++){
      const a=(i/(count-1))*Math.PI*.94+Math.PI*.03;
      const spike=mesh(new THREE.ConeGeometry(.105+(i%2)*.025,.38+(i%3)*.07,7),hair,head,Math.cos(a)*.19,.22+Math.sin(a)*.12,.015);
      spike.rotation.z=-Math.cos(a)*.55;spike.rotation.x=Math.sin(a)*.25;
    }
  } else if(p.hairStyle==="flow"||p.hairStyle==="long"){
    mesh(new THREE.SphereGeometry(.27,18,14),hair,head,0,.105,-.035).scale.set(1.03,.55,1.02);
    for(let i=0;i<5;i++){
      const strand=mesh(new THREE.ConeGeometry(.075,.58,7),hair,head,(i-2)*.09,-.22,-.1);
      strand.rotation.x=-.22;strand.rotation.z=(i-2)*.1;
    }
    if(p.hairStyle==="flow")mesh(new THREE.CapsuleGeometry(.09,.45,4,8),hair,head,.23,-.23,-.12).rotation.z=-.2;
  } else if(p.hairStyle==="bob"){
    mesh(new THREE.SphereGeometry(.27,18,14),hair,head,0,.1,-.04).scale.set(1.04,.62,1.04);
    for(const side of [-1,1])mesh(new THREE.ConeGeometry(.09,.42,8),hair,head,side*.22,-.16,-.02).rotation.z=-side*.2;
  } else {
    mesh(new THREE.SphereGeometry(.26,18,14),hair,head,0,.13,-.035).scale.set(1,.52,.96);
    if(p.hairStyle==="tied"){const knot=mesh(new THREE.SphereGeometry(.09,12,10),accent,head,0,.32,-.16);knot.scale.set(1,1.5,1);}
  }
  // Character-specific accessories.
  if(meta.headgear==="band")mesh(new THREE.BoxGeometry(.48,.055,.12),trim,head,0,.16,.19);
  if(meta.headgear==="visor"){const visor=mesh(new THREE.BoxGeometry(.41,.045,.085),accent,head,0,.065,.2);visor.rotation.x=-.12;visor.material.transparent=true;visor.material.opacity=.82;}
  if(meta.headgear==="hood"){mesh(new THREE.SphereGeometry(.3,16,12),cloth,head,0,.06,-.12).scale.set(1.12,1.15,.62);}
  if(meta.headgear==="goggles"){mesh(new THREE.TorusGeometry(.095,.025,8,16),trim,head,-.095,.05,.22);mesh(new THREE.TorusGeometry(.095,.025,8,16),trim,head,.095,.05,.22);}
  if(meta.headgear==="scarf"){mesh(new THREE.CapsuleGeometry(.07,.55,4,8),accent,head,.27,-.13,-.03).rotation.z=-.8;}
  if(meta.cape){
    const shape=new THREE.Shape();shape.moveTo(-.31,.44);shape.lineTo(.31,.44);shape.lineTo(.47,-.42);shape.lineTo(-.45,-.48);shape.closePath();
    const cape=mesh(new THREE.ShapeGeometry(shape),mat(p.cloth,.9),body,0,.04,-.25);cape.material.side=THREE.DoubleSide;cape.rotation.x=-.12;cape.rotation.z=.04;
  }
  // Original character silhouettes use no weapon props.
  // Glowing shoulder/hip details and a subtle aura ring.
  for(const side of [-1,1]){
    mesh(new THREE.SphereGeometry(.065,14,10),accent,body,side*.4,.42,.1);
    mesh(new THREE.TorusGeometry(.13,.018,7,18),trim,body,side*.22,-.29,.01).rotation.x=Math.PI/2;
  }
  const aura=new THREE.Mesh(new THREE.SphereGeometry(1.18,20,16),new THREE.MeshBasicMaterial({color:p.accent,transparent:true,opacity:.055,side:THREE.BackSide}));
  aura.position.y=.08;body.add(aura);
  // Bold back-face shells give the fighters a clean anime ink contour.
  const ink= new THREE.MeshBasicMaterial({color:"#111321",side:THREE.BackSide,depthWrite:true});
  const outlined=[];body.traverse(object=>{if(object.isMesh&&object!==aura)outlined.push(object);});
  outlined.forEach(object=>{
    const edge=new THREE.Mesh(object.geometry,ink);
    edge.position.copy(object.position);edge.quaternion.copy(object.quaternion);
    edge.scale.copy(object.scale).multiplyScalar(1.018);
    edge.castShadow=false;edge.receiveShadow=false;edge.renderOrder=0;
    object.renderOrder=1;object.parent.add(edge);
  });
  root.userData={id,body,arms,forearms,legs,aura,head,eyes,brows,mouth,mouthLine,accent:p.accent,baseY:0,baseScale:scale};
  return root;
}

function makeArena(scene, type) {
  const group=new THREE.Group();scene.add(group);
  const floorMat=mat(type==="temple"?"#a7795d":type==="dojo"?"#894d52":"#92583f",.86,.08);
  const floor=mesh(new THREE.CylinderGeometry(8.7,9.1,.32,10),floorMat,group,0,-.22,0);floor.rotation.y=Math.PI/10;
  const platform=mesh(new THREE.CylinderGeometry(8.45,8.45,.12,10),mat("#c79268",.7,.08),group,0,-.02,0);platform.rotation.y=Math.PI/10;
  const floorTiles=[mat("#d7a77e",.72,.04),mat("#e8c39a",.72,.04)];
  for(let row=-2;row<=2;row++)for(let col=-4;col<=4;col++){
    const tile=mesh(new THREE.BoxGeometry(1.78,.018,1.55),floorTiles[(row+col+8)%2],group,col*1.8,.055,row*1.58);
    tile.castShadow=false;tile.receiveShadow=false;
  }
  const ring=mesh(new THREE.TorusGeometry(6.2,.035,8,100),mat("#d8c09a",.55,.12),group,0,.082,0);ring.rotation.x=Math.PI/2;
  const ring2=mesh(new THREE.TorusGeometry(3.4,.025,8,100),mat("#af7e5c",.55,.1),group,0,.086,0);ring2.rotation.x=Math.PI/2;
  const centerSigil=mesh(new THREE.TorusGeometry(1.05,.04,8,64),mat(type==="temple"?"#76c8b8":type==="dojo"?"#ffce76":"#8cc9d6",.35,.12),group,0,.09,0);centerSigil.rotation.x=Math.PI/2;
  for(let i=0;i<8;i++){const rune=mesh(new THREE.BoxGeometry(.07,.022,.62),mat(i%2?"#b77a58":"#eed29c",.5,.08),group,Math.cos(i*Math.PI/4)*4.8,.09,Math.sin(i*Math.PI/4)*4.8);rune.rotation.y=-i*Math.PI/4;}
  const back=mat(type==="temple"?"#ba906f":type==="dojo"?"#8a5557":"#b17958",.78,.08);
  for(let i=0;i<13;i++){
    const x=(i-6)*1.55, height=1.5+(i*7%5)*.55;
    const depth=-5.7-(i%3)*.55;
    const tower=mesh(new THREE.CylinderGeometry(.27,.35,height,12),back,group,x,height/2-.08,depth);
    mesh(new THREE.CylinderGeometry(.46,.46,.12,12),mat("#d9b17e",.56,.08),group,x,height-.08,depth);
    mesh(new THREE.CylinderGeometry(.39,.39,.1,12),mat("#9b694e",.62,.06),group,x,.02,depth);
  }
  for(const x of [-7.4,7.4]){
    const pillar=mesh(new THREE.CylinderGeometry(.3,.42,3.5,10),back,group,x,1.7,-2.9);
    mesh(new THREE.CylinderGeometry(.48,.48,.22,10),mat("#c5a96d",.5,.35),group,x,3.4,-2.9);
    mesh(new THREE.CylinderGeometry(.055,.055,2.7,8),mat(type==="dojo"?"#ff8b78":"#80dfff",.25,.25,type==="dojo"?"#ff8b78":"#80dfff"),group,x,1.8,-2.55);
  }
  // A compact, low-detail audience gives the stage the live-tournament scale of a fighting game.
  const crowdColors=["#a83f4e","#21828a","#d38b3c","#476b9a","#bd5940","#437f5f"];
  const crowdMats=crowdColors.map(color=>mat(color,.82,.02));
  const crowdSkin=["#d9a17f","#a96f52","#e0b18e","#c58d77"].map(color=>mat(color));
  const signMats=["#f4dfb4","#eed087","#b8d6ca"].map(color=>mat(color,.6,.06));
  const signInk=mat("#754b3d",.7,.04), signWood=mat("#73513d",.8,.03);
  for(let row=0;row<3;row++)for(let i=0;i<23;i++){
    const x=(i-11)*.63,z=-4.85-row*.5,bob=((i+row)%3)*.025;
    const body=mesh(new THREE.CapsuleGeometry(.12,.25,3,7),crowdMats[(i+row*2)%crowdMats.length],group,x,.43+bob,z);
    const head=mesh(new THREE.SphereGeometry(.115,9,7),crowdSkin[(i*3+row)%crowdSkin.length],group,x,.77+bob,z);
    body.castShadow=false;body.receiveShadow=false;head.castShadow=false;head.receiveShadow=false;
    if((i+row*3)%9===0){
      const post=mesh(new THREE.CylinderGeometry(.012,.012,.34,5),signWood,group,x,1.04+bob,z+.03);
      const board=mesh(new THREE.BoxGeometry(.42,.25,.045),signMats[(i+row)%signMats.length],group,x,1.27+bob,z+.04);
      const stripe=mesh(new THREE.BoxGeometry(.27,.025,.02),signInk,group,x,1.27+bob,z+.068);
      post.castShadow=false;board.castShadow=false;stripe.castShadow=false;
    }
  }
  // Distinct stage landmarks make each arena read as its own place.
  if(type==="temple"){
    for(let x=-5;x<=5;x+=10){
      const arch=mesh(new THREE.TorusGeometry(1.45,.12,10,32,Math.PI),mat("#d8c59a",.55,.25),group,x,2.1,-6.3);arch.rotation.z=Math.PI;
      mesh(new THREE.BoxGeometry(.24,3.2,.24),mat("#c4b28d",.6,.12),group,x-1.35,1.45,-6.3);
      mesh(new THREE.BoxGeometry(.24,3.2,.24),mat("#c4b28d",.6,.12),group,x+1.35,1.45,-6.3);
    }
  }else if(type==="dojo"){
    for(let x=-6;x<=6;x+=3){
      const banner=mesh(new THREE.BoxGeometry(.8,2.1,.08),mat("#792f45",.8,.05),group,x,3.2,-6.8);
      mesh(new THREE.BoxGeometry(.48,.08,.1),mat("#e7b878",.4,.25),group,x,3.3,-6.72);
    }
  }else{
    for(let x=-6;x<=6;x+=2){
      mesh(new THREE.CylinderGeometry(.035,.035,3.5,8),mat("#d0b68e",.65,.04),group,x,1.75,-6.8);
      mesh(new THREE.BoxGeometry(.88,.58,.06),mat(x%4===0?"#a45b4e":"#667b73",.72,.03),group,x+.42,3.12,-6.76);
      mesh(new THREE.TorusGeometry(.13,.025,7,20),mat("#e5c083",.5,.08),group,x+.42,3.12,-6.7);
    }
  }
  const skyCanvas=document.createElement("canvas");skyCanvas.width=512;skyCanvas.height=256;
  const skyContext=skyCanvas.getContext("2d");
  const skyGradient=skyContext.createLinearGradient(0,0,0,256);
  skyGradient.addColorStop(0,type==="temple"?"#986b69":type==="dojo"?"#9f5858":"#b56b58");
  skyGradient.addColorStop(.48,type==="temple"?"#d18a69":type==="dojo"?"#d87a60":"#e18a62");
  skyGradient.addColorStop(1,"#f2bd7d");skyContext.fillStyle=skyGradient;skyContext.fillRect(0,0,512,256);
  const sunsetGlow=skyContext.createRadialGradient(256,207,4,256,207,116);
  sunsetGlow.addColorStop(0,"rgba(255,229,167,.72)");sunsetGlow.addColorStop(1,"rgba(255,229,167,0)");
  skyContext.fillStyle=sunsetGlow;skyContext.fillRect(0,0,512,256);
  const skyTexture=new THREE.CanvasTexture(skyCanvas);skyTexture.colorSpace=THREE.SRGBColorSpace;
  const sky=new THREE.Mesh(new THREE.SphereGeometry(45,24,16),new THREE.MeshBasicMaterial({map:skyTexture,side:THREE.BackSide}));
  group.add(sky);
  // Floating light shards add depth without heavy particle counts.
  for(let i=0;i<26;i++){
    const shard=mesh(new THREE.OctahedronGeometry(.045+(i%3)*.025),mat(i%2?"#70bfff":"#ffb86b",.3,.3,i%2?"#70bfff":"#ffb86b"),group,Math.sin(i*8)*7,.6+(i%6)*.55,-3.5-(i%5));
    shard.userData.floatOffset=i*.7;
  }
  return group;
}

export function createArena3D(container) {
  const actorAtlas=new SpriteAtlasRenderer(FIGHTER_ATLAS_PATHS);actorAtlas.load();
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  renderer.domElement.className="arena-3d-canvas";renderer.domElement.setAttribute("aria-label","Three-dimensional fighting arena");
  container.style.position="relative";
  Object.assign(renderer.domElement.style,{position:"absolute",inset:"0",width:"100%",height:"100%",zIndex:"1",pointerEvents:"none"});
  container.append(renderer.domElement);
  const fighterCanvas=document.createElement("canvas");fighterCanvas.className="arena-fighter-sprites";fighterCanvas.setAttribute("aria-hidden","true");
  Object.assign(fighterCanvas.style,{position:"absolute",inset:"0",width:"100%",height:"100%",zIndex:"2",pointerEvents:"none"});
  container.append(fighterCanvas);
  const fighterContext=fighterCanvas.getContext("2d");
  const scene=new THREE.Scene();scene.background=new THREE.Color("#d88c69");scene.fog=new THREE.Fog("#d88c69",19,38);
  const camera=new THREE.PerspectiveCamera(27,1,.1,100);camera.position.set(0,3.2,9.4);camera.lookAt(0,1.25,0);
  scene.add(new THREE.HemisphereLight("#ffe2c4","#55423e",2.25));
  const key=new THREE.DirectionalLight("#fff0d7",3.35);key.position.set(-5,9,8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-11;key.shadow.camera.right=11;key.shadow.camera.top=11;key.shadow.camera.bottom=-11;scene.add(key);
  const rim=new THREE.PointLight("#8abed1",22,18);rim.position.set(5,4,-2);scene.add(rim);
  const warm=new THREE.PointLight("#ff9a63",28,16);warm.position.set(-6,3,2);scene.add(warm);
  let arenaRoot=makeArena(scene,"neon");
  const fighters=[makeFighter("ember"),makeFighter("coil")];fighters.forEach(f=>scene.add(f));
  const effects=[];
  function resize(){
    const w=Math.max(1,container.clientWidth),h=Math.max(1,container.clientHeight);
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
    const pixelRatio=renderer.getPixelRatio();
    fighterCanvas.width=Math.max(1,Math.round(w*pixelRatio));fighterCanvas.height=Math.max(1,Math.round(h*pixelRatio));
  }
  const observer=new ResizeObserver(resize);observer.observe(container);resize();
  function setArena(type){
    scene.remove(arenaRoot);arenaRoot=makeArena(scene,type);
  }
  function setFighters(a,b){
    for(const f of fighters)scene.remove(f);
    fighters[0]=makeFighter(a);fighters[1]=makeFighter(b);
    fighters.forEach(f=>scene.add(f));
  }
  function burst(x,color,id){
    const group=new THREE.Group();scene.add(group);
    group.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.31,1),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.96})));
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.58,.045,8,48),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9}));ring.rotation.x=Math.PI/2;group.add(ring);
    const count=id==="meteor"?12:8;
    for(let n=0;n<count;n++){
      const angle=n*Math.PI*2/count;
      const shard=id==="ember"||id==="meteor"?new THREE.Mesh(new THREE.ConeGeometry(id==="meteor"?.055:.075,.62,6),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.95})):id==="glyph"?new THREE.Mesh(new THREE.BoxGeometry(.11,.46,.08),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9})):new THREE.Mesh(new THREE.TorusGeometry(.2,.025,6,22),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9}));
      shard.position.set(Math.cos(angle)*.55,Math.sin(angle)*.55,.08);shard.rotation.z=angle+(id==="tide"?Math.PI/4:0);
      if(id==="mirage"||id==="astral"){shard.rotation.y=angle;shard.scale.setScalar(.72+(n%3)*.2);}if(id==="dusk")shard.scale.set(1.55,.55,.7);if(id==="coil")shard.scale.set(.45,1.65,.55);group.add(shard);
    }
    if(id==="astral"||id==="mirage"||id==="tide")for(let n=0;n<2;n++){const orbit=new THREE.Mesh(new THREE.TorusGeometry(.78+n*.15,.018,6,42),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.72}));orbit.rotation.set(Math.PI/2+n*.65,n*.8,n*.45);group.add(orbit);}
    group.position.set(x,1.35,.1);effects.push({group,life:1.05,max:1.05});
  }
  let previous=[null,null],cameraShake=0;
  function impactBurst(x,y,color){
    const group=new THREE.Group();scene.add(group);
    const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.18,1),new THREE.MeshBasicMaterial({color,transparent:true,opacity:1}));
    group.add(core);
    for(let n=0;n<8;n++){
      const shard=new THREE.Mesh(new THREE.ConeGeometry(.035,.34,5),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.95}));
      shard.rotation.z=n*Math.PI/4;shard.position.set(Math.cos(n*Math.PI/4)*.28,Math.sin(n*Math.PI/4)*.28,0);group.add(shard);
    }
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.36,.035,7,28),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9}));
    group.add(ring);group.position.set(x,y,.3);effects.push({group,life:.24,max:.24});cameraShake=Math.max(cameraShake,.24);
  }
  const smooth=(a,b,x)=>{const q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q);};
  function render(state){
    const list=[state.player,state.cpu];
    fighterContext.setTransform(fighterCanvas.width/1100,0,0,fighterCanvas.height/520,0,0);
    fighterContext.clearRect(0,0,1100,520);
    for(let i=0;i<2;i++){
      const f=list[i],model=fighters[i],d=model.userData;
      model.position.set((f.x-550)/145,1.16+Math.max(0,f.y)/100,i===0?.35:-.35);
      model.rotation.y=f.facing>0?Math.PI*.28:-Math.PI*.28;
      const t=state.elapsed,move=Math.abs(f.vx)>.4,actionName=f.action||"idle";
      const gait={ember:13.6,mirage:10.8,coil:9.6,astral:11.7,tide:9.3,dusk:12.8,glyph:10.2,meteor:14.4}[d.id]||12;const style={ember:1.08,mirage:.88,coil:1.24,astral:.94,tide:.98,dusk:1.14,glyph:.82,meteor:1.28}[d.id]||1;
      const durations={special:1.05,grab:.48,uppercut:.48,sweep:.55,jumpPunch:.34,jumpKick:.4,kick:.34,heavy:.38,attack:.27,combo:.34,triple:.55,double:.42,cross:.4,launcher:.5,finisher:.58,"double-heavy":.5};
      const phase=Math.max(0,Math.min(1,1-(f.actionTime||0)/(durations[actionName]||.34)));
      // Three-beat animation: anticipation, committed strike, then visible recovery.
      const windup=1-smooth(.0,.28,phase);
      const extension=smooth(.18,.48,phase)*(1-smooth(.62,.94,phase));
      const recoil=smooth(.58,1,phase);
      const pulse=Math.sin(phase*Math.PI);
      const punch=["attack","heavy","combo","uppercut","jumpPunch","triple","double","cross","launcher","finisher"].includes(actionName);
      const kick=["kick","sweep","jumpKick","double-heavy"].includes(actionName);
      const running=move&&["run","idle"].includes(actionName);
      d.body.rotation.set(0,0,0);
      d.body.rotation.z=actionName==="sweep"?.48*extension:actionName==="knockdown"?.9:actionName==="hit"?-.2:0;
      d.body.rotation.x=actionName==="uppercut"?-.28*extension:actionName==="jumpPunch"||actionName==="jumpKick"?-.24:actionName==="kick"?.12*extension:0;
      d.body.rotation.y=punch?-.18*extension+ .12*recoil:kick?.12*extension:0;
      d.body.position.y=actionName==="knockdown"?.07:(f.y>0?0:Math.abs(Math.sin(t*9+i))*(running?.055:.018));
      d.body.scale.y=d.baseScale*(f.crouch?.72:1);d.body.position.z=f.crouch?.08:0;
      // The lead fist drives forward while the rear hand protects the face.
      const jab=actionName==="attack"||actionName==="combo";
      const power=actionName==="heavy"||actionName==="triple"||actionName==="finisher";
      const leadReach=(jab?1.15:power?1.55:1.32)*style;
      d.arms[0].rotation.x=punch?(actionName==="uppercut"?-2.25*extension-.35*windup:-leadReach*extension+.38*windup):actionName==="grab"?-.9*extension:actionName==="special"?-1.75*pulse:f.guard?-.95:running?Math.sin(t*gait+i)*.32:0;
      d.arms[1].rotation.x=punch?-.72+.28*extension:actionName==="grab"?-1.2*extension:actionName==="special"?-1.5*pulse:f.guard?-1.05:running?Math.sin(t*gait+i+Math.PI)*.32:0;
      d.arms[0].rotation.z=actionName==="grab"?.42*extension:power?-.18*extension:0;
      d.arms[1].rotation.z=f.guard?.18:0;
      d.forearms[0].rotation.x=punch?-.25*extension:0;d.forearms[1].rotation.x=f.guard?-.35:0;
      // Kicks chamber the knee, snap the lower leg out, then retract; sweeps stay low.
      const highKick=actionName==="kick"||actionName==="jumpKick"||actionName==="double-heavy";
      d.legs[0].rotation.set(0,0,0);d.legs[1].rotation.set(0,0,0);
      d.legs[0].rotation.x=actionName==="sweep"?1.45*extension:highKick?-1.65*extension+.35*windup:running?Math.sin(t*gait+i)*.48:0;
      d.legs[1].rotation.x=actionName==="sweep"?-.72*extension:highKick?.28*extension:running?Math.sin(t*gait+i+Math.PI)*.48:0;
      d.legs[0].rotation.z=highKick?-.18*extension:0;
      d.legs[1].rotation.z=actionName==="sweep"?.28*extension:0;
      if(actionName==="jumpPunch"||actionName==="jumpKick"){d.body.position.y+=.16;d.legs[1].rotation.x=.55;}
      if(actionName==="special"){d.body.rotation.z=-.12*pulse;d.arms[0].rotation.x=-1.8*pulse;d.arms[1].rotation.x=-1.8*pulse;}
      if(actionName==="hit"){d.body.rotation.z=-.24*pulse;d.head.rotation.z=.16*pulse;}
      else if(actionName==="knockdown"){d.body.rotation.z=.9;d.head.rotation.z=-.22;}
      else d.head.rotation.z=actionName==="special"?.12*pulse:actionName==="uppercut"?-.12*extension:0;
      // Readable facial acting follows the move's anticipation and impact.
      const fierce=punch||kick||actionName==="special";
      const hurt=actionName==="hit"||actionName==="knockdown";
      d.brows[0].rotation.z=fierce?.38:hurt?-.18:.1;d.brows[1].rotation.z=fierce?-.38:hurt?.18:-.1;
      d.eyes.forEach(eye=>{eye.scale.y=f.guard?.48:hurt?.82:.68;});
      d.mouth.scale.y=actionName==="special"?.9:hurt?.58:f.guard?.12:fierce?.32:.2;
      d.mouthLine.visible=![ "special","hit","knockdown" ].includes(actionName);
      d.aura.material.opacity=actionName==="special"?.24:.055;d.aura.scale.setScalar(actionName==="special"?1.38+Math.sin(t*18)*.12:1.18);
      const motionRate={ember:1.1,mirage:.94,coil:1.2,astral:.96,tide:1.02,dusk:1.14,glyph:.92,meteor:1.18}[d.id]||1;
      const spriteSize={ember:1.03,mirage:.96,coil:1.08,astral:.98,tide:.96,dusk:1.1,glyph:.95,meteor:1.04}[d.id]||1;
      const spriteActor={...f,x:550+(f.x-550)*.86,actionTime:Math.max(0,f.actionTime/motionRate),renderWidth:220*spriteSize,renderHeight:320*spriteSize};
      const spriteShown=actorAtlas.draw(fighterContext,spriteActor,t*motionRate);
      model.visible=!spriteShown;
      if(actionName==="special"&&previous[i]!=="special")burst(model.position.x+(f.facing>0?.9:-.9),d.accent,d.id);
      if((actionName==="hit"||actionName==="knockdown")&&previous[i]!==actionName)impactBurst(model.position.x,model.position.y+1.1,d.accent);
      previous[i]=actionName;
    }
    for(let i=effects.length-1;i>=0;i--){const e=effects[i];e.life-=1/60;const progress=1-Math.max(0,e.life/e.max),fade=Math.max(0,Math.min(1,e.life/e.max*1.6));e.group.scale.setScalar(.7+progress*1.4);e.group.rotation.y+=.028;e.group.children.forEach(c=>{if(c.material?.transparent)c.material.opacity=fade;});if(e.life<=0){scene.remove(e.group);e.group.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});effects.splice(i,1);}}
    scene.children.forEach(o=>{if(o.userData?.floatOffset!==undefined)o.position.y=.6+(Math.sin(state.elapsed*1.2+o.userData.floatOffset)+1)*.35;});
    cameraShake=Math.max(0,cameraShake-.025);
    camera.position.x+=(((state.player.x+state.cpu.x)/2-550)/145-camera.position.x)*.08;
    const cinematic=list.some(f=>f.action==="special");
    const actionCam=list.some(f=>["heavy","uppercut","sweep","finisher","launcher"].includes(f.action));
    camera.position.z+=((cinematic?7.4:actionCam?8:8.8)-camera.position.z)*.12;
    camera.position.y+=(3.2+(Math.random()-.5)*cameraShake-camera.position.y)*.18;
    camera.lookAt(0,1.25,0);renderer.render(scene,camera);
  }
  return {
    setArena, setFighters, render,
    dispose(){observer.disconnect();renderer.dispose();container.removeChild(renderer.domElement);container.removeChild(fighterCanvas);}
  };
}
