(()=>{ 'use strict';
const stage=document.getElementById('g3Stage'); if(!stage) return;
const feed=document.getElementById('g3Feed'),scoreEl=document.getElementById('g3Score'),tray=document.getElementById('g3Tray');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function dica(t,tipo){try{window.dispatchEvent(new CustomEvent('professor:dica',{detail:{texto:String(t).replace(/<[^>]+>/g,''),tipo:tipo||'dica'}}))}catch(e){}}
function say(html,tipo){feed.innerHTML=html;dica(html,tipo);}
if(typeof THREE==='undefined'){fallback();return;}
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch(e){fallback();return;}
function fallback(){const f=document.getElementById('g3Fallback');if(f)f.style.display='block';}
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x05090f,14,26);
const camera=new THREE.PerspectiveCamera(42,1,.1,100);
scene.add(new THREE.AmbientLight(0xbfd9ff,.75));
const key=new THREE.DirectionalLight(0xffffff,1.15);key.position.set(5,8,6);key.castShadow=true;scene.add(key);
const fill=new THREE.PointLight(0x22d3ee,.7,14);fill.position.set(-4,4,5);scene.add(fill);
const rgbLight=new THREE.PointLight(0xff00cc,0,10);rgbLight.position.set(0,2.6,1.6);scene.add(rgbLight);
const floor=new THREE.Mesh(new THREE.CircleGeometry(6,48),new THREE.MeshStandardMaterial({color:0x0a1420,roughness:.35,metalness:.25}));
floor.rotation.x=-Math.PI/2;floor.position.y=-.02;floor.receiveShadow=true;scene.add(floor);
const texLoader=new THREE.TextureLoader();
function tex(p){const t=texLoader.load(p);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t;}
const white=new THREE.MeshStandardMaterial({color:0xf2f5f7,roughness:.38,metalness:.18});
const dark=new THREE.MeshStandardMaterial({color:0x151b23,roughness:.55,metalness:.35});
const glass=new THREE.MeshPhysicalMaterial({color:0xbfe9ff,transparent:true,opacity:.16,roughness:.06,metalness:0,side:THREE.DoubleSide,depthWrite:false});
function box(w,h,d,mat,x,y,z,parent){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;(parent||scene).add(m);return m;}
function texBox(w,h,d,img,x,y,z,face){const t=tex(img);const side=new THREE.MeshStandardMaterial({color:0x1a222d,roughness:.5,metalness:.3});
 const front=new THREE.MeshStandardMaterial({map:t,roughness:.42,metalness:.22});
 const mats=[side,side,side,side,front,side]; if(face==='top')mats=[side,side,front,side,side,side];
 if(face==='back')mats=[side,side,side,side,side,front];
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mats);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
/* ===== gabinete aquário branco: x trás(-)..frente(+), y cima, z fundo(-)..vidro lateral(+) ===== */
const W=4.3,H=4.7,D=2.15;
const caseG=new THREE.Group();scene.add(caseG);
// bandeja placa-mãe + fundo
box(W-.15,H-.25,.08,new THREE.MeshStandardMaterial({color:0xe8edf1,roughness:.5,metalness:.15}),0,H/2,-D/2+.12,caseG);
// cobertura fonte (shroud)
box(W-.3,1.05,D-.25,white,0,.55,0,caseG);
// topo, base, frente sólida parcial, traseira
box(W,.1,D,white,0,H,0,caseG);box(W,.12,D,white,0,.02,0,caseG);
box(.1,H,.55,white,W/2,H/2,-D/2+.28,caseG); // coluna frontal sólida (lado fundo)
box(.08,H,D,white,-W/2,H/2,0,caseG); // traseira
// vidros lateral + frontal
const glassSide=box(W-.25,H-.35,.035,glass,0,H/2,D/2,caseG);glassSide.castShadow=false;
const glassFront=box(.035,H-.35,D-.6,glass,W/2,H/2,.28,caseG);glassFront.castShadow=false;
// molduras brancas
[[0,H,D/2,W,.12,.1],[0,.08,D/2,W,.14,.1],[-W/2,H/2,D/2,.12,H,.1],[W/2,H/2,D/2,.12,H,.1],[W/2,H,0,.1,.12,D],[W/2,.08,0,.1,.14,D]].forEach(a=>box(a[3],a[4],a[5],white,a[0],a[1],a[2],caseG));
// pés
[[-1.8,-.8],[1.8,-.8],[-1.8,.8],[1.8,.8]].forEach(p=>box(.45,.14,.35,dark,p[0],-.06,p[1],caseG));
// topo: power, USB, áudio (como na foto)
const powerBtn=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.05,28),new THREE.MeshStandardMaterial({color:0x222a34,emissive:0x2563eb,emissiveIntensity:.35,roughness:.3}));
powerBtn.position.set(1.75,H+.06,.72);caseG.add(powerBtn);
[[1.35,.72],[1.05,.72]].forEach(p=>box(.26,.04,.12,dark,p[0],H+.055,p[1],caseG));
[.45,.18].forEach(z=>{const j=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.04,18),dark);j.position.set(1.72,H+.055,z);caseG.add(j);});
// grelha topo
for(let i=0;i<9;i++)box(2.6,.025,.07,dark,-.45,H+.055,-.75+i*.17,caseG);
// traseira: I/O placa-mãe, slots PCIe, fonte+chave, grelha fan
box(.06,1.25,.62,new THREE.MeshStandardMaterial({color:0xc7ced6,metalness:.7,roughness:.3}),-W/2-.02,3.55,-.62,caseG);
const portCols=[0x111827,0x2563eb,0x111827,0x16a34a,0xdc2626,0x111827];
portCols.forEach((c,i)=>box(.05,.16,.2,new THREE.MeshStandardMaterial({color:c,roughness:.4}),-W/2-.06,4.02-i*.2,-.62,caseG));
for(let i=0;i<5;i++)box(.05,.13,1.25,new THREE.MeshStandardMaterial({color:i===1?0xf43f5e:0xd7dde5,metalness:.55,roughness:.35}),-W/2-.03,2.15-i*.24,-.05,caseG);
box(.06,.95,1.35,dark,-W/2-.02,.62,-.1,caseG);
box(.05,.22,.3,dark,-W/2-.07,.88,.32,caseG); // chave fonte
box(.05,.3,.34,dark,-W/2-.07,.5,.32,caseG); // tomada
const rearGrill=new THREE.Mesh(new THREE.TorusGeometry(.42,.035,10,40),white);rearGrill.position.set(-W/2-.04,3.55,.48);rearGrill.rotation.y=Math.PI/2;caseG.add(rearGrill);
/* ===== peças ===== */
const fans=[];
function makeFan(r){const g=new THREE.Group();
 const ring=new THREE.Mesh(new THREE.TorusGeometry(r,r*.13,12,42),new THREE.MeshStandardMaterial({color:0xf4f7fa,roughness:.35,emissive:0x111111}));
 g.add(ring);
 const disc=new THREE.Mesh(new THREE.CircleGeometry(r*.96,40),new THREE.MeshStandardMaterial({map:tex('img/fan-real.png'),transparent:true,side:THREE.DoubleSide,emissive:0x222222,emissiveIntensity:.25}));
 g.add(disc);fans.push(disc);return g;}
