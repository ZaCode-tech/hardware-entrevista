/* Simulador fotorrealista — IIFE isolada (script.js/interativo.js declaram $ no global) */
(()=>{
'use strict';
const $=s=>document.querySelector(s);
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
const RADIUS=()=> (innerWidth<640||matchMedia('(pointer:coarse)').matches)?95:78; /* raio generoso de encaixe */
function dica(texto,tipo){try{window.dispatchEvent(new CustomEvent('professor:dica',{detail:{texto:String(texto).replace(/<[^>]+>/g,''),tipo:tipo||'dica'}}))}catch(e){}}
function emitState(){try{window.dispatchEvent(new CustomEvent('realista:estado',{detail:{plat,done:[...done],cables:[...cablesDone],err,total:total(),pecas:P.filter(x=>!x.plat||x.plat===plat).map(x=>({id:x.id,n:x.n,label:x.label})),cabos:C.map(x=>({id:x.id,n:x.n,label:x.label}))}}))}catch(e){}}
/* x,y = centro final no gabinete (%), w = largura (% da cena), z = camada acima da placa */
/* x,y = centro final no gabinete (%), w = largura (% da cena), z = camada acima da placa.
   tx,ty = ponto-alvo (deslocado do centro p/ alvos não se sobreporem), tl = rótulo visível
   do alvo, lab = lado do rótulo, tagx,tagy = pílula "✓ peça" depois de instalada. */
const P=[
{id:'placa',n:'Placa-mãe ATX',tag:'PLACA',tl:'Placa-mãe',img:'img/placa-mae-real.png',x:35.8,y:42.1,w:42.5,z:2,tx:16,ty:44,lab:'down',tagx:12,tagy:57.5,need:[],label:'Bandeja do gabinete',ok:'Placa parafusada nos espaçadores, I/O shield encaixado. Espaçador fora do furo = curto atrás da placa.'},
{id:'cpu-amd',n:'CPU AMD Ryzen',tag:'CPU',tl:'Socket AM5',img:'img/cpu-amd.png',x:37.4,y:32.6,w:8.5,z:4,tx:37.4,ty:32.6,lab:'left',tagx:24,tagy:26,need:['placa'],plat:'amd',label:'Socket AM5',ok:'Triângulo com triângulo, CPU assentou sem força e a alavanca travou. AM5 é LGA: pinos no socket, contatos na CPU.'},
{id:'cpu-intel',n:'CPU Intel Core',tag:'CPU',tl:'Socket LGA1700',img:'img/cpu-intel.png',x:37.4,y:32.6,w:8.5,z:4,tx:37.4,ty:32.6,lab:'left',tagx:24,tagy:26,need:['placa'],plat:'intel',label:'Socket LGA1700',ok:'Entalhes alinhados, CPU assentou e a trava fechou sem forçar. Pino torto no LGA é prejuízo — nunca empurre.'},
{id:'cooler',n:'Cooler + pasta',tag:'COOLER',tl:'Sobre a CPU',img:'img/cooler-real.png',x:37.4,y:32.6,w:18.5,z:8,tx:37.4,ty:32.6,lab:'left',tagx:37.4,tagy:19.8,need:['cpu'],label:'Sobre a CPU',ok:'Pasta no centro, parafusos em X aos poucos, cabo no CPU_FAN. Apertar um lado só empena o contato.'},
{id:'ram',n:'RAM 2×16GB',tag:'RAM',tl:'RAM A2+B2',img:'img/ram-vertical.png',x:49.3,y:31.9,w:4.2,z:5,tx:49.3,ty:31.9,lab:'up',tagx:49.3,tagy:42.8,need:['placa'],label:'Slots A2 + B2',ok:'Dual channel em A2+B2, travas fecharam com clique. Depois ative XMP/EXPO na BIOS.'},
{id:'gpu',n:'Placa de vídeo',tag:'GPU',tl:'PCIe x16',img:'img/gpu-side.png',x:35.5,y:50.2,w:37,flip:1,z:7,tx:30,ty:52,lab:'down',tagx:28,tagy:56.5,need:['placa'],label:'PCIe x16',ok:'GPU no PCIe x16 principal, trava fechou e bracket parafusado. Cabo do monitor vai nela, não na placa-mãe.'},
{id:'nvme',n:'SSD NVMe M.2',tag:'NVMe',tl:'M.2 NVMe',img:'img/nvme-real.png',x:29,y:44.2,w:13,z:9,tx:29,ty:44.2,lab:'left',tagx:17.5,tagy:40.5,need:['placa'],label:'Slot M.2',ok:'NVMe entrou a 30°, deitou e o parafuso/dissipador prendeu. Sem forçar o conector.'},
{id:'fonte',n:'Fonte modular',tag:'FONTE',tl:'Fonte',img:'img/fonte-real.png',x:20,y:75,w:19,z:8,tx:20,ty:75,lab:'down',tagx:20,tagy:83.8,need:[],label:'Baia da fonte',ok:'Fonte com ventoinha para baixo, parafusada atrás. Nunca misture cabos modulares de outra fonte.'},
{id:'ssd',n:'SSD SATA 2.5"',tag:'SSD',tl:'SSD 2.5"',img:'img/ssd-real.png',x:43.5,y:75.5,w:10,z:8,tx:43.5,ty:72,lab:'left',tagx:42.5,tagy:83.8,need:[],label:'Baia 2.5"',ok:'SSD parafusado na baia. Falta cabo de dados SATA e energia SATA — etapa de cabos.'},
{id:'hd',n:'HD 3.5"',tag:'HD',tl:'HD 3.5"',img:'img/hd-real.png',x:55.5,y:75.5,w:10.5,z:8,tx:55.5,ty:72,lab:'up',tagx:56.5,tagy:83.8,need:[],label:'Baia 3.5"',ok:'HD preso sem folga para não vibrar. Dados + energia SATA na etapa de cabos.'},
{id:'fan',n:'Fans do gabinete',tag:'FANS',tl:'Fans',img:'img/fan-real.png',x:61,y:37,w:11,z:9,tx:61.5,ty:57,lab:'up',tagx:63,tagy:54.8,need:['placa'],label:'Frente do gabinete',ok:'Fans frontais puxando ar para dentro; traseiro/topo expulsando. Fluxo: frente entra, trás sai.'}];
/* from = chip do plugue estacionado em faixa livre (topo/base, sem cobrir peça nem outro chip);
   origin/via = rota final do cabo já conectado (sai da fonte/header, fino, por canal lateral);
   to = conector, tl/lab = rótulo visível do alvo, w = espessura relativa do cabo. */
const C=[
{id:'c24',n:'24 pinos',short:'ATX 24P',from:[37,89.3],origin:[32,72],via:[[48,70],[57,58],[57,40]],to:[56.5,35],tl:'ATX 24',lab:'left',w:1.7,need:['fonte','placa'],label:'ATX 24 pinos',col:'#e2e8f0',ok:'24 pinos encaixado até o clique da trava. É o cabo mais grosso da fonte.'},
{id:'ceps',n:'EPS 4+4 CPU',short:'EPS 4+4',from:[14,89.3],origin:[18,67],via:[[12.5,50],[12.5,26]],to:[26.8,19.8],tl:'EPS 8',lab:'left',w:1.25,need:['fonte','placa'],label:'EPS 8 pinos',col:'#f59e0b',ok:'EPS 4+4 no topo da placa. Não confunda com PCIe 6+2 da GPU: encaixe e pinagem diferem.'},
{id:'cgpu',n:'PCIe 6+2 GPU',short:'PCIe GPU',from:[62,89.3],origin:[30,70],via:[[42,66],[48,56]],to:[48,44.5],tl:'GPU 6+2',lab:'down',w:1.25,need:['fonte','gpu'],label:'Energia da GPU',col:'#fb7185',ok:'PCIe 6+2 na placa de vídeo até travar. Sem ele: sem vídeo ou PC desligando em jogo.'},
{id:'csatap',n:'SATA energia',short:'SATA ⚡',from:[14,95.8],origin:[32,76],via:[[41,73]],to:[48.5,68],tl:'SATA energia',lab:'down',w:.85,need:['fonte','ssd'],label:'Energia SATA',col:'#facc15',ok:'Energia SATA (15 pinos, conector largo) no SSD/HD.'},
{id:'csatad',n:'SATA dados',short:'SATA dados',from:[37,95.8],origin:[40,64],via:[[36,66]],to:[38,69],tl:'SATA dados',lab:'left',w:.7,need:['placa','ssd'],label:'Dados SATA',col:'#38bdf8',ok:'Dados SATA (7 pinos, cabo fino) da placa ao SSD. Porta SATA pode ser desativada por M.2 — confira o manual.'},
{id:'cfan',n:'CPU_FAN',short:'CPU_FAN',from:[30,8.5],origin:[43,24],via:[[48,20.5]],to:[51,19.8],tl:'CPU_FAN',lab:'up',w:.65,need:['cooler'],label:'CPU_FAN',col:'#22d3ee',ok:'Cooler no CPU_FAN: a placa monitora rotação e avisa se parar.'},
{id:'ccha',n:'CHA_FAN',short:'CHA_FAN',from:[55,8.5],origin:[61,52],via:[[54,58]],to:[43,60],tl:'CHA_FAN',lab:'right',w:.65,need:['fan'],label:'CHA_FAN',col:'#2dd4bf',ok:'Fans do gabinete no CHA_FAN, curva controlada pela BIOS.'},
{id:'cfp',n:'Front panel',short:'Front SW',from:[62,95.8],origin:[63,63],via:[[50,65]],to:[33.5,63],tl:'Front panel',lab:'left',w:.6,need:['placa'],label:'Front panel',col:'#a5b4fc',ok:'Power SW, Reset, LEDs conforme manual. Polaridade só importa nos LEDs.'}];
let plat='amd',done=new Set(),err=0,sel=null,cablesDone=new Set();
const stage=$('#realStage'),tray=$('#realTray'),feed=$('#realFeed'),inner=$('#realInner');
if(!stage||!tray||!feed||!inner)return;
const wrap=stage.closest('.real-wrap');
const total=()=>P.filter(p=>!p.plat||p.plat===plat).length+C.length;
function say(h,bad){feed.innerHTML=h;feed.scrollTop=0;feed.classList.remove('shake');
 if(bad){void feed.offsetWidth;feed.classList.add('shake')}
 dica(h,bad?'erro':(/✓|Ligou de primeira/.test(h)?'acerto':'dica'));}
function score(){const d=done.size+cablesDone.size;$('#realScore').textContent=d+'/'+total()+' instalados · '+err+' erros';$('#realBar').style.width=(d/total()*100)+'%';
 if(!(total()===18&&d===18))$('#realMedal').textContent='';
 if(total()===18&&d===18){$('#realMedal').textContent='🏅 PC montado e cabeado! Medalha de técnico de bancada.';
  say('<b>✓ Ligou de primeira.</b> POST ok, fans girando, vídeo na GPU — e dá pra ver cada peça no gabinete. Na entrevista, explique a ordem: placa, CPU, cooler, RAM, GPU, armazenamento, fonte e cabos por último.');
  try{localStorage.setItem('hw-realista','done')}catch(e){}}emitState()}
/* trava o scroll da página durante o arrasto; auto-scroll só se o dedo encostar na borda */
let lockCount=0,edgeTimer=null,edgeDir=0;
function lockScroll(on){lockCount=Math.max(0,lockCount+(on?1:-1));
 document.documentElement.classList.toggle('real-dragging',lockCount>0);
 if(!on){edgeDir=0;if(edgeTimer){clearInterval(edgeTimer);edgeTimer=null}}}
function edgeScroll(clientY){const m=54;edgeDir=clientY<m?-1:(clientY>innerHeight-m?1:0);
 if(edgeDir&&!edgeTimer)edgeTimer=setInterval(()=>{if(edgeDir)window.scrollBy(0,edgeDir*14)},16);
 if(!edgeDir&&edgeTimer){clearInterval(edgeTimer);edgeTimer=null}}
function ensureVisible(){if(!wrap)return;const r=wrap.getBoundingClientRect();
 if(r.top<54||r.bottom>innerHeight+4)wrap.scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'start'})}
