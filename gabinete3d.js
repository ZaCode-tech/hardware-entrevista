(()=>{ 'use strict';
const stage=document.getElementById('g3Stage'); if(!stage) return;
const feed=document.getElementById('g3Feed'),scoreEl=document.getElementById('g3Score'),tray=document.getElementById('g3Tray'),stepsEl=document.getElementById('g3Steps');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function dica(t,tipo){try{window.dispatchEvent(new CustomEvent('professor:dica',{detail:{texto:String(t).replace(/<[^>]+>/g,''),tipo:tipo||'dica'}}))}catch(e){}}
function say(html,tipo){if(feed)feed.innerHTML=html;dica(html,tipo);}
/* Fallback: THREE/WebGL falhou -> foto + mensagem visível + bandeja montada (nunca palco/bandeja vazios) */
const FALLBACK_PARTS=[
 ['tampa','Abrir tampa','img/gabinete-real.png','Abre a tampa lateral pra acessar o interior do gabinete.'],
 ['placa','Placa-mãe','img/placa-mae-real.png','Placa-mãe nos espaçadores, I/O alinhado na traseira.'],
 ['cpu','Processador','img/cpu-amd.png','CPU no socket, triângulo com triângulo, sem forçar.'],
 ['pasta','Pasta térmica','img/cpu-amd.png','Uma gota no centro da CPU; o cooler espalha na pressão.'],
 ['aircooler','Air cooler','img/cooler-real.png','Torre parafusada em X, fan soprando pra traseira, cabo no CPU_FAN.'],
 ['watercooler','Water cooler','img/fan-real.png','Bloco na CPU, radiador no topo soprando pra fora.'],
 ['ram','RAM 2×16GB','img/ram-real.png','RAM nos slots A2+B2 até clicar: dual channel.'],
 ['gpu','Placa de vídeo','img/gpu-real.png','GPU no PCIe x16 até a trava clicar, parafusada na traseira.'],
 ['nvme','SSD NVMe','img/nvme-real.png','NVMe a 30 graus no M.2, abaixa e parafusa a ponta.'],
 ['ssd','SSD SATA','img/ssd-real.png','SSD SATA atrás da bandeja, depois SATA dados + energia.'],
 ['hd','HD 3,5"','img/hd-real.png','HD parafusado firme pra não vibrar.'],
 ['fonte','Fonte 650W','img/fonte-real.png','Fonte atrás embaixo, fan pra baixo, chave acessível.'],
 ['c24','Cabo 24 pinos','img/conectores.jpg','Energia principal da placa-mãe, até a trava clicar.'],
 ['ceps','Cabo EPS CPU','img/conectores.jpg','EPS 4+4 no topo da placa. EPS não é PCIe!'],
 ['cpcie','Cabo PCIe GPU','img/conectores.jpg','PCIe 6+2 na placa de vídeo até travar.'],
 ['csatae','SATA energia','img/conectores.jpg','Alimenta SSD e HD. Conector em L, só entra de um jeito.'],
 ['csatad','SATA dados','img/conectores.jpg','Liga SSD/HD na placa-mãe, sem dobrar forte.'],
 ['cfp','Front panel','img/conectores.jpg','Power SW, Reset e LEDs seguindo o manual da placa.'],
 ['ccpufan','Cabo CPU_FAN','img/conectores.jpg','Sem CPU_FAN a placa pode nem dar boot.'],
 ['fans','Fans / acessórios','img/fan-real.png','Frente e baixo entra ar; topo e traseira sai.'],
 ['fechar','Fechar tampa','img/gabinete-real.png','Fecha só depois de conferir peças e cabos.'],
 ['ligar','⏻ Ligar PC','img/fonte-real.png','Liga e confere o POST no monitor.']];
const FALLBACK_STEPS=['Abrir tampa','Placa-mãe','Processador','Pasta térmica','Cooler (air ou water)','RAM','Placa de vídeo','NVMe / SSD / HD','Fonte','Cabos','Fans / acessórios','Fechar tampa','Ligar'];
function esc(t){return String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function fallback(err){
 const msg=err&&err.message?err.message:String(err||'erro desconhecido');
 try{console.error('[gabinete3d] fallback:',err);}catch(e){}
 const f=document.getElementById('g3Fallback');
 if(f){f.style.display='block';f.style.zIndex='4';
  const img=f.querySelector('img');if(img&&!img.getAttribute('src'))img.src='img/gabinete-real.jpg';
  const p=f.querySelector('p');
  if(p)p.textContent='⚠️ O gabinete 3D não abriu neste navegador ('+msg+'). A foto acima é o gabinete de verdade e a bandeja abaixo continua montada: toca numa peça pra ouvir a explicação, ou usa a Montagem real logo abaixo.';
  else f.insertAdjacentHTML('beforeend','<p>⚠️ O gabinete 3D não abriu neste navegador ('+esc(msg)+'). A bandeja abaixo continua montada.</p>');}
 const hint=stage.querySelector('.g3-hint');if(hint)hint.style.display='none';
 if(scoreEl)scoreEl.textContent='3D indisponível';
 if(stepsEl&&!stepsEl.children.length)stepsEl.innerHTML=FALLBACK_STEPS.map((n,i)=>'<span class="g3-step">'+(i+1)+'. '+n+'</span>').join('');
 if(tray&&!tray.dataset.mounted){tray.innerHTML='';
  FALLBACK_PARTS.forEach(part=>{const b=document.createElement('button');b.className='g3-part';b.id='g3-'+part[0];
   b.innerHTML='<img src="'+part[2]+'" alt=""><span>'+esc(part[1])+'</span>';
   b.onclick=()=>say('<b>'+esc(part[1])+'.</b> '+esc(part[3])+' <i>(3D indisponível aqui: monta na Montagem real logo abaixo.)</i>','info');
   tray.appendChild(b);});
  tray.dataset.mounted='fallback';}
 document.querySelectorAll('.g3-views button').forEach(b=>{b.onclick=()=>say('<b>'+esc(b.textContent)+'.</b> As vistas 3D não abriram neste navegador, mas a foto do gabinete e a bandeja de peças estão aí. Usa a Montagem real logo abaixo pra montar de verdade.','info');});
 const power=document.getElementById('g3Power'),reset=document.getElementById('g3Reset');
 if(power)power.onclick=()=>say('<b>⏻ Sem 3D aqui.</b> Pra ligar e ver o POST, monta na Montagem real e confere no Monitor logo abaixo.','info');
 if(reset)reset.onclick=()=>say('<b>Nada pra desmontar no fallback.</b> A bandeja continua aí pra revisar peça por peça.','info');
 say('<b>⚠️ Erro ao abrir o gabinete 3D:</b> '+esc(msg)+'. Não ficou vazio: foto do gabinete no palco, bandeja de peças montada abaixo e a Montagem real continua funcionando.','erro');
}
function init(){
if(typeof THREE==='undefined')throw new Error('Three.js não carregou');
let renderer; try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch(e){throw new Error('WebGL não abriu: '+(e&&e.message?e.message:e));}
if(!renderer.getContext||!renderer.getContext())throw new Error('WebGL sem contexto neste navegador');
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback(new Error('contexto WebGL perdido'));});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
stage.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x05090f,11,22);
const camera=new THREE.PerspectiveCamera(42,1,.1,100);
scene.add(new THREE.HemisphereLight(0xdfeaff,0x1e293b,.5));scene.add(new THREE.AmbientLight(0xffffff,.14));
const key=new THREE.DirectionalLight(0xffffff,.85);key.position.set(4,8,7);key.castShadow=false;scene.add(key);
const interior=new THREE.PointLight(0xfff2df,.85,7);interior.position.set(.3,3.8,.55);scene.add(interior);
const interior2=new THREE.PointLight(0xdbeafe,.4,6);interior2.position.set(-1.4,1.6,.55);scene.add(interior2);
const fill=new THREE.PointLight(0x9fd8ff,.3,15);fill.position.set(-4,4,5);scene.add(fill);
const rgbLight=new THREE.PointLight(0xff00cc,0,11);rgbLight.position.set(0,2.6,1.8);scene.add(rgbLight);
const floor=new THREE.Mesh(new THREE.CircleGeometry(4.6,48),new THREE.MeshStandardMaterial({color:0x08111c,roughness:.5,metalness:.2}));
floor.rotation.x=-Math.PI/2;floor.position.y=-.02;floor.receiveShadow=true;scene.add(floor);
const texLoader=new THREE.TextureLoader();
function tex(p){const t=texLoader.load(p);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t;}
const white=new THREE.MeshStandardMaterial({color:0xb4bfc9,roughness:.55,metalness:.08});
const shroudMat=new THREE.MeshStandardMaterial({color:0x99a5b1,roughness:.65,metalness:.06});
const dark=new THREE.MeshStandardMaterial({color:0x151b23,roughness:.55,metalness:.35});
const glass=new THREE.MeshPhysicalMaterial({color:0xcfe4f2,transparent:true,opacity:.08,roughness:.08,metalness:0,clearcoat:.6,clearcoatRoughness:.25,side:THREE.FrontSide,depthWrite:false,depthTest:true});
function asGlass(m){m.castShadow=false;m.receiveShadow=false;m.renderOrder=20;return m;} /* vidro por último, sem escrever depth: peças/RGB atrás aparecem */
function box(w,h,d,mat,x,y,z,parent){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;(parent||scene).add(m);return m;}
function texBox(w,h,d,img,x,y,z,face,parent){const t=tex(img);const side=new THREE.MeshStandardMaterial({color:0x2b333d,roughness:.6,metalness:.08});
 const front=new THREE.MeshStandardMaterial({map:t,emissive:0x2e2e2e,emissiveMap:t,roughness:.58,metalness:0,transparent:/\.png$/.test(img),alphaTest:/\.png$/.test(img)?.08:0});
 let mats=[side,side,side,side,front,side];if(face==='top')mats=[side,side,front,side,side,side];if(face==='back')mats=[side,side,side,side,side,front];if(face==='topside')mats=[side,side,front,side,front,side];
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mats);m.position.set(x||0,y||0,z||0);m.castShadow=true;m.receiveShadow=true;if(/\.png$/.test(img))m.renderOrder=2;(parent||scene).add(m);return m;}
/* gabinete: x trás(-)..frente(+), z fundo(-)..vidro lateral(+) */
const W=4.3,H=4.7,D=2.15,caseG=new THREE.Group();scene.add(caseG);
box(W-.15,H-.25,.08,new THREE.MeshStandardMaterial({color:0x87939f,roughness:.7,metalness:.05}),0,H/2,-D/2+.12,caseG);
box(W-.35,.07,D-.5,shroudMat,0,.87,-.08,caseG);box(.85,.82,.07,shroudMat,.12,.46,.72,caseG);box(1.55,.82,.07,shroudMat,-1.18,.46,-.88,caseG);
box(W,.1,D,white,0,H,0,caseG);box(W,.12,D,white,0,.02,0,caseG);
box(.1,H,.55,white,W/2,H/2,-D/2+.28,caseG);box(.08,H,D,white,-W/2,H/2,0,caseG);
const glassFront=asGlass(box(.035,H-.35,D-.6,glass,W/2,H/2,.28,caseG));
/* tampa lateral com dobradiça na traseira (grupo pivot) */
const lid=new THREE.Group();lid.position.set(-W/2,0,D/2);caseG.add(lid);
const lidGlass=asGlass(box(W-.25,H-.35,.035,glass,W/2,H/2,0,lid));
box(W,.12,.1,white,W/2,H,0,lid);box(W,.14,.1,white,W/2,.08,0,lid);
box(.12,H,.1,white,.06,H/2,0,lid);box(.12,H,.1,white,W-.06,H/2,0,lid);
const lidHandle=box(.08,.5,.14,dark,W-.18,H/2,.08,lid);
[[W/2,H,0,.1,.12,D],[W/2,.08,0,.1,.14,D]].forEach(a=>box(a[3],a[4],a[5],white,a[0],a[1],a[2],caseG));
[[-1.8,-.8],[1.8,-.8],[-1.8,.8],[1.8,.8]].forEach(p=>box(.45,.14,.35,dark,p[0],-.06,p[1],caseG));
const powerBtn=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.05,28),new THREE.MeshStandardMaterial({color:0x222a34,emissive:0x2563eb,emissiveIntensity:.35,roughness:.3}));
powerBtn.position.set(1.75,H+.06,.72);caseG.add(powerBtn);
[[1.35,.72],[1.05,.72]].forEach(p=>box(.26,.04,.12,dark,p[0],H+.055,p[1],caseG));
[.45,.18].forEach(z=>{const j=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.04,18),dark);j.position.set(1.72,H+.055,z);caseG.add(j);});
for(let i=0;i<9;i++)box(2.6,.025,.07,dark,-.45,H+.055,-.75+i*.17,caseG);
box(.06,1.25,.62,new THREE.MeshStandardMaterial({color:0xc7ced6,metalness:.7,roughness:.3}),-W/2-.02,3.55,-.62,caseG);
[0x111827,0x2563eb,0x111827,0x16a34a,0xdc2626,0x111827].forEach((c,i)=>box(.05,.16,.2,new THREE.MeshStandardMaterial({color:c,roughness:.4}),-W/2-.06,4.02-i*.2,-.62,caseG));
for(let i=0;i<5;i++)box(.05,.13,1.25,new THREE.MeshStandardMaterial({color:i===1?0xf43f5e:0xd7dde5,metalness:.55,roughness:.35}),-W/2-.03,2.15-i*.24,-.05,caseG);
box(.06,.95,1.35,dark,-W/2-.02,.62,-.1,caseG);box(.05,.22,.3,dark,-W/2-.07,.88,.32,caseG);box(.05,.3,.34,dark,-W/2-.07,.5,.32,caseG);
const rearGrill=new THREE.Mesh(new THREE.TorusGeometry(.42,.035,10,40),white);rearGrill.position.set(-W/2-.04,3.55,.22);rearGrill.rotation.y=Math.PI/2;caseG.add(rearGrill);
/* fans */
const fans=[];
function makeFan(r){const g=new THREE.Group();
 g.add(new THREE.Mesh(new THREE.TorusGeometry(r,r*.13,12,42),new THREE.MeshStandardMaterial({color:0xf4f7fa,roughness:.35,emissive:0x111111})));
 const disc=new THREE.Mesh(new THREE.CircleGeometry(r*.96,40),new THREE.MeshStandardMaterial({map:tex('img/fan-real.png'),transparent:true,side:THREE.DoubleSide,emissive:0x222222,emissiveIntensity:.25}));
 disc.renderOrder=3;g.add(disc);fans.push(disc);return g;}