const parts={};
function reg(id,group,order,need,label,ok){group.visible=false;scene.add(group);parts[id]={id,group,order,need,label,ok,done:false,home:group.position.clone()};}
// placa-mãe vertical
let g=new THREE.Group();const board=texBox(3.25,3.05,.09,'img/placa-mae-real.jpg',0,0,0);scene.remove(board);g.add(board);g.position.set(-.32,2.72,-.82);reg('placa',g,1,[],'Placa-mãe','Placa-mãe nos espaçadores, I/O alinhado na traseira. Sem espaçador, curto na certa.');
// CPU
g=new THREE.Group();const cpu=texBox(.62,.62,.09,'img/cpu-amd.jpg',0,0,0);scene.remove(cpu);g.add(cpu);g.position.set(-1.02,3.62,-.72);reg('cpu',g,2,['placa'],'CPU Ryzen','CPU no socket, triângulo com triângulo, alavanca travada sem forçar.');
// cooler torre
g=new THREE.Group();const cooler=texBox(.98,1.42,.95,'img/cooler-real.jpg',0,0,0);scene.remove(cooler);g.add(cooler);
const cf=makeFan(.42);cf.position.set(0,0,.5);g.add(cf);g.position.set(-1.02,3.62,-.18);reg('cooler',g,3,['cpu'],'Cooler torre','Pasta térmica, cooler parafusado em X, fan soprando pra traseira.');
// RAM vertical x2
g=new THREE.Group();[-.14,.14].forEach(dx=>{const r=texBox(.13,1.55,.62,'img/ram-real.jpg',dx,0,0);scene.remove(r);g.add(r);});g.position.set(.48,3.55,-.62);reg('ram',g,4,['placa'],'RAM 2×16GB','RAM nos slots A2+B2, clique dos dois lados: dual channel.');
// GPU horizontal
g=new THREE.Group();const gpu=texBox(2.65,.58,1.08,'img/gpu-real.jpg',0,0,0,'top');scene.remove(gpu);g.add(gpu);
box(2.65,.5,.06,new THREE.MeshStandardMaterial({color:0xe8edf1,roughness:.35,metalness:.3}),0,-.02,.56,g);
g.position.set(-.35,1.78,-.18);reg('gpu',g,5,['placa'],'Placa de vídeo','GPU no PCIe x16 até a trava clicar, parafusada na traseira.');
// NVMe
g=new THREE.Group();const nv=texBox(.95,.3,.06,'img/nvme-real.jpg',0,0,0);scene.remove(nv);g.add(nv);g.position.set(-.55,2.45,-.72);reg('nvme',g,6,['placa'],'SSD NVMe','NVMe a 30 graus no M.2, abaixa e parafusa a ponta.');
// fonte atrás embaixo
g=new THREE.Group();const psu=texBox(1.75,1.0,1.65,'img/fonte-real.jpg',0,0,0);scene.remove(psu);g.add(psu);g.position.set(-1.12,.62,-.08);reg('fonte',g,7,[],'Fonte 650W','Fonte atrás embaixo, fan pra baixo, chave acessível na traseira.');
// SSD atrás da bandeja
g=new THREE.Group();const ssd=texBox(.75,1.05,.12,'img/ssd-real.jpg',0,0,0,'back');scene.remove(ssd);g.add(ssd);
const hd=texBox(.8,1.1,.16,'img/hd-real.jpg',.95,-.15,0,'back');scene.remove(hd);g.add(hd);
g.position.set(.75,2.9,-1.02);reg('ssd',g,8,['fonte'],'SSD + HD atrás','SSDs atrás da bandeja, como no teu PC: SATA dados + energia.');
// fans frente/lateral/topo/baixo
g=new THREE.Group();
[[1.92,3.55,.35,-Math.PI/2],[1.92,2.25,.35,-Math.PI/2]].forEach(p=>{const f=makeFan(.52);f.position.set(p[0],p[1],p[2]);f.rotation.y=p[3];g.add(f);});
[[-1.15,1.18,.45],[.65,1.18,.45]].forEach(p=>{const f=makeFan(.5);f.position.set(p[0],p[1],p[2]);f.rotation.x=-Math.PI/2;g.add(f);});
const tf=makeFan(.48);tf.position.set(-.6,4.58,0);tf.rotation.x=Math.PI/2;g.add(tf);
const bf=makeFan(.48);bf.position.set(-1.78,3.55,.48);bf.rotation.y=Math.PI/2;g.add(bf);
reg('fans',g,9,['placa'],'Fans RGB','Frente e baixo entra ar, topo e traseira sai. Fluxo certo, PC frio.');
// cabos
g=new THREE.Group();
function cable(points,color,r){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p[0],p[1],p[2])));
 const m=new THREE.Mesh(new THREE.TubeGeometry(curve,42,r||.045,8),new THREE.MeshStandardMaterial({color:color,roughness:.55}));m.castShadow=true;g.add(m);return m;}