function targets(){inner.querySelectorAll('.real-target').forEach(e=>e.remove());
 const cpuDone=[...done].some(d=>d.startsWith('cpu'));
 P.filter(p=>(!p.plat||p.plat===plat)&&!done.has(p.id)&&(p.id!=='cooler'||cpuDone)).forEach(p=>{
  const b=document.createElement('button');b.type='button';
  b.className='real-target lab-'+(p.lab||'up')+((p.id.startsWith('cpu')||p.id==='cooler')?' small':'');
  b.style.left=(p.tx??p.x)+'%';b.style.top=(p.ty??p.y)+'%';b.dataset.id=p.id;
  b.setAttribute('aria-label',p.label);b.innerHTML='<span class="tag">'+(p.tl||p.label)+'</span>';
  b.onclick=()=>{if(sel)flyInstall(sel,p.id);else say('<b>'+p.label+'.</b> Arraste a peça certa da bandeja até aqui — ou toque na peça e depois neste ponto.')};
  inner.appendChild(b)});
 C.filter(c=>!cablesDone.has(c.id)&&c.need.every(n=>done.has(n))).forEach(c=>{
  const b=document.createElement('button');b.type='button';b.className='real-target lab-'+(c.lab||'up');
  b.style.left=c.to[0]+'%';b.style.top=c.to[1]+'%';b.dataset.cable=c.id;
  b.setAttribute('aria-label',c.label);b.innerHTML='<span class="tag">'+(c.tl||c.label)+'</span>';
  b.onclick=()=>say('<b>'+c.label+'.</b> Puxe o plugue <b>'+c.n+'</b> até este ponto e solte perto dele — ele encaixa sozinho.');
  inner.appendChild(b)});}
