/* ===== Inspirações MotionSites — ideias próprias, sem copiar código/assets =====
   Noah (recibo+boot) · Autoforge (etapas+watts) · Exploded (peça gigante)
   Feltling (legenda typewriter+chips) · Nously (partículas com a voz) */
(()=>{
'use strict';
const $=(s,c)=>(c||document).querySelector(s);
const $$=(s,c)=>Array.from((c||document).querySelectorAll(s));
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
function profFalar(texto){try{
  if(window.ProfessorCircuito&&window.ProfessorCircuito.responder)window.ProfessorCircuito.responder(texto);
  else window.dispatchEvent(new CustomEvent('professor:dica',{detail:{texto,tipo:'info'}}));
}catch(e){}}

/* ================= 1+2) Noah + Autoforge no simulador realista ================= */
const WATTS={'placa':35,'cpu-amd':105,'cpu-intel':125,'cooler':8,'ram':10,'gpu':220,'nvme':8,'fonte':0,'ssd':5,'hd':8,'fan':12};
const FONTE_W=650;
const ETAPAS=[
 {id:'placa',n:'Placa-mãe',feito:s=>s.done.includes('placa')},
 {id:'cpu',n:'CPU',feito:s=>s.done.some(d=>d.startsWith('cpu'))},
 {id:'ram',n:'RAM',feito:s=>s.done.includes('ram')},
 {id:'gpu',n:'GPU',feito:s=>s.done.includes('gpu')},
 {id:'fonte',n:'Fonte',feito:s=>s.done.includes('fonte')},
 {id:'cabos',n:'Cabos',feito:s=>s.cabos.length>0&&s.cables.length>=s.cabos.length},
 {id:'boot',n:'Boot',feito:s=>s.bootOk}
];
let estado={plat:'amd',done:[],cables:[],err:0,total:18,pecas:[],cabos:[],bootOk:false};
const wrap=$('#realista .real-wrap'),stage=$('#realStage');
let stepsEl,wattsEl,receiptEl,bootPill,bootFlash;
function wattsTotal(){return estado.done.reduce((a,id)=>a+(WATTS[id]||0),0)}
function faltam(){
  const p=estado.pecas.filter(x=>!estado.done.includes(x.id)).map(x=>x.n);
  const c=estado.cabos.filter(x=>!estado.cables.includes(x.id)).map(x=>x.n);
  return {pecas:p,cabos:c,total:p.length+c.length};
}
function buildSimUI(){
  if(!wrap||!stage||wrap.dataset.ms)return;wrap.dataset.ms='1';
  stepsEl=document.createElement('div');stepsEl.className='ms-steps';
  stepsEl.setAttribute('aria-label','Etapas da montagem');
  stepsEl.innerHTML=ETAPAS.map((e,i)=>'<span class="ms-step" data-etapa="'+e.id+'"><i>'+(i+1)+'</i>'+e.n+'</span>').join('');
  const top=$('.real-top',wrap);
  if(top)top.after(stepsEl);else wrap.prepend(stepsEl);
  wattsEl=document.createElement('div');wattsEl.className='ms-watts';wattsEl.setAttribute('aria-live','polite');
  stepsEl.after(wattsEl);
  bootPill=document.createElement('button');bootPill.type='button';bootPill.className='ms-boot-pill';
  bootPill.innerHTML='0/18 peças · Testar boot ⏻';
  bootPill.onclick=testarBoot;
  stage.appendChild(bootPill);
  bootFlash=document.createElement('div');bootFlash.className='ms-boot-flash';bootFlash.setAttribute('aria-hidden','true');
  bootFlash.innerHTML=''; /* texto BOOT OK só entra no DOM num boot válido 18/18 */
  stage.appendChild(bootFlash);
  receiptEl=document.createElement('div');receiptEl.className='ms-receipt';
  receiptEl.setAttribute('aria-label','Ficha de inventário da build');
  const medal=$('#realMedal',wrap);
  if(medal)medal.after(receiptEl);else wrap.appendChild(receiptEl);
  renderSim();
}
function testarBoot(){
  const f=faltam();
  const d=estado.done.length+estado.cables.length;
  /* 18/18 de verdade: estado já carregado (10 peças + 8 cabos) e tudo instalado.
     Sem isso, faltam() daria 0 antes do 1º estado e ligaria o BOOT OK cedo. */
  if(!(estado.total===18&&d===18&&estado.pecas.length+estado.cabos.length===18&&f.total===0)){
    const prox=f.pecas[0]||(f.cabos[0]?'cabo '+f.cabos[0]:null);
    profFalar('Ainda não liga, e eu te digo o porquê: faltam '+(18-d)+' itens para o boot. O próximo da ordem é '+(prox||'a próxima peça')+'. Instala ele no ponto pulsante que a gente continua.');
    bootPill.animate&&!REDUCED&&bootPill.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:380});
    return;
  }
  estado.bootOk=true;
  bootFlash.innerHTML='<div class="ms-boot-card"><b>BOOT OK ✓</b><span>POST passou · vídeo na GPU · fans girando</span></div>';
  bootFlash.classList.add('on');
  setTimeout(()=>{bootFlash.classList.remove('on');bootFlash.innerHTML=''},3400);
  profFalar('Boot OK! POST passou de primeira: processador reconhecido, memória em dual channel, vídeo saindo pela placa de vídeo e fans girando. É exatamente essa sequência que você conta na entrevista: montar na ordem, cabear por último e testar com método.');
  renderSim();
}
function renderSim(){
  if(!stepsEl)return;
  const d=estado.done.length+estado.cables.length;
  const completo=estado.total===18&&d===18;
  if(!completo)estado.bootOk=false; /* BOOT OK nunca antes de 18/18, sem resíduo */
  /* etapas: feita / atual (primeira não feita) / pendente */
  let atualMarcada=false;
  ETAPAS.forEach(e=>{
    const el=stepsEl.querySelector('[data-etapa="'+e.id+'"]');if(!el)return;
    const feito=e.feito(estado);
    el.classList.toggle('feito',feito);
    el.classList.toggle('atual',!feito&&!atualMarcada);
    if(!feito)atualMarcada=true;
    const i=el.querySelector('i');if(i)i.textContent=feito?'✓':String(ETAPAS.indexOf(e)+1);
  });
  /* watts ao vivo */
  const w=wattsTotal(),pct=Math.min(100,Math.round(w/FONTE_W*100));
  const recomendada=Math.max(450,Math.ceil(w*1.4/50)*50);
  const fonteInstalada=estado.done.includes('fonte');
  let cls='',msg;
  if(w>FONTE_W){cls='perigo';msg='⚠ Fonte insuficiente: a build pede ~'+w+'W e a fonte é de '+FONTE_W+'W. Troque por uma de pelo menos '+recomendada+'W antes de ligar.'}
  else if(fonteInstalada&&w>FONTE_W*.8){cls='alerta';msg='⚠ Perto do limite: ~'+w+'W numa fonte de '+FONTE_W+'W ('+pct+'%). Funciona, mas sem folga para upgrade de GPU.'}
  else if(fonteInstalada){msg='Fonte de '+FONTE_W+'W com folga saudável: build em ~'+w+'W ('+pct+'% da fonte). Margem boa para pico e upgrade.'}
  else{msg=w?'Consumo estimado até aqui: ~'+w+'W. Para essa build, fonte recomendada a partir de '+recomendada+'W (margem de 40%).':'Instale as peças e eu somo o consumo ao vivo para dimensionar a fonte.'}
  wattsEl.className='ms-watts'+(cls?' '+cls:'');
  wattsEl.innerHTML='<span>⚡ Consumo estimado <b>'+w+'W</b> / fonte '+FONTE_W+'W</span>'+
    '<span class="ms-wbar"><span style="width:'+pct+'%"></span></span>'+
    '<span class="ms-wmsg">'+msg+'</span>';
  /* pílula boot */
  bootPill.innerHTML=d+'/'+estado.total+' peças · '+(completo&&estado.bootOk?'Boot OK ✓':'Testar boot ⏻');
  bootPill.classList.toggle('pronto',completo&&!estado.bootOk);
  bootPill.classList.toggle('ok',completo&&estado.bootOk);
  /* ficha-recibo */
  const linhasP=estado.pecas.map(p=>{
    const ok=estado.done.includes(p.id);
    return '<li class="'+(ok?'':'pendente')+'"><span>'+(ok?'✓':'○')+'</span><span class="ms-rname">'+p.n+'</span><span class="ms-rdots"></span><span class="ms-rw">'+(p.id==='fonte'?FONTE_W+'W fonte':(WATTS[p.id]||0)+'W')+'</span></li>';
  }).join('');
  const linhasC=estado.cabos.map(c=>{
    const ok=estado.cables.includes(c.id);
    return '<li class="'+(ok?'':'pendente')+'"><span>'+(ok?'✓':'○')+'</span><span class="ms-rname">Cabo '+c.n+'</span><span class="ms-rdots"></span><span class="ms-rw">'+(ok?'ligado':'—')+'</span></li>';
  }).join('');
  receiptEl.classList.toggle('boot-ok',completo);
  receiptEl.innerHTML=
    '<h4><span>Ficha da build</span><span>'+(estado.plat==='amd'?'AMD AM5':'Intel LGA1700')+'</span></h4>'+
    '<div class="ms-rsub">Inventário · montagem realista · '+d+'/'+estado.total+' itens</div>'+
    '<ul>'+linhasP+linhasC+'</ul>'+
    '<div class="ms-rtotal"><span>CONSUMO ESTIMADO</span><span>'+w+'W / '+FONTE_W+'W</span></div>'+
    '<div class="ms-rfoot">Erros na montagem: '+estado.err+' · Fonte recomendada p/ build completa: '+recomendada+'W ou mais, com proteções — 80 Plus é eficiência, não qualidade.</div>'+
    /* carimbo só existe no DOM com 18/18 — nunca antes, nem escondido */
    (completo?'<div class="ms-rstamp">BOOT OK ✓</div>':'');
}
window.addEventListener('realista:estado',e=>{
  const d=e.detail||{};
  const antes=estado.done.length+estado.cables.length;
  estado={...estado,...d};
  if(estado.done.length+estado.cables.length<antes)estado.bootOk=false; /* desmontou */
  buildSimUI();renderSim();
});
buildSimUI();
try{window.dispatchEvent(new CustomEvent('realista:pedir-estado'))}catch(e){}