/* ===== itens instaláveis (montagem livre, só pré-requisitos físicos) ===== */
const items={};
function reg(id,group,step,label,img,need,ok,explain){group.visible=false;scene.add(group);
 items[id]={id,group,step,label,img,need:need||[],ok,explain,done:false,home:group.position.clone()};}
let g;
g=new THREE.Group();texBox(2.9,3.68,.09,'img/placa-mae-crop.jpg',0,0,0,null,g);g.position.set(-.35,2.75,-.78);
reg('placa',g,2,'Placa-mãe','img/placa-mae-real.png',['tampa'],'Placa-mãe nos espaçadores, I/O alinhado na traseira. Sem espaçador, curto na certa.','Primeiro confere os espaçadores na bandeja, encaixa o espelho I/O e parafusa em cruz, sem apertar demais.');
g=new THREE.Group();texBox(.7,.7,.09,'img/cpu-amd.jpg',0,0,0,null,g);g.position.set(-.23,3.43,-.68);
reg('cpu',g,3,'Processador','img/cpu-amd.png',['tampa','placa'],'CPU no socket, triângulo com triângulo, alavanca travada sem forçar.','Levanta a alavanca, alinha o triângulo da CPU com o do socket, solta e trava. Se precisou forçar, tá errado.');
/* pasta térmica: gota + espalhamento */
g=new THREE.Group();
const drop=new THREE.Mesh(new THREE.SphereGeometry(.09,20,16),new THREE.MeshStandardMaterial({color:0xd6dde6,roughness:.25,metalness:.55}));
drop.position.set(0,.16,.12);g.add(drop);
const spread=new THREE.Mesh(new THREE.CircleGeometry(.2,28),new THREE.MeshStandardMaterial({color:0xc9d4e2,roughness:.3,metalness:.5,transparent:true,opacity:.95}));
spread.position.set(0,0,.065);spread.scale.setScalar(.15);g.add(spread);
const syringe=new THREE.Group();const sb=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.55,14),new THREE.MeshStandardMaterial({color:0xf59e0b,roughness:.4}));syringe.add(sb);
const tip=new THREE.Mesh(new THREE.ConeGeometry(.045,.16,14),dark);tip.position.y=-.35;tip.rotation.x=Math.PI;syringe.add(tip);
syringe.position.set(.28,.55,.35);syringe.rotation.z=.5;g.add(syringe);
g.position.set(-.23,3.43,-.62);
reg('pasta',g,4,'Pasta térmica','img/cpu-amd.png',['cpu'],'Gota tamanho grão de ervilha no centro. O cooler espalha na pressão.','Pasta demais vaza, de menos esquenta. Uma gota no centro e o cooler faz o resto.');
/* air cooler */
g=new THREE.Group();texBox(1.05,1.5,.9,'img/cooler-real.png',0,0,0,null,g);
const cf=makeFan(.46);cf.position.set(0,0,.48);g.add(cf);g.position.set(-.23,3.43,-.25);
reg('aircooler',g,5,'Air cooler','img/cooler-real.png',['pasta'],'Air cooler parafusado em X, fan soprando pra traseira.','Tira o plástico da base, parafusa em X aos poucos e liga o fan no CPU_FAN.');
/* water cooler: bloco + radiador topo + mangueiras */
g=new THREE.Group();
const block=new THREE.Mesh(new THREE.CylinderGeometry(.3,.33,.24,28),new THREE.MeshStandardMaterial({color:0x2b3644,roughness:.35,metalness:.3,emissive:0x155e75,emissiveIntensity:.5}));
block.rotation.x=Math.PI/2;block.position.set(0,0,.1);g.add(block);
const ring=new THREE.Mesh(new THREE.TorusGeometry(.22,.035,10,36),new THREE.MeshStandardMaterial({color:0x67e8f9,emissive:0x22d3ee,emissiveIntensity:.9,roughness:.3}));ring.position.set(0,0,.23);g.add(ring);
texBox(2.3,.16,.85,'img/fan-real.jpg',.55,1.12,-.05,'top',g);
[-.05,1.15].forEach(x=>{const f=makeFan(.4);f.position.set(x,1.0,-.05);f.rotation.x=Math.PI/2;g.add(f);});
function tube(parent,pts,color,r,glow){const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2])));
 const m=new THREE.Mesh(new THREE.TubeGeometry(curve,48,r||.03,7),new THREE.MeshStandardMaterial({color:color,emissive:color,emissiveIntensity:glow==null?.14:glow,roughness:.6}));m.castShadow=true;parent.add(m);return{mesh:m,curve};}