cable([[-.6,.95,.25],[.9,1.15,.45],[1.18,3.3,.1],[1.05,3.75,-.55]],0xf8fafc,.07); // 24 pinos
cable([[-1.5,1.05,-.45],[-1.95,2.6,-.65],[-1.72,4.28,-.72]],0xf8fafc,.055); // EPS
cable([[-.4,.95,.45],[.65,1.3,.65],[.72,1.95,.28]],0xf8fafc,.055); // PCIe GPU
cable([[-.5,.8,-.7],[.35,1.7,-1.0],[.72,2.55,-1.05]],0x111827,.04); // SATA energia
cable([[.72,3.25,-1.0],[1.05,2.5,-.85],[1.02,2.05,-.7]],0x1f2937,.035); // SATA dados
cable([[-1.02,4.25,.25],[-.45,4.42,-.4],[-.1,4.28,-.7]],0x111827,.03); // CPU_FAN
reg('cabos',g,10,['fonte','gpu','ssd','fans'],'Cabos','24 pinos, EPS, PCIe da GPU, SATA e fans: cada cabo no conector certo. EPS não é PCIe!');
const orderList=Object.values(parts).sort((a,b)=>a.order-b.order);
/* ===== bandeja / estado ===== */
let done=0,errors=0,powered=false;const total=orderList.length;
const imgs={placa:'img/placa-mae-real.png',cpu:'img/cpu-amd.png',cooler:'img/cooler-real.png',ram:'img/ram-real.png',gpu:'img/gpu-real.png',nvme:'img/nvme-real.png',fonte:'img/fonte-real.png',ssd:'img/ssd-real.png',fans:'img/fan-real.png',cabos:'img/fonte-real.png'};
orderList.forEach(p=>{const b=document.createElement('button');b.className='g3-part';b.id='g3-'+p.id;
 b.innerHTML='<img src="'+imgs[p.id]+'" alt=""><span>'+p.label+'</span>';b.onclick=()=>install(p,b);tray.appendChild(b);});
