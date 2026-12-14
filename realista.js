(()=>{const $=s=>document.querySelector(s);
const P=[
{id:'placa',n:'Placa-mãe ATX',img:'img/placa-mae-real.png',x:38,y:43,w:54,need:[],label:'Bandeja do gabinete',ok:'Placa parafusada nos espaçadores, I/O shield encaixado. Espaçador fora do furo = curto atrás da placa.'},
{id:'cpu-amd',n:'CPU AMD Ryzen',img:'img/cpu-amd.png',x:38.5,y:34.5,w:11,need:['placa'],plat:'amd',label:'Socket AM5',ok:'Triângulo com triângulo, CPU assentou sem força e a alavanca travou. AM5 é LGA: pinos no socket, contatos na CPU.'},
{id:'cpu-intel',n:'CPU Intel Core',img:'img/cpu-intel.png',x:38.5,y:34.5,w:11,need:['placa'],plat:'intel',label:'Socket LGA1700',ok:'Entalhes alinhados, CPU assentou e a trava fechou sem forçar. Pino torto no LGA é prejuízo — nunca empurre.'},
{id:'cooler',n:'Cooler + pasta',img:'img/cooler-real.png',x:38.5,y:34.5,tx:42.5,ty:30,w:20,need:['cpu'],label:'Sobre a CPU',ok:'Pasta no centro, parafusos em X aos poucos, cabo no CPU_FAN. Apertar um lado só empena o contato.'},
{id:'ram',n:'RAM 2×16GB',img:'img/ram-real.png',x:49.5,y:34.5,w:7,need:['placa'],label:'Slots A2 + B2',ok:'Dual channel em A2+B2, travas fecharam com clique. Depois ative XMP/EXPO na BIOS.'},
{id:'gpu',n:'Placa de vídeo',img:'img/gpu-real.png',x:37,y:49,w:46,need:['placa'],label:'PCIe x16',ok:'GPU no PCIe x16 principal, trava fechou e bracket parafusado. Cabo do monitor vai nela, não na placa-mãe.'},
{id:'nvme',n:'SSD NVMe M.2',img:'img/nvme-real.png',x:40,y:44,w:17,need:['placa'],label:'Slot M.2',ok:'NVMe entrou a 30°, deitou e o parafuso/dissipador prendeu. Sem forçar o conector.'},
{id:'fonte',n:'Fonte modular',img:'img/fonte-real.png',x:21,y:76,w:19,need:['placa'],label:'Baia da fonte',ok:'Fonte com ventoinha para baixo, parafusada atrás. Nunca misture cabos modulares de outra fonte.'},
{id:'ssd',n:'SSD SATA 2.5"',img:'img/ssd-real.png',x:47,y:75,w:13,need:['placa'],label:'Baia 2.5"',ok:'SSD parafusado na baia. Falta cabo de dados SATA e energia SATA — etapa de cabos.'},
{id:'hd',n:'HD 3.5"',img:'img/hd-real.png',x:57,y:75,w:13,need:['placa'],label:'Baia 3.5"',ok:'HD preso sem folga para não vibrar. Dados + energia SATA na etapa de cabos.'},
{id:'fan',n:'Fans do gabinete',img:'img/fan-real.png',x:61,y:38,w:13,need:['placa'],label:'Frente do gabinete',ok:'Fans frontais puxando ar para dentro; traseiro/topo expulsando. Fluxo: frente entra, trás sai.'}];
const C=[
{id:'c24',n:'24 pinos',from:[27,73],to:[53.5,34.5],need:['fonte'],label:'ATX 24 pinos',col:'#1f2937',ok:'24 pinos encaixado até o clique da trava. É o cabo mais grosso da fonte.'},
{id:'ceps',n:'EPS 4+4 CPU',from:[27,71],to:[27,22],need:['fonte'],label:'EPS 8 pinos',col:'#111827',ok:'EPS 4+4 no topo da placa. Não confunda com PCIe 6+2 da GPU: encaixe e pinagem diferem.'},
{id:'cgpu',n:'PCIe 6+2 GPU',from:[28,74],to:[52,46],need:['fonte','gpu'],label:'Energia da GPU',col:'#7c2d12',ok:'PCIe 6+2 na placa de vídeo até travar. Sem ele: sem vídeo ou PC desligando em jogo.'},
{id:'csatap',n:'SATA energia',from:[28,77],to:[47,72],need:['fonte','ssd'],label:'Energia SATA',col:'#374151',ok:'Energia SATA (15 pinos, conector largo) no SSD/HD.'},
{id:'csatad',n:'SATA dados',from:[50,67],to:[47,72.5],need:['ssd'],label:'Dados SATA',col:'#b91c1c',ok:'Dados SATA (7 pinos, cabo fino) da placa ao SSD. Porta SATA pode ser desativada por M.2 — confira o manual.'},
{id:'cfan',n:'CPU_FAN',from:[43,30],to:[50,20.5],need:['cooler'],label:'CPU_FAN',col:'#0e7490',ok:'Cooler no CPU_FAN: a placa monitora rotação e avisa se parar.'},
{id:'ccha',n:'CHA_FAN',from:[61,45],to:[54,58],need:['fan'],label:'CHA_FAN',col:'#155e75',ok:'Fans do gabinete no CHA_FAN, curva controlada pela BIOS.'},
{id:'cfp',n:'Front panel',from:[63,66],to:[38,68.5],need:['placa'],label:'Front panel',col:'#4b5563',ok:'Power SW, Reset, LEDs conforme manual. Polaridade só importa nos LEDs.'}];
let plat='amd',done=new Set(),err=0,sel=null,cablesDone=new Set();
const stage=$('#realStage'),tray=$('#realTray'),feed=$('#realFeed'),inner=$('#realInner');
if(!stage)return;
const total=()=>P.filter(p=>!p.plat||p.plat===plat).length+C.length;
function say(h,bad){feed.innerHTML=h;feed.classList.remove('shake');if(bad){void feed.offsetWidth;feed.classList.add('shake')}}
function score(){const d=done.size+cablesDone.size;$('#realScore').textContent=d+'/'+total()+' instalados · '+err+' erros';$('#realBar').style.width=(d/total()*100)+'%';
 if(d===total()){$('#realMedal').textContent='🏅 PC montado e cabeado! Medalha de técnico de bancada.';say('<b>Ligou de primeira.</b> POST ok, fans girando, vídeo na GPU. Na entrevista, explique a ordem: placa, CPU, cooler, RAM, GPU, armazenamento, fonte e cabos por último.');try{localStorage.setItem('hw-realista','done')}catch(e){}}}
function targets(){inner.querySelectorAll('.real-target').forEach(e=>e.remove());
 const cpuDone=[...done].some(d=>d.startsWith('cpu'));
 P.filter(p=>(!p.plat||p.plat===plat)&&!done.has(p.id)&&(p.id!=='cooler'||cpuDone)).forEach(p=>{const b=document.createElement('button');b.className='real-target'+((p.id.startsWith('cpu')||p.id==='cooler')?' small':'');b.style.left=(p.tx??p.x)+'%';b.style.top=(p.ty??p.y)+'%';b.dataset.id=p.id;b.setAttribute('aria-label',p.label);b.innerHTML='<span class="tag">'+p.label+'</span>';b.onclick=()=>{if(sel)tryInstall(sel,p.id);else say('<b>'+p.label+'.</b> Arraste a peça certa da bandeja até aqui, ou toque na peça e depois neste ponto.')};inner.appendChild(b)});
 if(done.has('fonte')||done.has('ssd'))C.filter(c=>!cablesDone.has(c.id)).forEach(c=>{const b=document.createElement('button');b.className='real-target';b.style.left=c.to[0]+'%';b.style.top=c.to[1]+'%';b.dataset.cable=c.id;b.innerHTML='<span class="tag">'+c.label+'</span>';inner.appendChild(b)});}
function trayRender(){tray.innerHTML='';P.filter(p=>!p.plat||p.plat===plat).forEach(p=>{const d=document.createElement('div');d.className='real-card'+(done.has(p.id)?' done':'')+(sel===p.id?' sel':'');d.dataset.id=p.id;d.innerHTML='<img src="'+p.img+'" alt=""><b>'+p.n+'</b>';d.addEventListener('pointerdown',e=>startDrag(e,p));d.onclick=()=>{sel=sel===p.id?null:p.id;trayRender()};tray.appendChild(d)});}
function missing(p){return p.need.filter(n=>n==='cpu'?!([...done].some(d=>d.startsWith('cpu'))):!done.has(n))}
function tryInstall(id,targetId){const p=P.find(x=>x.id===id);
 if(p.plat&&p.plat!==plat){err++;say('<b>Plataforma errada.</b> Essa CPU não encaixa no socket '+(plat==='amd'?'AM5':'LGA1700')+'. Socket, chipset e BIOS precisam combinar.',1);score();return}
 const m=missing(p);if(m.length){err++;say('<b>Ordem errada.</b> Antes de '+p.n+', instale: '+m.join(', ')+'. Na bancada, ordem evita retrabalho e dano.',1);score();return}
 if(id!==targetId){err++;const t=P.find(x=>x.id===targetId);say('<b>Lugar errado.</b> '+p.n+' não vai em '+(t?t.label:'aí')+'. Vai em: <b>'+p.label+'</b>.',1);score();return}
 done.add(id);sel=null;
 if(id==='placa')$('#realBoard').classList.add('on');
 else{const im=document.createElement('img');im.src=p.img;im.className='real-piece';im.style.left=p.x+'%';im.style.top=p.y+'%';im.style.width=p.w+'%';im.dataset.piece=id;inner.appendChild(im)}
 say('<b>✓ '+p.n+' instalado.</b> '+p.ok);trayRender();targets();plugs();score();}
function cablePath(c,tx,ty){const[x1,y1]=c.from;const mx=(x1+tx)/2,my=Math.max(y1,ty)+9;return 'M '+x1+' '+y1+' Q '+mx+' '+my+' '+tx+' '+ty}
function drawCable(c){const svg=$('#realCables');const ns='http://www.w3.org/2000/svg';
 [['glow',2.6],['main',1.5]].forEach(([cls,w])=>{const path=document.createElementNS(ns,'path');path.setAttribute('d',cablePath(c,c.to[0],c.to[1]));path.setAttribute('stroke',cls==='glow'?'rgba(245,158,11,.4)':c.col);path.setAttribute('stroke-width',w);path.setAttribute('class',cls);const len=path.getTotalLength?300:300;path.style.strokeDasharray=len;path.style.strokeDashoffset=len;svg.appendChild(path);requestAnimationFrame(()=>{path.style.transition='stroke-dashoffset .8s ease';path.style.strokeDashoffset=0})});
 const plug=document.createElement('div');plug.className='real-plug';plug.style.left=c.to[0]+'%';plug.style.top=c.to[1]+'%';plug.textContent='▣ '+c.n;plug.style.pointerEvents='none';inner.appendChild(plug);}
function plugs(){inner.querySelectorAll('.real-plug[data-drag]').forEach(e=>e.remove());
 C.filter(c=>!cablesDone.has(c.id)&&c.need.every(n=>done.has(n))).forEach(c=>{const d=document.createElement('div');d.className='real-plug';d.dataset.drag=c.id;d.style.left=c.from[0]+'%';d.style.top=c.from[1]+'%';d.textContent='🔌 '+c.n;d.title='Arraste até '+c.label;
 d.addEventListener('pointerdown',e=>{e.preventDefault();const move=ev=>{const r=stage.getBoundingClientRect();d.style.left=((ev.clientX-r.left)/r.width*100)+'%';d.style.top=((ev.clientY-r.top)/r.height*100)+'%';
   inner.querySelectorAll('.real-target[data-cable]').forEach(t=>t.classList.toggle('hot',near(ev,t)))};
  const up=ev=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);
   const t=closestTarget(ev,'.real-target[data-cable]');
   if(t&&t.dataset.cable===c.id){cablesDone.add(c.id);d.remove();drawCable(c);say('<b>✓ Cabo '+c.n+' conectado.</b> '+c.ok);targets();plugs();score()}
   else{err++;d.style.left=c.from[0]+'%';d.style.top=c.from[1]+'%';say('<b>Conector errado.</b> O cabo '+c.n+' vai em <b>'+c.label+'</b>. Confira o formato e a trava antes de forçar.',1);score()}};
  addEventListener('pointermove',move);addEventListener('pointerup',up)});inner.appendChild(d)});}