tube(g,[[.16,.16,.18],[.7,.7,.3],[.3,1.05,.02]],0x3f4a58,.055,.1);
tube(g,[[-.16,.16,.18],[.1,.75,.4],[.72,1.05,.08]],0x556270,.055,.1);
g.position.set(-.23,3.43,-.6);
reg('watercooler',g,5,'Water cooler','img/fan-real.png',['pasta'],'Water cooler: bloco na CPU, radiador no topo soprando pra fora.','Bloco firme sem apertar demais, radiador no topo e bomba no CPU_FAN ou AIO_PUMP.');
g=new THREE.Group();[-.1,.1].forEach(dx=>{texBox(.17,1.38,.55,'img/ram-vertical.png',dx,0,0,null,g);
 box(.19,.08,.57,new THREE.MeshStandardMaterial({color:0xa5f3fc,emissive:0x22d3ee,emissiveIntensity:.85,roughness:.3}),dx,.72,0,g);});g.position.set(.565,3.49,-.45);
reg('ram',g,6,'RAM 2×16GB','img/ram-real.png',['tampa','placa'],'RAM nos slots A2+B2, clique dos dois lados: dual channel.','Alinha o entalhe, pressiona as pontas até clicar. A2+B2 pra dual channel.');
g=new THREE.Group();texBox(2.65,.58,1.12,'img/gpu-side.png',0,0,0,null,g);
box(2.6,.12,.05,new THREE.MeshStandardMaterial({color:0xe2e8f0,emissive:0x94a3b8,emissiveIntensity:.35,roughness:.4}),0,.18,.6,g);
g.position.set(-.55,2.32,-.1);
reg('gpu',g,7,'Placa de vídeo','img/gpu-real.png',['tampa','placa'],'GPU no PCIe x16 até a trava clicar, parafusada na traseira.','Encaixa reta no PCIe x16, trava clica, parafusa o bracket. Cabo de vídeo vai nela.');
g=new THREE.Group();box(1.12,.34,.04,dark,0,0,-.02,g);texBox(1.08,.31,.05,'img/nvme-real.png',0,0,.01,null,g);g.position.set(-.55,1.7,-.68);
reg('nvme',g,8,'SSD NVMe','img/nvme-real.png',['tampa','placa'],'NVMe a 30 graus no M.2, abaixa e parafusa a ponta.','Entra inclinado no M.2, abaixa devagar e parafusa. Sem forçar o conector.');
g=new THREE.Group();box(.74,.84,.05,dark,0,0,-.03,g);texBox(.68,.78,.06,'img/ssd-real.png',0,0,.01,null,g);g.position.set(.78,.47,.78);
reg('ssd',g,8,'SSD SATA','img/ssd-real.png',['tampa'],'SSD SATA no suporte da lateral do shroud, visível e com cabo curto.','Suporte firme, conector SATA acessível. Depois SATA dados + energia, sem dobrar.');
g=new THREE.Group();box(.8,.86,.05,dark,0,0,-.03,g);texBox(.74,.8,.06,'img/hd-real.png',0,0,.01,null,g);g.position.set(1.58,.47,.78);
reg('hd',g,8,'HD 3,5"','img/hd-real.png',['tampa'],'HD 3,5" na baia sob o shroud, na frente, parafusado pra não vibrar.','HD vibra: parafusa firme na baia e deixa o cabo com folga, sem dobrar o conector SATA.');
g=new THREE.Group();texBox(1.78,.86,1.5,'img/fonte-real.jpg',0,0,0,null,g);box(1.2,.16,.03,new THREE.MeshStandardMaterial({color:0xe8edf2,roughness:.4}),-.1,-.28,.76,g);g.position.set(-1.18,.46,0);
reg('fonte',g,9,'Fonte 650W','img/fonte-real.png',['tampa'],'Fonte atrás embaixo, fan pra baixo, chave acessível na traseira.','Fan da fonte pra baixo puxando ar frio, chave e tomada alinhadas na traseira.');
/* cabos um a um */
const cableDefs=[
 ['c24','Cabo 24 pinos',[[-.65,.92,.28],[.7,.98,.42],[1.42,1.5,.18],[1.45,2.7,-.08],[1.3,3.5,-.42],[1.04,3.63,-.66]],0x39424e,.042,['fonte','placa'],'24 pinos pelo canal lateral até a borda da placa, trava clicando. É a energia principal da placa-mãe.'],
 ['ceps','Cabo EPS CPU',[[-1.72,.92,-.42],[-1.98,2.2,-.52],[-1.94,3.9,-.56],[-1.55,4.48,-.62],[-1.05,4.42,-.66]],0x39424e,.032,['fonte','placa'],'EPS 4+4 pela traseira até o topo da placa, alimenta o processador. EPS não é PCIe!'],
 ['cpcie','Cabo PCIe GPU',[[-.4,.92,.32],[.45,1.0,.52],[.82,1.65,.46],[.62,2.3,.3],[.48,2.6,.12]],0x39424e,.032,['fonte','gpu'],'PCIe 6+2 subindo pela ponta da placa de vídeo até travar. Sem ele, GPU sem vídeo ou nem liga.'],
 ['csatae','SATA energia',[[-.55,.9,-.15],[.3,.96,.3],[.72,.72,.62],[.78,.3,.72]],0x2b333e,.026,['fonte'],'SATA energia alimenta SSD e HD. Conector em L, só entra de um jeito.'],
 ['csatad','SATA dados',[[.62,.28,.7],[.95,.95,.35],[1.28,1.35,-.25],[.92,1.18,-.62]],0x475569,.02,['placa'],'SATA dados liga o SSD/HD na placa-mãe pelo canal lateral. Cabo fino, sem dobrar forte.'],
 ['cfp','Front panel',[[1.82,4.42,.28],[1.66,3.4,-.38],[1.5,2.2,-.5],[1.32,1.25,-.55],[.55,1.04,-.66],[.12,1.02,-.68]],0x5b6b7d,.018,['placa'],'Front panel descendo pelo canal da frente: Power SW, Reset e LEDs seguindo o manual. Polaridade só importa nos LEDs.'],
 ['ccpufan','Cabo CPU_FAN',[[-.23,4.08,.28],[.22,4.42,-.18],[.72,4.38,-.66]],0x2b333e,.018,['placa'],'CPU_FAN ligado: sem ele a placa pode nem dar boot por proteção.']];