function updateScore(){scoreEl.textContent=done+'/'+total+' peças'+(errors?' · '+errors+' erro'+(errors>1?'s':''):'');}
updateScore();
let animating=null;
function install(p,btn){
 if(p.done||animating)return;
 const missing=p.need.filter(n=>!parts[n].done);
 if(missing.length){errors++;updateScore();say('<b>Ainda não.</b> Antes de '+p.label+', instala: <b>'+missing.map(m=>parts[m].label).join(', ')+'</b>. Ordem de bancada evita retrabalho.','erro');return;}
 p.done=true;done++;btn.classList.add('done');updateScore();
 const grp=p.group;grp.visible=true;
 const home=p.home.clone();
 if(reduced){grp.position.copy(home);finishInstall(p);return;}
 const start=home.clone().add(new THREE.Vector3(1.6,1.5,3.4));grp.position.copy(start);grp.scale.setScalar(.55);grp.rotation.y=.7;
 animating={grp,start,home,t:0,p};
}
function finishInstall(p){say('<b>✓ '+p.label+' no lugar.</b> '+p.ok+(done===total?' Montagem completa: aperta <b>Ligar o PC</b>.':''),'acerto');}
/* ===== câmera / orbit ===== */
let theta=.72,phi=1.12,radius=10.5;const target=new THREE.Vector3(0,2.35,0);
let camAnim=null;
function applyCam(){camera.position.set(target.x+radius*Math.sin(phi)*Math.sin(theta),target.y+radius*Math.cos(phi),target.z+radius*Math.sin(phi)*Math.cos(theta));camera.lookAt(target);}
const views={
 lateral:{t:.72,p:1.12,r:10.5,nome:'Lateral de vidro: placa, GPU, cooler, RAM e fans, como olhar teu PC de frente.'},
 traseira:{t:-1.85,p:1.18,r:10,nome:'Traseira: I/O da placa-mãe, slots PCIe, fonte com chave e tomada. Vídeo vai na GPU, não na placa.'},
 topo:{t:.45,p:.38,r:10.5,nome:'Topo: botão power, USB e áudio, grelha de saída de ar quente.'},
 frente:{t:1.62,p:1.15,r:10,nome:'Frente de vidro: fans puxando ar frio pra dentro.'},
 trasaberta:{t:2.75,p:1.12,r:10.5,nome:'Traseira aberta: SSDs atrás da bandeja e cabos escondidos, igual ao teu gabinete.'},
 dentro:{t:.35,p:1.22,r:6.2,nome:'Dentro da placa-mãe: socket, slots RAM, PCIe x16, M.2 e conectores de perto.'}};
function goView(name,btn){const v=views[name];if(!v)return;
 document.querySelectorAll('.g3-views button').forEach(b=>b.classList.toggle('active',b===btn));
 say('<b>'+btn.textContent+'.</b> '+v.nome,'info');
 if(reduced){theta=v.t;phi=v.p;radius=v.r;applyCam();return;}
 camAnim={from:{t:theta,p:phi,r:radius},to:{t:v.t,p:v.p,r:v.r},k:0};}