function trayRender(){tray.innerHTML='';
 P.filter(p=>!p.plat||p.plat===plat).forEach(p=>{
  const d=document.createElement('div');
  d.className='real-card'+(done.has(p.id)?' done':'')+(sel===p.id?' sel':'');
  d.dataset.id=p.id;d.setAttribute('role','button');d.tabIndex=done.has(p.id)?-1:0;
  d.setAttribute('aria-label','Instalar '+p.n);
  d.innerHTML='<img src="'+p.img+'" alt="" draggable="false"><b>'+p.n+'</b>';
  d.addEventListener('pointerdown',e=>startDrag(e,p));
  d.addEventListener('click',()=>{if(d.dataset.dragged)return;
   sel=sel===p.id?null:p.id;trayRender();
   if(sel)say('<b>'+p.n+' na mão.</b> Agora toque no ponto pulsante de <b>'+p.label+'</b> — ou arraste a foto até lá.')});
  d.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();d.click()}});
  tray.appendChild(d)});}
function missing(p){return p.need.filter(n=>n==='cpu'?!([...done].some(d=>d.startsWith('cpu'))):!done.has(n))}
function validate(id,targetId){const p=P.find(x=>x.id===id);if(!p||done.has(id))return 'done';
 if(p.plat&&p.plat!==plat)return '<b>Plataforma errada.</b> Essa CPU não encaixa no socket '+(plat==='amd'?'AM5':'LGA1700')+'. Socket, chipset e BIOS precisam combinar.';
 const m=missing(p);
 if(m.length){const names=m.map(n=>n==='cpu'?'a CPU':(P.find(x=>x.id===n)||{}).n||n);
  return '<b>Ordem errada.</b> Antes de '+p.n+', instale: '+names.join(', ')+'. Na bancada, ordem evita retrabalho e dano.'}
 if(id!==targetId){const t=P.find(x=>x.id===targetId);
  return '<b>Lugar errado.</b> '+p.n+' não vai em '+(t?t.label:'aí')+'. Vai em: <b>'+p.label+'</b>.'}
 return null}