const cableAnims={};
cableDefs.forEach(c=>{const gg=new THREE.Group();const t=tube(gg,c[2],c[3],c[4],.05);
 const ps=Math.max(.09,c[4]*3.4);const plug=box(ps,ps*.78,ps,new THREE.MeshStandardMaterial({color:0x1e293b,emissive:0xf59e0b,emissiveIntensity:.22,roughness:.4}),c[2][0][0],c[2][0][1],c[2][0][2],gg);
 cableAnims[c[0]]={tube:t.mesh,curve:t.curve,plug};
 reg(c[0],gg,10,c[1],'img/conectores.jpg',c[5].concat(['tampa']),c[6],c[6]);});
g=new THREE.Group();
/* trilho de fixação na parede da frente: fan lê como frontal, não colado no vidro lateral */
[-.62,.58].forEach(z=>box(.07,2.75,.09,dark,2.02,2.97,z,g));
[3.62,2.32].forEach(y=>box(.06,.09,1.3,dark,2.02,y,-.02,g));
[[1.9,3.62,-.02],[1.9,2.32,-.02]].forEach(p=>{const f=makeFan(.54);f.position.set(p[0],p[1],p[2]);f.rotation.y=-Math.PI/2;g.add(f);});
[[-.85,.94,-.05],[.5,.94,-.05]].forEach(p=>{const f=makeFan(.48);f.position.set(p[0],p[1],p[2]);f.rotation.x=-Math.PI/2;g.add(f);});
const tf=makeFan(.48);tf.position.set(-.55,4.56,-.02);tf.rotation.x=Math.PI/2;g.add(tf);
const bf=makeFan(.48);bf.position.set(-2.0,3.55,.22);bf.rotation.y=Math.PI/2;g.add(bf);
reg('fans',g,11,'Fans / acessórios','img/fan-real.png',['tampa'],'Fans da frente puxando ar frio, baixo entra, topo e traseira sai. Fluxo certo, PC frio.','Confere a seta do fan: frente/baixo soprando pra dentro, topo/traseira pra fora.');
/* etapas (placar) — montagem livre, etapa completa quando itens dela prontos */
const STEPS=[['Abrir tampa',['tampa']],['Placa-mãe',['placa']],['Processador',['cpu']],['Pasta térmica',['pasta']],
 ['Cooler (air ou water)',['aircooler','watercooler']],['RAM',['ram']],['Placa de vídeo',['gpu']],
 ['NVMe / SSD / HD',['nvme','ssd','hd']],['Fonte',['fonte']],
 ['Cabos',['c24','ceps','cpcie','csatae','csatad','cfp','ccpufan']],['Fans / acessórios',['fans']],
 ['Fechar tampa',['fechar']],['Ligar',['ligar']]];