/* ================= 3) Exploded: peça gigante + nome enorme ================= */
const XPECAS=[
 {img:'img/gpu-real.png',nome:'Placa de vídeo',curto:'GPU',cor:'#f59e0b',bg:'radial-gradient(110% 130% at 50% 0%,#3a2410,#0b0705 72%)',txt:'PCIe x16 principal até a trava clicar, energia 6+2 ou 12VHPWR encaixada até o fim e cabo do monitor nela — não na placa-mãe.'},
 {img:'img/placa-mae-real.png',nome:'Placa-mãe',curto:'PLACA-MÃE',cor:'#22d3ee',bg:'radial-gradient(110% 130% at 50% 0%,#0d3049,#050b12 72%)',txt:'Onde tudo se conecta. Espaçadores alinhados com os furos, senão fecha curto atrás da placa e o PC nem liga.'},
 {img:'img/cpu-amd.png',nome:'Processador',curto:'CPU',cor:'#fb7185',bg:'radial-gradient(110% 130% at 50% 0%,#3d1220,#0d0508 72%)',txt:'Triângulo com triângulo e zero força: ele cai sozinho no socket. AM5 e LGA têm pinos na placa; AM4, na CPU.'},
 {img:'img/ram-real.png',nome:'Memória RAM',curto:'RAM',cor:'#a78bfa',bg:'radial-gradient(110% 130% at 50% 0%,#251547,#090614 72%)',txt:'Dois pentes em A2 + B2 para dual channel. DDR4 e DDR5 não se misturam: entalhe e voltagem diferem.'},
 {img:'img/nvme-real.png',nome:'SSD NVMe',curto:'NVMe',cor:'#34d399',bg:'radial-gradient(110% 130% at 50% 0%,#0b3527,#04100c 72%)',txt:'Entra inclinado a 30 graus no slot M.2, abaixa e parafusa. Slot principal usa linhas direto do processador.'},
 {img:'img/fonte-real.png',nome:'Fonte',curto:'FONTE',cor:'#facc15',bg:'radial-gradient(110% 130% at 50% 0%,#38300c,#0d0b04 72%)',txt:'EPS 4+4 alimenta a CPU, PCIe 6+2 a GPU — parecidos por fora, diferentes por dentro. Cabo modular só serve na fonte dele.'},
 {img:'img/cooler-real.png',nome:'Cooler',curto:'COOLER',cor:'#38bdf8',bg:'radial-gradient(110% 130% at 50% 0%,#0d2f47,#050c12 72%)',txt:'Pasta térmica é um grão de ervilha no centro, aperto em cruz aos poucos e cabo no CPU_FAN.'},
 {img:'img/fan-real.png',nome:'Fan PWM',curto:'FAN',cor:'#2dd4bf',bg:'radial-gradient(110% 130% at 50% 0%,#0a3532,#04100f 72%)',txt:'Fluxo com direção: entra pela frente e por baixo, sai por trás e por cima. As setas no corpo mostram o sentido.'}
];
function buildExploded(){
  const hero=$('.hero');if(!hero||$('#msExploded'))return;
  const sec=document.createElement('section');
  sec.className='ms-exploded';sec.id='msExploded';
  sec.innerHTML='<div class="ms-xname" aria-hidden="true"></div>'+
    '<div class="ms-xstage"><p class="ms-xeyebrow">Peça em destaque · toque para trocar</p>'+
    '<div class="ms-ximgwrap"><img class="ms-ximg" alt="" draggable="false"></div><div class="ms-xshadow"></div>'+
    '<div class="ms-xinfo"><h3></h3><p></p></div>'+
    '<div class="ms-xnav"><button type="button" class="ms-xbtn" data-dir="-1" aria-label="Peça anterior">←</button>'+
    '<div class="ms-xdots">'+XPECAS.map((_,i)=>'<button type="button" data-i="'+i+'" aria-label="Ver peça '+(i+1)+'"></button>').join('')+'</div>'+
    '<button type="button" class="ms-xbtn" data-dir="1" aria-label="Próxima peça">→</button></div></div>';
  const showcase=$('.fx-showcase');
  if(showcase)showcase.before(sec);else hero.after(sec);
  const img=$('.ms-ximg',sec),name=$('.ms-xname',sec),h3=$('.ms-xinfo h3',sec),p=$('.ms-xinfo p',sec);
  let idx=0,timer=null;
  function mostrar(i,animar){
    idx=(i+XPECAS.length)%XPECAS.length;
    const x=XPECAS[idx];
    const aplicar=()=>{
      sec.style.setProperty('--ms-cor',x.cor);
      sec.style.setProperty('--ms-bg',x.bg);
      name.textContent=x.curto;img.src=x.img;img.alt=x.nome;
      h3.textContent=x.nome;p.textContent=x.txt;
      $$('.ms-xdots button',sec).forEach((b,j)=>b.classList.toggle('on',j===idx));
      img.classList.remove('trocando');
    };
    if(animar&&!REDUCED){img.classList.add('trocando');setTimeout(aplicar,240)}else aplicar();
  }
  function auto(){clearInterval(timer);if(!REDUCED)timer=setInterval(()=>{
    const r=sec.getBoundingClientRect();
    if(r.bottom>0&&r.top<innerHeight&&!document.hidden)mostrar(idx+1,true);
  },5200)}
  $$('.ms-xbtn',sec).forEach(b=>b.onclick=()=>{mostrar(idx+Number(b.dataset.dir),true);auto()});
  $$('.ms-xdots button',sec).forEach(b=>b.onclick=()=>{mostrar(Number(b.dataset.i),true);auto()});
  img.onclick=()=>{mostrar(idx+1,true);auto()};
  let sx=null;
  sec.addEventListener('pointerdown',e=>{sx=e.clientX},{passive:true});
  sec.addEventListener('pointerup',e=>{
    if(sx===null)return;const dx=e.clientX-sx;sx=null;
    if(Math.abs(dx)>46){mostrar(idx+(dx<0?1:-1),true);auto()}
  },{passive:true});
  mostrar(0,false);auto();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',buildExploded,{once:true});else buildExploded();

/* ================= 4) Feltling: legenda typewriter + chips ================= */
function buildTypewriter(){
  const cap=$('#profCaption');if(!cap||cap.dataset.msType)return;cap.dataset.msType='1';
  let timer=null,ultimo='',digitando=false;
  function digitar(texto){
    if(texto===ultimo&&!digitando)return;ultimo=texto;digitando=true;
    clearInterval(timer);
    const who=cap.querySelector('.who');
    cap.innerHTML='';
    if(who)cap.appendChild(who);
    const span=document.createElement('span');span.className='ms-type';cap.appendChild(span);
    if(REDUCED||texto.length<2){span.textContent=texto;digitando=false;return}
    const caret=document.createElement('span');caret.className='ms-caret';cap.appendChild(caret);
    let i=0;const passo=Math.max(1,Math.ceil(texto.length/220));
    timer=setInterval(()=>{
      i=Math.min(texto.length,i+passo);
      span.textContent=texto.slice(0,i);
      if(i>=texto.length){clearInterval(timer);digitando=false;setTimeout(()=>caret.remove(),1400)}
    },16);
  }
  const ler=()=>{
    const clone=cap.cloneNode(true);
    const who=clone.querySelector('.who');if(who)who.remove();
    const caret=clone.querySelector('.ms-caret');if(caret)caret.remove();
    return clone.textContent.trim();
  };
  new MutationObserver(()=>{
    const t=ler();
    if(digitando&&ultimo.startsWith(t))return; /* nossa própria digitação (prefixo) */
    if(t&&t!==ultimo)digitar(t); /* fala nova interrompe a digitação */
  }).observe(cap,{childList:true,characterData:true,subtree:true});
}
function buildChips(){
  const cap=$('#profCaption');if(!cap||$('#msChips'))return;
  const box=document.createElement('div');box.className='ms-chips';box.id='msChips';
  box.innerHTML=
   '<button type="button" class="ms-chip" data-q="ram">Onde encaixa a RAM?</button>'+
   '<button type="button" class="ms-chip" data-q="devagar">Repete devagar</button>'+
   '<button type="button" class="ms-chip" data-q="agora">O que faço agora?</button>';
  cap.after(box);
  box.addEventListener('click',e=>{
    const b=e.target.closest('.ms-chip');if(!b)return;
    const est=(window.ProfessorCircuito&&window.ProfessorCircuito.estado)?window.ProfessorCircuito.estado():{};
    if(b.dataset.q==='ram'){
      profFalar('A RAM encaixa nos slots DIMM da placa-mãe, ao lado do processador. Com dois pentes, use A2 e B2 — o segundo e o quarto slot — para ativar o dual channel. Alinhe o entalhe, empurre as duas pontas até as travas fazerem clique, e depois ative XMP ou EXPO na BIOS. No simulador realista, arraste a foto da RAM até o ponto A2 mais B2.');
    }else if(b.dataset.q==='devagar'){
      if(window.ProfessorCircuito&&window.ProfessorCircuito.repetirDevagar&&est.ultima)window.ProfessorCircuito.repetirDevagar();
      else profFalar('Ainda não falei nada nesta aula. Toque em Começar aula que eu explico devagar, passo a passo.');
    }else{
      const f=faltam();
      if(est.fase==='perguntas')profFalar('Agora é sua vez: responda a pergunta que eu fiz, falando pelo microfone ou escrevendo no campo. Responda com suas palavras, como na entrevista, que eu corrijo mostrando o que faltou.');
      else if(est.fase==='falas')profFalar('Ouça a explicação da aula '+(est.aula||'')+' e toque em Continuar. No fim eu faço três perguntas e corrijo suas respostas.');
      else if(f.total>0&&estado.done.length)profFalar('Na montagem realista faltam '+f.total+' itens. O próximo é '+(f.pecas[0]||('cabo '+f.cabos[0]))+'. Arraste a peça até o ponto pulsante dela e confira a ficha da build e os watts subindo ao vivo.');
      else profFalar('Escolha uma aula e toque em Começar aula, ou vá para a montagem realista e arraste a placa-mãe para dentro do gabinete. Eu acompanho explicando cada passo.');
    }
  });
}
buildTypewriter();buildChips();

/* ================= 5) Nously: partículas pulsando com a voz ================= */
function buildVoiceParticles(){
  if(REDUCED||$('#msVoiceCanvas'))return;
  const cv=document.createElement('canvas');cv.className='ms-voice-canvas';cv.id='msVoiceCanvas';
  cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);
  const ctx=cv.getContext('2d');
  let W,H,parts=[],falando=false,raf=null,anelTimer=null;
  function size(){W=cv.width=innerWidth;H=cv.height=innerHeight}
  size();addEventListener('resize',size,{passive:true});
  function origem(){
    const av=$('.prof-float-avatar');
    if(av){const r=av.getBoundingClientRect();if(r.width)return{x:r.left+r.width/2,y:r.top+r.height/2}}
    const st=$('#profAvatar');
    if(st){const r=st.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}}
    return{x:W-70,y:H-70};
  }
  function spawn(n){
    const o=origem();
    for(let i=0;i<n;i++){
      const a=Math.random()*Math.PI*2,v=.6+Math.random()*2.1;
      parts.push({x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.7,r:1.4+Math.random()*2.6,life:1,decay:.011+Math.random()*.014,cor:Math.random()<.55?'34,211,238':'245,158,11'});
    }
    if(parts.length>240)parts.splice(0,parts.length-240);
  }
  function anel(){
    const o=origem();const d=document.createElement('div');d.className='ms-voice-ring';
    d.style.left=o.x+'px';d.style.top=o.y+'px';document.body.appendChild(d);
    setTimeout(()=>d.remove(),1550);
  }
  function draw(){
    ctx.clearRect(0,0,W,H);
    if(falando&&!document.hidden)spawn(3);
    parts=parts.filter(p=>p.life>0);
    for(const p of parts){
      p.x+=p.vx;p.y+=p.vy;p.vy-=.012;p.vx*=.985;p.vy*=.985;p.life-=p.decay;
      const pulso=1+Math.sin(Date.now()/130+p.x)*.35;
      ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.4,p.r*pulso*p.life),0,6.283);
      ctx.fillStyle='rgba('+p.cor+','+(.75*p.life).toFixed(3)+')';ctx.fill();
    }
    if(falando||parts.length)raf=requestAnimationFrame(draw);
    else{raf=null;ctx.clearRect(0,0,W,H)}
  }
  window.addEventListener('professor:falando',e=>{
    falando=!!(e.detail&&e.detail.falando);
    if(falando){
      spawn(16);anel();
      clearInterval(anelTimer);anelTimer=setInterval(()=>{if(falando)anel()},1500);
      if(!raf)raf=requestAnimationFrame(draw);
    }else clearInterval(anelTimer);
  });
}
buildVoiceParticles();
})();