function placePiece(p){ /* a peça FICA visível no gabinete, acumulando com as outras */
 if(p.id==='placa'){$('#realBoard').classList.add('on')}
 else if(p.id==='fan'){ /* dois fans frontais empilhados */
  [27.5,46.5].forEach(y=>{const im=document.createElement('img');im.src=p.img;im.alt=p.n;
   im.className='real-piece';im.dataset.piece=p.id;
   im.style.cssText='left:'+p.x+'%;top:'+y+'%;width:'+p.w+'%;z-index:'+p.z;
   inner.appendChild(im)})}
 else if(p.id==='ram'){[47.5,51].forEach(x=>{const im=document.createElement('img');im.src=p.img;im.alt=p.n;
   im.className='real-piece';im.dataset.piece=p.id;
   im.style.cssText='left:'+x+'%;top:'+p.y+'%;width:'+p.w+'%;z-index:'+p.z;
   inner.appendChild(im)})}
 else{const im=document.createElement('img');im.src=p.img;im.alt=p.n;
  im.className='real-piece';im.dataset.piece=p.id;
  im.style.cssText='left:'+p.x+'%;top:'+p.y+'%;width:'+p.w+'%;z-index:'+p.z+';--rot:'+(p.rot||0)+'deg;--sy:'+(p.flip?-1:1);
  inner.appendChild(im)}
 const tag=document.createElement('span');tag.className='real-piece-tag';tag.dataset.piece=p.id;
 tag.textContent='✓ '+p.tag;
 tag.style.left=(p.tagx??p.x)+'%';tag.style.top=(p.tagy??Math.min(94,p.y+8.5))+'%';
 inner.appendChild(tag);}