const state={tampa:false,fechar:false,ligar:false,cooler:null};
let errors=0,powered=false,animating=null,lidAnim=null;const queue=[];
function busy(){return !!(animating||lidAnim);}
function enqueue(id,fn){fn.qid=id;queue.push(fn);refresh();}
function pump(){while(!busy()&&queue.length){const job=queue.shift();job();}refresh();}
function stepDone(i){const ids=STEPS[i][1];
 if(i===4)return !!(items.aircooler.done||items.watercooler.done);
 return ids.every(id=>state[id]||(items[id]&&items[id].done));}
function stepsDone(){return STEPS.filter((s,i)=>stepDone(i)).length;}
function missingFor(it){const m=it.need.filter(n=>!(state[n]||(items[n]&&items[n].done)));
 if((it.id==='csatae'||it.id==='csatad')&&!items.ssd.done&&!items.hd.done)m.push('ssd');
 if(it.id==='ccpufan'&&!items.aircooler.done&&!items.watercooler.done)m.push('aircooler');
 return m;}
function labelOf(id){return id==='tampa'?'abrir a tampa':items[id]?items[id].label:id;}
function suggested(){ /* sugestão do professor, sem travar */
 const pref=['tampa','placa','cpu','pasta','aircooler','ram','gpu','nvme','ssd','hd','fonte','c24','ceps','cpcie','csatae','csatad','cfp','ccpufan','fans'];
 for(const id of pref){if(id==='tampa'&&!state.tampa)return id;
  if(items[id]&&!items[id].done&&!missingFor(items[id]).length&&!(id==='aircooler'&&items.watercooler.done))return id;}
 if(!state.fechar&&stepsDone()>=11)return'fechar'; if(state.fechar&&!state.ligar)return'ligar'; return null;}