function near(ev,el){const r=el.getBoundingClientRect();return Math.hypot(ev.clientX-(r.left+r.width/2),ev.clientY-(r.top+r.height/2))<58}
function closestTarget(ev,sel){let best=null,bd=58;inner.querySelectorAll(sel).forEach(t=>{const r=t.getBoundingClientRect();const d=Math.hypot(ev.clientX-(r.left+r.width/2),ev.clientY-(r.top+r.height/2));if(d<bd){bd=d;best=t}});return best}
function startDrag(e,p){if(done.has(p.id))return;const sx=e.clientX,sy=e.clientY;let ghost=null,moved=false;
 const move=ev=>{if(Math.hypot(ev.clientX-sx,ev.clientY-sy)>8)moved=true;if(!moved)return;
  if(!ghost){ghost=document.createElement('img');ghost.src=p.img;ghost.className='real-ghost';document.body.appendChild(ghost)}
  ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px';
  const hot=closestTarget(ev,'.real-target[data-id]');
  inner.querySelectorAll('.real-target').forEach(t=>t.classList.toggle('hot',t===hot));
  ghost.style.width=hot?'170px':'130px'};
 const up=ev=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);if(ghost)ghost.remove();
  if(!moved)return;const t=closestTarget(ev,'.real-target[data-id]');
  if(t)tryInstall(p.id,t.dataset.id);else say('Solte a peça sobre o ponto pulsante do conector certo. Toque no ponto para ver o nome dele.')};
 addEventListener('pointermove',move);addEventListener('pointerup',up);}
$('#realAmd').onclick=()=>setPlat('amd');$('#realIntel').onclick=()=>setPlat('intel');
function setPlat(p){plat=p;$('#realAmd').classList.toggle('active',p==='amd');$('#realIntel').classList.toggle('active',p==='intel');reset();say('Plataforma <b>'+(p==='amd'?'AMD AM5':'Intel LGA1700')+'</b>. Comece arrastando a placa-mãe para a bandeja do gabinete.')}
$('#realReset').onclick=()=>{reset();say('Desmontado. Comece pela placa-mãe, conferindo os espaçadores.')};
function reset(){done=new Set();cablesDone=new Set();err=0;sel=null;$('#realBoard').classList.remove('on');inner.querySelectorAll('.real-piece,.real-plug').forEach(e=>e.remove());$('#realCables').innerHTML='';$('#realMedal').textContent='';trayRender();targets();score()}
$('#realZoom').onclick=()=>stage.classList.toggle('zoom');
trayRender();targets();score();})();