function commitInstall(p){const antes=new Set(C.filter(c=>!cablesDone.has(c.id)&&c.need.every(n=>done.has(n))).map(c=>c.id));
 done.add(p.id);sel=null;placePiece(p);
 const novos=C.filter(c=>!antes.has(c.id)&&!cablesDone.has(c.id)&&c.need.every(n=>done.has(n)));
 say('<b>✓ '+p.n+' instalado no gabinete.</b> '+p.ok+(novos.length?' <b>Plugue liberado:</b> '+novos.map(c=>c.short).join(', ')+' — chip na faixa livre (topo/base da cena), arraste até o conector com o mesmo rótulo.':''));
 trayRender();targets();plugs();score();}
function tryInstall(id,targetId){const bad=validate(id,targetId);
 if(bad==='done')return false;
 if(bad){err++;say(bad,1);score();return false}
 commitInstall(P.find(x=>x.id===id));return true}
/* voa da bandeja/dedo até a posição final e só então a peça assenta e fica */
function flyInstall(id,targetId,fromRect){const p=P.find(x=>x.id===id);if(!p)return;
 const bad=validate(id,targetId);
 if(bad){tryInstall(id,targetId);return}
 const card=tray.querySelector('[data-id="'+id+'"] img');
 const r0=fromRect||(card?card.getBoundingClientRect():null);
 if(REDUCED||!r0){commitInstall(p);return}
 const sr=inner.getBoundingClientRect(); /* correto mesmo com a lupa ligada */
 const ghost=document.createElement('img');ghost.src=p.img;ghost.className='real-ghost flying';
 ghost.style.width=Math.max(56,r0.width)+'px';
 ghost.style.left=(r0.left+r0.width/2)+'px';ghost.style.top=(r0.top+r0.height/2)+'px';
 document.body.appendChild(ghost);lockScroll(true);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  ghost.style.width=(sr.width*p.w/100)+'px';
  ghost.style.left=(sr.left+sr.width*p.x/100)+'px';
  ghost.style.top=(sr.top+sr.height*p.y/100+ghost.offsetHeight*.46)+'px';
  ghost.style.transform='translate(-50%,-96%) rotate('+(p.rot||0)+'deg)'}));
 setTimeout(()=>{ghost.remove();lockScroll(false);commitInstall(p)},470);}