/* bandeja */
const trayBtns={};
function addBtn(id,label,img,fn){const b=document.createElement('button');b.className='g3-part';b.id='g3-'+id;
 b.innerHTML='<img src="'+img+'" alt=""><span>'+label+'</span>';b.onclick=fn;tray.appendChild(b);trayBtns[id]=b;return b;}
addBtn('tampa','Abrir tampa','img/gabinete-real.png',()=>toggleLid(true));
Object.values(items).sort((a,b)=>a.step-b.step).forEach(it=>addBtn(it.id,it.label,it.img,()=>install(it)));
addBtn('fechar','Fechar tampa','img/gabinete-real.png',()=>toggleLid(false));
addBtn('ligar','⏻ Ligar PC','img/fonte-real.png',()=>powerOn());
tray.dataset.mounted='1';
function refresh(){const sd=stepsDone(),sug=suggested();
 scoreEl.textContent=sd+'/13 etapas'+(errors?' · '+errors+' erro'+(errors>1?'s':''):'');
 stepsEl.innerHTML=STEPS.map((s,i)=>'<span class="g3-step'+(stepDone(i)?' done':(sug&&STEPS[i][1].includes(sug)?' now':''))+'">'+(i+1)+'. '+s[0]+(stepDone(i)?' ✓':'')+'</span>').join('');
 const now=stepsEl.querySelector('.now');if(now)now.scrollIntoView({block:'nearest',inline:'center',behavior:reduced?'auto':'smooth'});
 const queuedIds=new Set(queue.map(j=>j.qid));if(animating)queuedIds.add(animating.it.id);if(lidAnim)queuedIds.add(lidAnim.open?'tampa':'fechar');
 Object.keys(trayBtns).forEach(id=>{const b=trayBtns[id];b.classList.toggle('suggested',id===sug);b.classList.toggle('queued',queuedIds.has(id));
  const done=id==='tampa'?state.tampa:id==='fechar'?state.fechar:id==='ligar'?state.ligar:items[id]&&items[id].done;
  b.classList.toggle('done',!!done);
  const locked=items[id]&&missingFor(items[id]).length>0;b.classList.toggle('locked',!!locked);});}
function professorNext(prefix){const sug=suggested();
 if(!sug){say(prefix+' <b>Montagem completa!</b> Gira o gabinete e confere lateral, traseira e topo.','acerto');return;}
 const nome=sug==='tampa'?'abrir a tampa lateral':sug==='fechar'?'fechar a tampa':sug==='ligar'?'ligar o PC':items[sug].label;
 const exp=items[sug]?items[sug].explain:'';
 say(prefix+' <b>Sugestão do professor:</b> agora '+nome+'. '+exp+' <i>Mas a ordem é tua, só pré-requisito físico trava.</i>','acerto');}
function toggleLid(open,fromQueue){
 if(open&&state.tampa)return;
 if(!open&&state.fechar)return;
 if(!open&&!state.tampa){if(fromQueue){say('<b>Tampa já fechada.</b> Abre primeiro pra montar dentro.','info');return;}
  if(busy()){enqueue('fechar',()=>toggleLid(false,true));return;}
  say('<b>Tampa já fechada.</b> Abre primeiro pra montar dentro.','info');return;}
 if(!open&&stepsDone()<11){
  if(busy()&&!fromQueue){if(!queue.some(j=>j.qid==='fechar'))enqueue('fechar',()=>toggleLid(false,true));say('<b>Fechar entrou na fila.</b> Confiro as peças quando a animação pousar — sem contar erro por clique adiantado.','info');return;}
  if(!fromQueue)errors++;refresh();
  say('<b>Calma.</b> Fechar agora esconde peça faltando. Termina peças, cabos e fans, confere tudo e aí fecha.','erro');return;}
 if(open)state.tampa=true;else state.fechar=true;
 professorNext(open?'<b>✓ Tampa aberta.</b> Lateral removida, interior livre.':'<b>✓ Tampa fechada.</b> Vidro no lugar, parafusos de mão apertados.');
 refresh();
 const start=()=>{lidAnim={from:lid.rotation.y,to:open?-1.18:0,t:0,open};
  if(reduced){lid.rotation.y=lidAnim.to;lidAnim=null;finishLid();}};
 if(busy())enqueue(open?'tampa':'fechar',start);else start();}
