import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";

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
const MOTION_PROFILES = {
  ember:{gait:14.2,strike:1.18,kick:1.12,air:.2,runLean:-.12,idleSway:.018,turn:.18},
  mirage:{gait:10.4,strike:.91,kick:.94,air:.16,runLean:.1,idleSway:.065,turn:.3},
  coil:{gait:8.6,strike:1.38,kick:.88,air:.1,runLean:-.07,idleSway:.012,turn:.08},
  astral:{gait:10.1,strike:1.02,kick:.98,air:.34,runLean:-.02,idleSway:.042,turn:.22},
  tide:{gait:9.2,strike:.96,kick:1.22,air:.2,runLean:.03,idleSway:.075,turn:.27},
  dusk:{gait:8.8,strike:1.42,kick:1.24,air:.12,runLean:-.16,idleSway:.015,turn:.12},
  glyph:{gait:10.2,strike:.88,kick:.92,air:.13,runLean:0,idleSway:.025,turn:.1},
  meteor:{gait:15.3,strike:1.2,kick:1.36,air:.3,runLean:-.2,idleSway:.035,turn:.32}
};

const hex = (v) => new THREE.Color(v);
const toonGradient=(()=>{
  const data=new Uint8Array([32,34,42,255,72,76,92,255,118,124,144,255,166,174,194,255,214,222,238,255,255,255,255,255]);
  const texture=new THREE.DataTexture(data,6,1,THREE.RGBAFormat);
  texture.magFilter=THREE.NearestFilter;texture.minFilter=THREE.NearestFilter;texture.generateMipmaps=false;texture.needsUpdate=true;
  return texture;
})();
const auraGlowTexture=(()=>{
  const canvas=document.createElement("canvas");canvas.width=canvas.height=256;
  const context=canvas.getContext("2d"),glow=context.createRadialGradient(128,128,4,128,128,126);
  glow.addColorStop(0,"rgba(255,255,255,.78)");glow.addColorStop(.28,"rgba(255,255,255,.42)");glow.addColorStop(1,"rgba(255,255,255,0)");
  context.fillStyle=glow;context.fillRect(0,0,256,256);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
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
  const torsoShape=new THREE.Shape();
  torsoShape.moveTo(-.31,.42);torsoShape.quadraticCurveTo(-.37,.37,-.36,.22);torsoShape.lineTo(-.27,-.27);torsoShape.quadraticCurveTo(0,-.36,.27,-.27);torsoShape.lineTo(.36,.22);torsoShape.quadraticCurveTo(.37,.37,.31,.42);torsoShape.quadraticCurveTo(0,.52,-.31,.42);
  const torso=mesh(new THREE.ExtrudeGeometry(torsoShape,{depth:.24,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.035,bevelThickness:.035,curveSegments:10}),cloth,body,0,-.15,-.13);
  torso.scale.set(meta.shoulder,1,.78);
  mesh(new THREE.CylinderGeometry(.12,.145,.22,14),skin,body,0,.51,.015);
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
  const head=new THREE.Group();head.position.set(0,.83,.015);head.scale.setScalar(.72);body.add(head);
  const faceShape=new THREE.Shape();
  faceShape.moveTo(-.22,.18);faceShape.bezierCurveTo(-.25,.03,-.18,-.2,0,-.3);faceShape.bezierCurveTo(.18,-.2,.25,.03,.22,.18);faceShape.bezierCurveTo(.18,.31,.09,.35,0,.35);faceShape.bezierCurveTo(-.09,.35,-.18,.31,-.22,.18);
  const faceGeometry=new THREE.ExtrudeGeometry(faceShape,{depth:.14,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.016,bevelThickness:.018,curveSegments:12});
  const face=mesh(faceGeometry,skin,head,0,0,-.085);
  mesh(new THREE.SphereGeometry(.032,12,10),skin,head,0,-.055,.105);
  const eyes=[],brows=[];
  const eyeWhite=mat("#fffaf1"), eyeDark=mat("#182033"), eyeHighlight=mat("#ffffff");
  for(const side of [-1,1]){
    const eye=mesh(new THREE.SphereGeometry(.078,22,18),eyeWhite,head,side*.098,.055,.092);eye.scale.set(1.28,.82,.54);eyes.push(eye);
    mesh(new THREE.SphereGeometry(.052,20,16),mat(p.accent),head,side*.098,.053,.139).scale.set(.84,1.08,.56);
    mesh(new THREE.SphereGeometry(.027,16,14),eyeDark,head,side*.098,.053,.164).scale.set(.9,1.08,.56);
    mesh(new THREE.SphereGeometry(.015,12,10),eyeHighlight,head,side*.083,.071,.18);
    const brow=mesh(new THREE.BoxGeometry(.15,.028,.025),hair,head,side*.098,.15,.115);brow.rotation.z=side*.19;brows.push(brow);
    mesh(new THREE.SphereGeometry(.045,14,10),skin,head,side*.22,-.025,.01).scale.set(.62,.82,.55);
  }
  const mouth=mesh(new THREE.SphereGeometry(.048,14,10),dark,head,0,-.16,.106);mouth.scale.set(.78,.2,.38);
  const mouthLine=mesh(new THREE.BoxGeometry(.1,.014,.02),mat("#713f45"),head,0,-.156,.129);
  const nose=mesh(new THREE.SphereGeometry(.025,12,10),skin,head,0,-.045,.12);nose.scale.set(.8,1,.72);
  // A continuous crown and shaped locks keep each anime silhouette readable in motion.
  mesh(new THREE.SphereGeometry(.27,24,18),hair,head,0,.15,-.025).scale.set(1.02,.61,.94);
  // Signature hair silhouettes are original and deliberately varied.
  if(p.hairStyle==="crest"||p.hairStyle==="spikes"){
    const count=p.hairStyle==="crest"?7:9;
    for(let i=0;i<count;i++){
      const a=(i/(count-1))*Math.PI*.94+Math.PI*.03;
      const spike=mesh(new THREE.ConeGeometry(.105+(i%2)*.025,.38+(i%3)*.07,9),hair,head,Math.cos(a)*.19,.22+Math.sin(a)*.12,.015);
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
  const scheme=type==="temple"
    ? {floor:"#3f5f58",glow:"#83d8bd",ink:"#153038",gold:"#d9c394",wall:["#121c2a","#385852"]}
    : type==="dojo"
      ? {floor:"#542b3a",glow:"#ff8d73",ink:"#271524",gold:"#e9b96c",wall:["#25152b","#833b45"]}
      : {floor:"#433144",glow:"#74d8ec",ink:"#171526",gold:"#e4bd7d",wall:["#171526","#642b45"]};
  const platform=mesh(new THREE.CylinderGeometry(9.6,9.9,.44,64),mat(scheme.ink,.72,.18),group,0,-.24,0);
  const floorCanvas=document.createElement("canvas");floorCanvas.width=1024;floorCanvas.height=1024;
  const fc=floorCanvas.getContext("2d");const floorGradient=fc.createRadialGradient(512,512,30,512,512,510);
  floorGradient.addColorStop(0,scheme.floor);floorGradient.addColorStop(.72,scheme.floor);floorGradient.addColorStop(1,scheme.ink);
  fc.fillStyle=floorGradient;fc.fillRect(0,0,1024,1024);fc.translate(512,512);
  fc.strokeStyle=`${scheme.gold}88`;fc.lineWidth=3;
  for(const radius of [165,320,468]){fc.beginPath();fc.arc(0,0,radius,0,Math.PI*2);fc.stroke();}
  for(let a=0;a<Math.PI*2;a+=Math.PI/12){fc.save();fc.rotate(a);fc.beginPath();fc.moveTo(0,70);fc.lineTo(0,468);fc.stroke();fc.restore();}
  fc.fillStyle=`${scheme.glow}24`;fc.beginPath();fc.arc(0,0,150,0,Math.PI*2);fc.fill();
  fc.lineWidth=5;fc.strokeStyle=`${scheme.gold}cc`;fc.beginPath();fc.arc(0,0,92,0,Math.PI*2);fc.stroke();
  fc.beginPath();fc.moveTo(0,-70);fc.lineTo(18,-18);fc.lineTo(70,0);fc.lineTo(18,18);fc.lineTo(0,70);fc.lineTo(-18,18);fc.lineTo(-70,0);fc.lineTo(-18,-18);fc.closePath();fc.stroke();
  const floorTexture=new THREE.CanvasTexture(floorCanvas);floorTexture.colorSpace=THREE.SRGBColorSpace;
  const floor=new THREE.Mesh(new THREE.CircleGeometry(9.55,96),new THREE.MeshStandardMaterial({map:floorTexture,roughness:.78,metalness:.08}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-.012;floor.receiveShadow=true;group.add(floor);
  for(const [radius,tube,color] of [[7.15,.045,scheme.gold],[5.95,.023,scheme.glow],[3.4,.022,scheme.gold],[1.1,.04,scheme.glow]]){
    const line=mesh(new THREE.TorusGeometry(radius,tube,8,96),mat(color,.4,.32,color),group,0,.018,0);line.rotation.x=Math.PI/2;
  }
  // A designed championship hall replaces the floating towers and toy crowd.
  const wallCanvas=document.createElement("canvas");wallCanvas.width=1536;wallCanvas.height=600;
  const wc=wallCanvas.getContext("2d");const wallGradient=wc.createLinearGradient(0,0,0,600);
  wallGradient.addColorStop(0,scheme.wall[0]);wallGradient.addColorStop(.58,scheme.wall[1]);wallGradient.addColorStop(1,scheme.ink);
  wc.fillStyle=wallGradient;wc.fillRect(0,0,1536,600);
  const halo=wc.createRadialGradient(768,285,30,768,285,560);halo.addColorStop(0,`${scheme.glow}55`);halo.addColorStop(1,`${scheme.glow}00`);wc.fillStyle=halo;wc.fillRect(0,0,1536,600);
  for(let i=0;i<17;i++){const x=20+i*94;wc.fillStyle=i%2?"#ffffff08":"#00000016";wc.fillRect(x,0,46,600);}
  // Parliament-like domed chamber, with real depth provided by the matching columns below.
  wc.fillStyle="#10131dbb";wc.beginPath();wc.moveTo(100,480);wc.lineTo(100,310);wc.lineTo(330,310);wc.lineTo(330,265);wc.quadraticCurveTo(768,-35,1206,265);wc.lineTo(1206,310);wc.lineTo(1436,310);wc.lineTo(1436,480);wc.closePath();wc.fill();
  wc.fillStyle=`${scheme.gold}55`;wc.beginPath();wc.moveTo(330,265);wc.quadraticCurveTo(768,-35,1206,265);wc.lineTo(1180,280);wc.quadraticCurveTo(768,18,356,280);wc.closePath();wc.fill();
  for(let i=0;i<13;i++){const x=170+i*100;wc.fillStyle=i%2?"#edc98b36":"#ffdfa052";wc.fillRect(x,315,26,165);wc.fillStyle="#0a101ce0";wc.fillRect(x+7,330,12,80);}
  for(let i=0;i<12;i++){const x=90+i*124;wc.fillStyle=`${scheme.gold}${i%2?"45":"72"}`;wc.fillRect(x,488,68,7);}
  wc.strokeStyle=`${scheme.glow}77`;wc.lineWidth=3;wc.beginPath();wc.moveTo(0,500);wc.lineTo(1536,500);wc.stroke();
  wc.textAlign="center";wc.fillStyle="#f8dfae";wc.font="700 31px Georgia,serif";wc.letterSpacing="8px";wc.fillText(type==="temple"?"THE JADE SANCTUM":type==="dojo"?"THE RED GATE DOJO":"CHAMPIONS' ASSEMBLY",768,92);
  wc.fillStyle=`${scheme.glow}bb`;wc.font="500 13px sans-serif";wc.letterSpacing="6px";wc.fillText("LEGENDS ARE MADE IN THE ARENA",768,121);
  const wallTexture=new THREE.CanvasTexture(wallCanvas);wallTexture.colorSpace=THREE.SRGBColorSpace;
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(20,7.8),new THREE.MeshBasicMaterial({map:wallTexture,toneMapped:false}));
  wall.position.set(0,3.55,-7);group.add(wall);
  const pillarMat=mat(type==="temple"?"#a9a37d":type==="dojo"?"#a34a50":"#695273",.46,.18);
  const metal=mat(scheme.gold,.36,.58,scheme.glow);
  for(const x of [-7.3,-5.4,5.4,7.3]){
    const pillar=mesh(new THREE.CylinderGeometry(.18,.34,4.2,16),pillarMat,group,x,1.85,-5.8);
    mesh(new THREE.CylinderGeometry(.45,.4,.18,16),metal,group,x,3.98,-5.8);
    mesh(new THREE.CylinderGeometry(.4,.32,.16,16),metal,group,x,-.24,-5.8);
    const light=mesh(new THREE.BoxGeometry(.08,2.6,.08),mat(scheme.glow,.25,.18,scheme.glow),group,x,1.55,-5.53);light.material.emissiveIntensity=.7;
    pillar.castShadow=true;
  }
  // Tiered gallery rails and colored seat bands anchor the distant crowd area.
  for(let i=0;i<4;i++){
    const y=.28+i*.42,z=-4.25-i*.55;
    const bench=mesh(new THREE.BoxGeometry(15.1,.26,.52),mat(i%2?"#211d32":"#332338",.86,.08),group,0,y,z);
    bench.castShadow=false;
    const rail=mesh(new THREE.BoxGeometry(15.1,.035,.035),metal,group,0,y+.15,z+.22);rail.castShadow=false;
    for(let j=0;j<21;j++){
      const x=-7.1+j*.71;const lamp=mesh(new THREE.BoxGeometry(.08,.045,.055),mat(j%3===0?scheme.glow:scheme.gold,.3,.15,j%3===0?scheme.glow:scheme.gold),group,x,y+.17,z+.23);lamp.castShadow=false;
    }
  }
  for(let x=-6;x<=6;x+=3){
    const banner=mesh(new THREE.BoxGeometry(.62,1.72,.045),mat(x%2?"#33243d":"#502638",.76,.12),group,x,2.55,-6.72);
    const crest=mesh(new THREE.OctahedronGeometry(.2,1),mat(scheme.glow,.25,.22,scheme.glow),group,x,2.58,-6.66);crest.scale.set(.8,1.25,.4);
    banner.castShadow=false;
  }
  // Floating light shards add depth without heavy particle counts.
  for(let i=0;i<26;i++){
    const color=i%2?scheme.glow:scheme.gold;
    const shard=mesh(new THREE.OctahedronGeometry(.045+(i%3)*.025),mat(color,.3,.3,color),group,Math.sin(i*8)*7,.6+(i%6)*.55,-3.5-(i%5));
    shard.userData.floatOffset=i*.7;
  }
  return group;
}

export function createArena3D(container) {
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  renderer.domElement.className="arena-3d-canvas";renderer.domElement.setAttribute("aria-label","Three-dimensional fighting arena");
  container.style.position="relative";
  Object.assign(renderer.domElement.style,{position:"absolute",inset:"0",width:"100%",height:"100%",zIndex:"1",pointerEvents:"none"});
  container.append(renderer.domElement);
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
    const halo=new THREE.Mesh(new THREE.PlaneGeometry(2.5,3.05),new THREE.MeshBasicMaterial({map:auraGlowTexture,color,transparent:true,opacity:.74,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
    halo.position.z=-.36;group.add(halo);
    group.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.31,1),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.96})));
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.72,.035,8,56),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9}));group.add(ring);
    const groundRing=new THREE.Mesh(new THREE.TorusGeometry(.92,.025,7,52),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.75}));groundRing.rotation.x=Math.PI/2;groundRing.position.y=-1.22;group.add(groundRing);
    const count=id==="meteor"?12:8;
    for(let n=0;n<count;n++){
      const angle=n*Math.PI*2/count;
      const shard=id==="ember"||id==="meteor"?new THREE.Mesh(new THREE.ConeGeometry(id==="meteor"?.055:.075,.62,6),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.95})):id==="glyph"?new THREE.Mesh(new THREE.BoxGeometry(.11,.46,.08),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9})):new THREE.Mesh(new THREE.TorusGeometry(.2,.025,6,22),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9}));
      shard.position.set(Math.cos(angle)*.68,Math.sin(angle)*.68,.08);shard.rotation.z=angle+(id==="tide"?Math.PI/4:0);
      if(id==="mirage"||id==="astral"){shard.rotation.y=angle;shard.scale.setScalar(.72+(n%3)*.2);}if(id==="dusk")shard.scale.set(1.55,.55,.7);if(id==="coil")shard.scale.set(.45,1.65,.55);group.add(shard);
    }
    if(id==="astral"||id==="mirage"||id==="tide")for(let n=0;n<2;n++){const orbit=new THREE.Mesh(new THREE.TorusGeometry(.78+n*.15,.018,6,42),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.72}));orbit.rotation.set(Math.PI/2+n*.65,n*.8,n*.45);group.add(orbit);}
    group.position.set(x,1.4,.1);effects.push({group,life:1.05,max:1.05});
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
    for(let i=0;i<2;i++){
      const f=list[i],model=fighters[i],d=model.userData;
      model.position.set((f.x-550)/145,1.16+Math.max(0,f.y)/100,i===0?.35:-.35);
      model.rotation.y=f.facing>0?Math.PI*.22:-Math.PI*.22;
      const t=state.elapsed,move=Math.abs(f.vx)>.4,actionName=f.action||"idle";
      const profile=MOTION_PROFILES[d.id]||MOTION_PROFILES.ember,gait=profile.gait,style=profile.strike;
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
      d.body.rotation.z=actionName==="sweep"?.48*extension:actionName==="knockdown"?.9:actionName==="hit"?-.2:running?profile.runLean:Math.sin(t*gait*.34+i)*profile.idleSway;
      d.body.rotation.x=actionName==="uppercut"?-.28*extension:actionName==="jumpPunch"||actionName==="jumpKick"?-.24:actionName==="kick"?.12*extension:0;
      d.body.rotation.y=punch?-profile.turn*extension+ .12*recoil:kick?profile.turn*.55*extension:Math.sin(t*gait*.34+i)*profile.idleSway;
      d.body.position.y=actionName==="knockdown"?.07:(f.y>0?0:Math.abs(Math.sin(t*gait+i))*(running?.055:.018));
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
      d.legs[0].rotation.x=actionName==="sweep"?1.45*extension:highKick?-1.48*profile.kick*extension+.35*windup:running?Math.sin(t*gait+i)*.48:0;
      d.legs[1].rotation.x=actionName==="sweep"?-.72*extension:highKick?.28*extension:running?Math.sin(t*gait+i+Math.PI)*.48:0;
      d.legs[0].rotation.z=highKick?-.18*extension:0;
      d.legs[1].rotation.z=actionName==="sweep"?.28*extension:0;
      if(actionName==="jumpPunch"||actionName==="jumpKick"){d.body.position.y+=profile.air;d.legs[1].rotation.x=.55;}
      if(actionName==="special"){d.body.rotation.z=-.12*pulse;d.arms[0].rotation.x=-1.8*pulse;d.arms[1].rotation.x=-1.8*pulse;}
      if(actionName==="hit"){d.body.rotation.z=-.24*pulse;d.head.rotation.z=.16*pulse;}
      else if(actionName==="knockdown"){d.body.rotation.z=.9;d.head.rotation.z=-.22;}
      else d.head.rotation.z=actionName==="special"?.12*pulse:actionName==="uppercut"?-.12*extension:Math.sin(t*gait*.34+i)*profile.idleSway*.55;
      // Readable facial acting follows the move's anticipation and impact.
      const fierce=punch||kick||actionName==="special";
      const hurt=actionName==="hit"||actionName==="knockdown";
      d.brows[0].rotation.z=fierce?.38:hurt?-.18:.1;d.brows[1].rotation.z=fierce?-.38:hurt?.18:-.1;
      d.eyes.forEach(eye=>{eye.scale.y=f.guard?.48:hurt?.82:.68;});
      d.mouth.scale.y=actionName==="special"?.9:hurt?.58:f.guard?.12:fierce?.32:.2;
      d.mouthLine.visible=![ "special","hit","knockdown" ].includes(actionName);
      d.aura.material.opacity=actionName==="special"?.24:.055;d.aura.scale.setScalar(actionName==="special"?1.38+Math.sin(t*18)*.12:1.18);
      model.visible=true;
      if(actionName==="special"&&previous[i]!=="special")burst(model.position.x+(f.facing>0?.9:-.9),d.accent,d.id);
      if((actionName==="hit"||actionName==="knockdown")&&previous[i]!==actionName)impactBurst(model.position.x,model.position.y+1.1,d.accent);
      previous[i]=actionName;
    }
    for(let i=effects.length-1;i>=0;i--){const e=effects[i];e.life-=1/60;const progress=1-Math.max(0,e.life/e.max),fade=Math.max(0,Math.min(1,e.life/e.max*1.6));e.group.scale.setScalar(.7+progress*1.4);e.group.rotation.y+=.028;e.group.children.forEach(c=>{if(c.material?.transparent)c.material.opacity=fade;});if(e.life<=0){scene.remove(e.group);e.group.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});effects.splice(i,1);}}
    scene.children.forEach(o=>{if(o.userData?.floatOffset!==undefined)o.position.y=.6+(Math.sin(state.elapsed*1.2+o.userData.floatOffset)+1)*.35;});
    cameraShake=Math.max(0,cameraShake-.025);
    const focusX=((state.player.x+state.cpu.x)/2-550)/145;
    camera.position.x+=(focusX-camera.position.x)*.08;
    const cinematic=list.some(f=>f.action==="special");
    const actionCam=list.some(f=>["heavy","uppercut","sweep","finisher","launcher"].includes(f.action));
    camera.position.z+=((cinematic?7.4:actionCam?8:8.8)-camera.position.z)*.12;
    camera.position.y+=(3.2+(Math.random()-.5)*cameraShake-camera.position.y)*.18;
    camera.lookAt(focusX,1.25,0);renderer.render(scene,camera);
  }
  return {
    setArena, setFighters, render,
    dispose(){observer.disconnect();renderer.dispose();container.removeChild(renderer.domElement);}
  };
}