function cablePath(c){const pts=[c.origin||c.from,...(c.via||[]),c.to];
 let d='M '+pts[0][0]+' '+pts[0][1];
 for(let i=1;i<pts.length-1;i++){const[x,y]=pts[i],[px,py]=pts[i-1],[nx,ny]=pts[i+1];
  const r=2.6,d1=Math.hypot(x-px,y-py)||1,d2=Math.hypot(nx-x,ny-y)||1;
  const ax=x-(x-px)/d1*Math.min(r,d1/2),ay=y-(y-py)/d1*Math.min(r,d1/2);
  const bx=x+(nx-x)/d2*Math.min(r,d2/2),by=y+(ny-y)/d2*Math.min(r,d2/2);
  d+=' L '+ax.toFixed(2)+' '+ay.toFixed(2)+' Q '+x+' '+y+' '+bx.toFixed(2)+' '+by.toFixed(2)}
 return d+' L '+pts[pts.length-1][0]+' '+pts[pts.length-1][1]}
function drawCable(c){const svg=$('#realCables');const ns='http://www.w3.org/2000/svg';
 const k=c.w||1; /* viewBox 100: 0.5 un. ≈ 3px numa cena de 620px — cabo fino, não mangueira */
 [['rgba(0,0,0,.8)',.72*k],['#1f2937',.52*k],[c.col,.2*k]].forEach(([col,w])=>{
  const path=document.createElementNS(ns,'path');
  path.setAttribute('d',cablePath(c));path.setAttribute('stroke',col);
  path.setAttribute('stroke-width',w);path.dataset.cable=c.id;
  let len=60;try{len=path.getTotalLength()}catch(e){}
  if(!REDUCED){path.style.strokeDasharray=len;path.style.strokeDashoffset=len}
  svg.appendChild(path);
  if(!REDUCED)requestAnimationFrame(()=>{path.style.transition='stroke-dashoffset .8s ease';path.style.strokeDashoffset='0'})});
 const plug=document.createElement('div');plug.className='real-plug fitted';plug.dataset.fitted=c.id;
 plug.style.left=c.to[0]+'%';plug.style.top=c.to[1]+'%';plug.textContent='✓';plug.title=c.n+' conectado';
 inner.appendChild(plug);}
function plugs(){inner.querySelectorAll('.real-plug[data-drag]').forEach(e=>e.remove());
 C.filter(c=>!cablesDone.has(c.id)&&c.need.every(n=>done.has(n))).forEach(c=>{
  const d=document.createElement('div');d.className='real-plug';d.dataset.drag=c.id;
  d.style.left=c.from[0]+'%';d.style.top=c.from[1]+'%';d.textContent=c.short;
  d.title='Arraste até '+c.label;
  d.addEventListener('pointerdown',e=>{e.preventDefault();ensureVisible();lockScroll(true);d.classList.add('dragging');
   try{d.setPointerCapture(e.pointerId)}catch(err2){}
   const move=ev=>{ev.preventDefault();edgeScroll(ev.clientY);
    const r=inner.getBoundingClientRect();
    d.style.left=Math.min(97,Math.max(3,(ev.clientX-r.left)/r.width*100))+'%';
    d.style.top=Math.min(97,Math.max(3,(ev.clientY-r.top)/r.height*100))+'%';
    const hot=closestTarget(ev,'.real-target[data-cable]');
    inner.querySelectorAll('.real-target[data-cable]').forEach(t=>t.classList.toggle('hot',t===hot))};
   const up=ev=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);
    removeEventListener('pointercancel',up);lockScroll(false);d.classList.remove('dragging');
    inner.querySelectorAll('.real-target').forEach(t=>t.classList.remove('hot'));
    const mine=inner.querySelector('.real-target[data-cable="'+c.id+'"]');
    const nearMine=mine&&distTo(ev,mine)<RADIUS()+25;
    const t=closestTarget(ev,'.real-target[data-cable]');
    if(nearMine||(t&&t.dataset.cable===c.id)){
     cablesDone.add(c.id);d.remove();drawCable(c);
     say('<b>✓ Cabo '+c.n+' conectado.</b> '+c.ok);targets();plugs();score()}
    else{err++;d.style.left=c.from[0]+'%';d.style.top=c.from[1]+'%';
     say('<b>Conector errado.</b> O cabo '+c.n+' vai em <b>'+c.label+'</b>. Solte perto do ponto pulsante dele que ele encaixa. Confira o formato e a trava antes de forçar.',1);score()}};
   addEventListener('pointermove',move,{passive:false});
   addEventListener('pointerup',up);addEventListener('pointercancel',up)});
  inner.appendChild(d)});}