function finishLid(){refresh();pump();}
function install(it,fromQueue){
 if(it.done)return;
 if((it.id==='aircooler'&&items.watercooler.done)||(it.id==='watercooler'&&items.aircooler.done)){
  say('<b>Cooler já escolhido.</b> Um só: ou air ou water. Pra trocar, desmonta e monta de novo.','info');return;}
 const missing=missingFor(it);
 if(fromQueue&&queue.some(j=>it.need.includes(j.qid))){enqueue(it.id,()=>install(it,true));return;}
 if(missing.length){
  if(busy()&&!fromQueue){if(!queue.some(j=>j.qid===it.id))enqueue(it.id,()=>install(it,true));
   say('<b>'+it.label+' entrou na fila.</b> Assim que a peça anterior pousar, confiro o pré-requisito — clique adiantado não conta erro.','info');return;}
  if(!fromQueue)errors++;refresh();
  say('<b>Ainda não dá fisicamente.</b> Antes de '+it.label+', falta: <b>'+missing.map(labelOf).join(', ')+'</b>. '+it.explain,'erro');return;}
 it.done=true;if(it.step===5)state.cooler=it.id;
 professorNext('<b>✓ '+it.label+' no lugar.</b> '+it.ok);refresh();
 if(busy())enqueue(it.id,()=>startInstall(it));else startInstall(it);}
function startInstall(it){
 const grp=it.group;grp.visible=true;const home=it.home.clone();
 if(it.id==='pasta'){drop.visible=true;syringe.visible=true;drop.position.y=.16;drop.scale.setScalar(1);spread.scale.setScalar(.15);
  if(reduced){drop.visible=false;syringe.visible=false;spread.scale.setScalar(1.65);finishInstall();return;}
  animating={kind:'pasta',grp,t:0,it};refresh();return;}
 if(cableAnims[it.id]){const ca=cableAnims[it.id];const total=ca.tube.geometry.index?ca.tube.geometry.index.count:0;
  if(reduced){if(total)ca.tube.geometry.setDrawRange(0,total);ca.plug.position.copy(ca.curve.getPoint(1));finishInstall();return;}
  if(total)ca.tube.geometry.setDrawRange(0,0);ca.plug.position.copy(ca.curve.getPoint(0));
  animating={kind:'cable',grp,t:0,it,ca,total};refresh();return;}
 if(reduced){grp.position.copy(home);finishInstall();return;}
 const start=home.clone().add(new THREE.Vector3(.9,.85,2.1));grp.position.copy(start);grp.scale.setScalar(.68);grp.rotation.y=.55;
 animating={kind:'fly',grp,start,home,t:0,it};refresh();}
function finishInstall(){refresh();pump();}
/* câmera */
let theta=.34,phi=1.24,radius=8.6,camTouched=false;const target=new THREE.Vector3(0,2.62,0);let camAnim=null;
function fitRadius(){const a=stage.clientWidth/Math.max(1,stage.clientHeight),tan=Math.tan(21*Math.PI/180);
 /* gabinete ~4,85 de altura e ~4,8 de largura projetada: cabe inteiro com margem, sem sobrar palco */
 /* margem extra no topo pros rótulos arrasta/0-13: modelo nunca extrapola nem cobre */
 return Math.max(7.4,Math.min(12,Math.max(6.7/(2*tan),6.3/(2*tan*a))));}
function applyCam(){camera.position.set(target.x+radius*Math.sin(phi)*Math.sin(theta),target.y+radius*Math.cos(phi),target.z+radius*Math.sin(phi)*Math.cos(theta));camera.lookAt(target);}
const views={lateral:{t:.34,p:1.24,r:1,nome:'Lateral: placa, GPU, cooler, RAM, NVMe e fonte, como olhar o PC de frente.'},
 traseira:{t:-1.85,p:1.22,r:.96,nome:'Traseira: I/O da placa-mãe, slots PCIe, fonte com chave e tomada. Vídeo vai na GPU, não na placa.'},
 topo:{t:.4,p:.4,r:.98,nome:'Topo: botão power, USB e áudio, grelha de saída de ar quente.'},
 frente:{t:1.62,p:1.2,r:.96,nome:'Frente: os dois fans frontais puxando ar frio pra dentro, presos no trilho da frente.'},
 trasaberta:{t:2.75,p:1.16,r:1.02,nome:'Traseira aberta: cabos escondidos atrás da bandeja e o canal lateral de cabos.'},
 dentro:{t:.22,p:1.24,r:.88,nome:'Dentro da placa-mãe: socket, slots RAM, PCIe x16, M.2 do NVMe e conectores de perto.'}};
function goView(name,btn){const v=views[name];if(!v)return;camTouched=true;
 document.querySelectorAll('.g3-views button').forEach(b=>b.classList.toggle('active',b===btn));
 say('<b>'+btn.textContent+'.</b> '+v.nome,'info');
 const r=Math.max(6.6,fitRadius()*v.r);
 if(reduced){theta=v.t;phi=v.p;radius=r;applyCam();return;}
 camAnim={from:{t:theta,p:phi,r:radius},to:{t:v.t,p:v.p,r:r},k:0};}
document.querySelectorAll('.g3-views button').forEach(b=>b.onclick=()=>goView(b.dataset.view,b));
const el=renderer.domElement;let drag=null;const pointers=new Map();let pinch=0;
el.addEventListener('pointerdown',e=>{camTouched=true;el.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});drag={x:e.clientX,y:e.clientY};camAnim=null;});
el.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointers.size===2){const a=[...pointers.values()];const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);
  if(pinch)radius=Math.max(6.6,Math.min(14,radius*pinch/d));pinch=d;applyCam();return;}
 if(!drag)return;theta-=(e.clientX-drag.x)*.008;phi=Math.max(.18,Math.min(1.52,phi-(e.clientY-drag.y)*.006));drag={x:e.clientX,y:e.clientY};applyCam();});