document.querySelectorAll('.g3-views button').forEach(b=>b.onclick=()=>goView(b.dataset.view,b));
const el=renderer.domElement;let drag=null;const pointers=new Map();let pinch=0;
el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});drag={x:e.clientX,y:e.clientY};camAnim=null;});
el.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointers.size===2){const a=[...pointers.values()];const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);
  if(pinch)radius=Math.max(5.5,Math.min(15,radius*pinch/d));pinch=d;applyCam();return;}
 if(!drag)return;theta-=(e.clientX-drag.x)*.008;phi=Math.max(.18,Math.min(1.52,phi-(e.clientY-drag.y)*.006));drag={x:e.clientX,y:e.clientY};applyCam();});
['pointerup','pointercancel'].forEach(ev=>el.addEventListener(ev,e=>{pointers.delete(e.pointerId);drag=null;pinch=0;}));
el.addEventListener('wheel',e=>{e.preventDefault();radius=Math.max(5.5,Math.min(15,radius+e.deltaY*.01));applyCam();},{passive:false});
/* ===== ligar / desmontar ===== */
document.getElementById('g3Power').onclick=()=>{
 if(done<total){const next=orderList.find(p=>!p.done);say('<b>Não liga ainda.</b> Faltam '+(total-done)+' itens. Próximo: <b>'+next.label+'</b>. Na bancada, conferir antes de energizar.','erro');return;}
 powered=true;powerBtn.material.emissiveIntensity=2.2;
 feed.innerHTML='<b>⏻ POST OK.</b><div class="g3-post">CPU detectada ✓\nRAM 32GB dual channel ✓\nGPU Radeon ✓\nNVMe boot ✓\nFans girando · RGB aceso</div>';
 dica('POST OK. CPU, RAM, GPU e NVMe detectados. É assim que você confirma a montagem na entrevista.','acerto');};
document.getElementById('g3Reset').onclick=()=>{done=0;errors=0;powered=false;powerBtn.material.emissiveIntensity=.35;rgbLight.intensity=0;
 orderList.forEach(p=>{p.done=false;p.group.visible=false;document.getElementById('g3-'+p.id).classList.remove('done');});
 updateScore();say('<b>Desmontado.</b> Começa pela placa-mãe nos espaçadores, ou pela fonte atrás embaixo. Gira o gabinete pra ver todos os lados.','info');};
/* ===== loop / resize ===== */
function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();applyCam();
let visible=true;new IntersectionObserver(en=>visible=en[0].isIntersecting).observe(stage);
const clock=new THREE.Clock();let hue=0;
function loop(){requestAnimationFrame(loop);if(!visible)return;const dt=Math.min(clock.getDelta(),.05);const t=clock.elapsedTime;
 if(camAnim){camAnim.k=Math.min(1,camAnim.k+dt*1.6);const k=camAnim.k,e=1-Math.pow(1-k,3);
  theta=camAnim.from.t+(camAnim.to.t-camAnim.from.t)*e;phi=camAnim.from.p+(camAnim.to.p-camAnim.from.p)*e;radius=camAnim.from.r+(camAnim.to.r-camAnim.from.r)*e;applyCam();if(k>=1)camAnim=null;}
 if(animating){animating.t=Math.min(1,animating.t+dt*1.5);const k=animating.t,e=1-Math.pow(1-k,3);
  animating.grp.position.lerpVectors(animating.start,animating.home,e);animating.grp.position.y+=Math.sin(k*Math.PI)*.55;
  animating.grp.scale.setScalar(.55+.45*e);animating.grp.rotation.y=.7*(1-e);
  if(k>=1){animating.grp.position.copy(animating.home);animating.grp.scale.setScalar(1);animating.grp.rotation.y=0;const p=animating.p;animating=null;finishInstall(p);}}
 const spin=powered?14:(parts.fans.done||parts.cooler.done?2.2:0);
 if(spin&&!reduced)fans.forEach((f,i)=>{f.rotation.z-=dt*spin*(i%2?1:-1);});
 if(powered&&!reduced){hue=(hue+dt*.25)%1;rgbLight.color.setHSL(hue,1,.6);rgbLight.intensity=1.5+Math.sin(t*4)*.5;
  fans.forEach((f,i)=>f.material.emissive.setHSL((hue+i*.12)%1,.9,.32));}
 renderer.render(scene,camera);}
loop();
say('<b>Gabinete 3D igual ao teu:</b> aquário branco, vidro lateral e frontal, RGB. Gira com o dedo, troca a vista nos botões e toca nas peças pra montar dentro dele.','info');
})();