function distTo(ev,el){const r=el.getBoundingClientRect();
 return Math.hypot(ev.clientX-(r.left+r.width/2),ev.clientY-(r.top+r.height/2))}
function closestTarget(ev,selector){let best=null,bd=RADIUS();
 inner.querySelectorAll(selector).forEach(t=>{const d=distTo(ev,t);if(d<bd){bd=d;best=t}});
 return best}
function startDrag(e,p){if(done.has(p.id))return;ensureVisible();
 const sx=e.clientX,sy=e.clientY;let ghost=null,moved=false,locked=false;
 const card=e.currentTarget;
 const move=ev=>{ev.preventDefault();
  if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)<8)return;
  if(!moved){moved=true;card.dataset.dragged='1';lockScroll(true);locked=true;
   ghost=document.createElement('img');ghost.src=p.img;ghost.className='real-ghost';
   ghost.style.width='104px';document.body.appendChild(ghost)}
  edgeScroll(ev.clientY);
  ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px';
  const hot=closestTarget(ev,'.real-target[data-id]');
  inner.querySelectorAll('.real-target').forEach(t=>t.classList.toggle('hot',t===hot));
  ghost.style.width=hot?'136px':'104px';
  /* sobre o M.2 a peça arrastada fica translúcida: o rótulo continua legível */
  ghost.style.opacity=(hot&&hot.dataset.id==='nvme')?'.3':'1'};
 const up=ev=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);
  removeEventListener('pointercancel',up);
  if(locked)lockScroll(false);
  inner.querySelectorAll('.real-target').forEach(t=>t.classList.remove('hot'));
  if(!moved)return;
  const gr=ghost?ghost.getBoundingClientRect():null;
  const mine=inner.querySelector('.real-target[data-id="'+p.id+'"]');
  const nearMine=mine&&distTo(ev,mine)<RADIUS()+25; /* soltou perto do certo: encaixa */
  const t=closestTarget(ev,'.real-target[data-id]');
  if(ghost)ghost.remove();
  if(nearMine)flyInstall(p.id,p.id,gr);
  else if(t)tryInstall(p.id,t.dataset.id);
  else say('<b>'+p.n+' voltou pra bandeja.</b> Solte a foto perto do ponto pulsante de <b>'+p.label+'</b> (não precisa acertar o centro) — ou toque na peça e depois no ponto.');
  setTimeout(()=>delete card.dataset.dragged,80)};
 addEventListener('pointermove',move,{passive:false});
 addEventListener('pointerup',up);addEventListener('pointercancel',up);}
$('#realAmd').onclick=()=>setPlat('amd');$('#realIntel').onclick=()=>setPlat('intel');
function setPlat(p){plat=p;$('#realAmd').classList.toggle('active',p==='amd');
 $('#realIntel').classList.toggle('active',p==='intel');reset();
 say('Plataforma <b>'+(p==='amd'?'AMD AM5':'Intel LGA1700')+'</b>. Cena e bandeja ficam na tela: arraste a placa-mãe para dentro do gabinete e ela fica lá.')}
$('#realReset').onclick=()=>{reset();say('Desmontado. Comece pela placa-mãe, conferindo os espaçadores.')};
function reset(){done=new Set();cablesDone=new Set();err=0;sel=null;
 $('#realBoard').classList.remove('on');
 inner.querySelectorAll('.real-piece,.real-piece-tag,.real-plug').forEach(e=>e.remove());
 $('#realCables').innerHTML='';$('#realMedal').textContent='';
 trayRender();targets();score()}
$('#realZoom').onclick=()=>stage.classList.toggle('zoom');
trayRender();targets();score();
setTimeout(emitState,0); /* motionsites.js escuta depois deste script */
window.addEventListener('realista:pedir-estado',emitState);
})();