['pointerup','pointercancel'].forEach(ev=>el.addEventListener(ev,e=>{pointers.delete(e.pointerId);drag=null;pinch=0;}));
el.addEventListener('wheel',e=>{e.preventDefault();camTouched=true;radius=Math.max(6.6,Math.min(14,radius+e.deltaY*.01));applyCam();},{passive:false});
/* ligar / desmontar */
function powerOn(fromQueue){
 if(state.ligar)return;
 if(!state.fechar){
  if(busy()&&!fromQueue){if(!queue.some(j=>j.qid==='ligar'))enqueue('ligar',()=>powerOn(true));say('<b>Ligar entrou na fila.</b> Confiro a tampa quando a animação pousar — sem contar erro por clique adiantado.','info');return;}
  if(!fromQueue)errors++;refresh();say('<b>Não liga ainda.</b> Fecha a tampa primeiro e confere se não ficou cabo solto encostando em fan.','erro');return;}
 state.ligar=true;refresh();
 feed.innerHTML='<b>⏻ POST OK — 13/13 etapas.</b><div class="g3-post">CPU detectada ✓\nRAM 32GB dual channel ✓\nGPU Radeon ✓\nNVMe boot ✓\nFans girando · RGB aceso</div>';
 dica('POST OK, treze de treze etapas. CPU, RAM, GPU e NVMe detectados. É assim que você confirma a montagem na entrevista.','acerto');
 const start=()=>{powered=true;powerBtn.material.emissiveIntensity=2.2;};
 if(busy())enqueue('ligar',start);else start();}
document.getElementById('g3Power').onclick=()=>powerOn();
document.getElementById('g3Reset').onclick=()=>{errors=0;powered=false;state.tampa=false;state.fechar=false;state.ligar=false;state.cooler=null;
 lid.rotation.y=0;lidAnim=null;animating=null;queue.length=0;
 Object.values(cableAnims).forEach(ca=>{const n=ca.tube.geometry.index?ca.tube.geometry.index.count:0;if(n)ca.tube.geometry.setDrawRange(0,n);ca.plug.position.copy(ca.curve.getPoint(0));});powerBtn.material.emissiveIntensity=.35;rgbLight.intensity=0;fans.forEach(f=>{f.material.emissive.setHex(0x222222);f.material.emissiveIntensity=.25;});
 Object.values(items).forEach(it=>{it.done=false;it.group.visible=false;it.group.scale.setScalar(1);it.group.rotation.y=0;it.group.position.copy(it.home);});
 spread.scale.setScalar(.15);drop.visible=true;syringe.visible=true;
 refresh();say('<b>Desmontado, tampa fechada.</b> Montagem livre: abre a tampa e monta na tua ordem. Eu sugiro o próximo passo, quem manda é você.','info');};
/* loop */
function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(!camTouched){radius=fitRadius();applyCam();}}
addEventListener('resize',resize);resize();applyCam();refresh();
let visible=true;new IntersectionObserver(en=>visible=en[0].isIntersecting).observe(stage);
const clock=new THREE.Clock();let hue=0;
function loop(){requestAnimationFrame(loop);if(!visible)return;const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
 if(camAnim){camAnim.k=Math.min(1,camAnim.k+dt*1.6);const k=camAnim.k,e=1-Math.pow(1-k,3);
  theta=camAnim.from.t+(camAnim.to.t-camAnim.from.t)*e;phi=camAnim.from.p+(camAnim.to.p-camAnim.from.p)*e;radius=camAnim.from.r+(camAnim.to.r-camAnim.from.r)*e;applyCam();if(k>=1)camAnim=null;}
 if(lidAnim){lidAnim.t=Math.min(1,lidAnim.t+dt*2.4);const k=lidAnim.t,e=1-Math.pow(1-k,3);
  lid.rotation.y=lidAnim.from+(lidAnim.to-lidAnim.from)*e;
  if(k>=1){lidAnim=null;finishLid();}}
 if(animating){const a=animating;a.t=Math.min(1,a.t+dt*(a.kind==='cable'?2.3:2.8));const k=a.t,e=1-Math.pow(1-k,3);
  if(a.kind==='fly'){a.grp.position.lerpVectors(a.start,a.home,e);a.grp.position.y+=Math.sin(k*Math.PI)*.32;
   a.grp.scale.setScalar(.68+.32*e);a.grp.rotation.y=.55*(1-e);
   if(k>=1){a.grp.position.copy(a.home);a.grp.scale.setScalar(1);a.grp.rotation.y=0;animating=null;finishInstall();}}
  else if(a.kind==='pasta'){drop.position.y=.16-.14*e;drop.scale.setScalar(1-.55*e);spread.scale.setScalar(.15+1.5*e);
   syringe.position.y=.55+.35*e;if(k>=1){drop.visible=false;syringe.visible=false;animating=null;finishInstall();}}
  else if(a.kind==='cable'){if(a.total)a.ca.tube.geometry.setDrawRange(0,Math.floor(a.total*e));
   const pos=a.ca.curve.getPoint(Math.min(1,e));a.ca.plug.position.copy(pos);
   if(k>=1){if(a.total)a.ca.tube.geometry.setDrawRange(0,a.total);animating=null;finishInstall();}}}
 const spin=powered?14:((items.fans.done||items.aircooler.done||items.watercooler.done)?2.2:0);
 if(spin&&!reduced)fans.forEach((f,i)=>{f.rotation.z-=dt*spin*(i%2?1:-1);});
 if(powered&&!reduced){hue=(hue+dt*.25)%1;rgbLight.color.setHSL(hue,1,.6);rgbLight.intensity=1.5+Math.sin(t*4)*.5;
  fans.forEach((f,i)=>{f.material.emissive.setHSL((hue+i*.12)%1,.95,.38);f.material.emissiveIntensity=.95;});}
 renderer.render(scene,camera);}
loop();
say('<b>Montagem livre no gabinete 3D.</b> Primeiro abre a tampa lateral. Depois monta na tua ordem: eu sugiro o próximo passo e só travo o que é fisicamente impossível, tipo cooler sem CPU ou cabo sem fonte.','info');
}
try{init();}catch(e){fallback(e);}
})();
