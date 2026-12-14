(()=>{/* EFEITOS — Hardware na Prática · IIFE, sem colisão global */
'use strict';
const $=(s,c)=> (c||document).querySelector(s);
const $$=(s,c)=>Array.from((c||document).querySelectorAll(s));
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const COARSE=matchMedia('(pointer:coarse)').matches;
const LOW=!!(navigator.connection&&navigator.connection.saveData)||(navigator.hardwareConcurrency||8)<=2;
const HEAVY=!REDUCED&&!LOW;
const root=document.documentElement;
function ready(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn,{once:true});else fn()}

ready(()=>{
/* ============ preloader curto (<=900ms, some mesmo sem libs) ============ */
const pre=document.createElement('div');
pre.className='fx-preloader';pre.setAttribute('aria-hidden','true');
pre.innerHTML='<div class="fx-pre-inner"><div class="fx-pre-chip">⌁</div>HARDWARE NA PRÁTICA<div class="fx-pre-bar"><i></i></div></div>';
document.body.appendChild(pre);
setTimeout(()=>{pre.classList.add('done');setTimeout(()=>pre.remove(),380)},REDUCED?60:640);

/* ============ marquee de termos após o hero ============ */
const hero=$('.hero');
const TERMOS=['AM5','LGA1700','DDR5','PCIe x16','NVMe M.2','DUAL CHANNEL','XMP / EXPO','80 PLUS','POST','ESD','CPU_FAN','EPS 4+4','12VHPWR','CLEAR CMOS','FRONT PANEL','THERMAL THROTTLING'];
if(hero){
  const mq=document.createElement('div');mq.className='fx-marquee';mq.setAttribute('aria-hidden','true');
  const seq=TERMOS.map((t,i)=>'<span>'+(i%3===0?'<b>'+t+'</b>':t)+'</span><i>◆</i>').join('');
  mq.innerHTML='<div class="fx-marquee-track">'+seq+seq+'</div>';
  hero.after(mq);
}

/* ============ showcase: strip horizontal de peças reais + GPU 3D girável ============ */
const PECAS=[
 ['img/placa-mae-real.png','Placa-mãe','Onde tudo se conecta.','Confira os espaçadores do gabinete alinhados com os furos: espaçador no lugar errado fecha curto atrás da placa e o PC nem liga.'],
 ['img/cpu-amd.png','Processador','Socket certo, zero força.','Alinhe o triângulo do processador com a marca do socket. Ele cai sozinho no lugar; se precisou forçar, está errado.'],
 ['img/cooler-real.png','Cooler','Pasta e pressão uniforme.','Pasta térmica é um grão de ervilha no centro. Aperte em cruz, aos poucos, e ligue o cabo no CPU_FAN.'],
 ['img/ram-real.png','Memória RAM','Dual channel A2 + B2.','Dois pentes vão em A2 e B2 para dobrar a largura de banda. Depois ative XMP ou EXPO na BIOS.'],
 ['img/gpu-real.png','Placa de vídeo','PCIe x16 + energia até o fim.','Slot x16 principal até a trava clicar, energia PCIe encaixada sem folga e cabo do monitor na placa de vídeo, não na placa-mãe.'],
 ['img/nvme-real.png','SSD NVMe M.2','Entra a 30 graus.','Encaixe inclinado, abaixe e prenda com parafuso. Prefira o slot M.2 principal, ligado direto ao processador.'],
 ['img/ssd-real.png','SSD SATA','Dados 7 + energia 15 pinos.','Dois cabos: dados para a placa-mãe e energia da fonte. Conector em L só encaixa de um jeito, sem forçar.'],
 ['img/hd-real.png','HD mecânico','Nada de impacto ligado.','HD tem prato girando e cabeça voando sobre ele. Parafuse bem e nunca mova o gabinete com ele ligado.'],
 ['img/fonte-real.png','Fonte','EPS não é PCIe.','EPS 4+4 alimenta o processador, PCIe 6+2 alimenta a placa de vídeo. E nunca reaproveite cabo modular de outra fonte.'],
 ['img/fan-real.png','Fan PWM','Frente entra, trás sai.','As setas no corpo da fan mostram o fluxo: entrada pela frente e por baixo, saída por trás e por cima.'],
 ['img/gabinete-real.png','Gabinete','Formato e fluxo de ar.','O gabinete precisa aceitar o formato da placa, ATX, micro-ATX ou Mini-ITX, e deixar o ar atravessar sem barreira.']
];
let strip=null;
if(hero){
  const show=document.createElement('section');
  show.className='fx-showcase';show.id='fxPecas';
  show.innerHTML=
   '<div><div class="fx-show-head"><h2>Peças reais, de perto</h2><span>ARRASTE → · TOQUE P/ VIRAR</span></div>'+
   '<div class="fx-strip" aria-label="Peças reais em rolagem horizontal">'+
   PECAS.map(p=>
     '<article class="fx-part fx-flip"><div class="fx-flip-inner">'+
       '<div class="fx-flip-front"><img class="fx-part-img" src="'+p[0]+'" alt="'+p[1]+'" loading="lazy" onerror="this.style.display=\'none\'">'+
       '<h3>'+p[1]+'</h3><p>'+p[2]+'</p><span class="fx-flip-hint">VIRAR P/ DICA ↻</span></div>'+
       '<div class="fx-flip-back"><span class="tag">DICA DO PROFESSOR</span><h3>'+p[1]+'</h3><p>'+p[3]+'</p>'+
       '<button type="button" class="btn fx-ouvir" data-dica="'+p[3].replace(/"/g,'&quot;')+'">🎓 Ouvir dica</button>'+
       '<span class="fx-flip-hint">TOQUE P/ VOLTAR</span></div>'+
     '</div></article>').join('')+
   '</div></div>'+
   '<div class="fx-gpu-card"><div class="fx-show-head"><h2>Gire a placa de vídeo</h2><span>3D</span></div>'+
   '<div class="fx-gpu-stage" id="fxGpuStage" role="img" aria-label="Placa de vídeo real girável por arrasto">'+
     '<div class="fx-gpu-rot" id="fxGpuRot"><img src="img/gpu-real.png" alt="Placa de vídeo" draggable="false" onerror="this.style.display=\'none\'"><div class="fx-gpu-shine"></div></div>'+
   '</div><p class="fx-gpu-hint">◂ ARRASTE PARA GIRAR · DUPLO TOQUE RESETA ▸</p></div>';
  const mq=$('.fx-marquee');
  (mq||hero).after(show);
  strip=$('.fx-strip',show);
  /* ouvir dica -> professor flutuante (evento público) */
  $$('.fx-ouvir',show).forEach(b=>b.addEventListener('click',ev=>{
    ev.stopPropagation();
    window.dispatchEvent(new CustomEvent('professor:dica',{detail:{texto:b.dataset.dica,tipo:'info'}}));
  }));
}
/* drag-to-scroll da strip (desktop) */
if(strip&&FINE){
  let down=false,sx=0,sl=0,moved=false;
  strip.addEventListener('pointerdown',e=>{down=true;moved=false;sx=e.clientX;sl=strip.scrollLeft;strip.classList.add('dragging')},{passive:true});
  strip.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-sx;if(Math.abs(dx)>6)moved=true;strip.scrollLeft=sl-dx},{passive:true});
  const end=()=>{down=false;strip.classList.remove('dragging')};
  strip.addEventListener('pointerup',end,{passive:true});
  strip.addEventListener('pointercancel',end,{passive:true});
  strip.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopPropagation();moved=false}},true);
}
/* GPU girável por arrasto (rotateY/rotateX + brilho + inércia leve) */
const gpuStage=$('#fxGpuStage'),gpuRot=$('#fxGpuRot');
if(gpuStage&&gpuRot){
  let ry=-14,rx=6,vy=0,drag=false,px=0,py=0,raf=null;
  const apply=()=>{
    gpuRot.style.transform='rotateY('+ry.toFixed(1)+'deg) rotateX('+rx.toFixed(1)+'deg)';
    gpuRot.style.setProperty('--fx-shine',(50+ry*1.4)+'%');
  };
  const inertia=()=>{
    if(drag||REDUCED)return;
    if(Math.abs(vy)>.12){ry=Math.max(-68,Math.min(68,ry+vy));vy*=.94;apply();raf=requestAnimationFrame(inertia)}
  };
  apply();
  gpuStage.addEventListener('pointerdown',e=>{drag=true;vy=0;px=e.clientX;py=e.clientY;gpuStage.setPointerCapture&&e.pointerId!==undefined&&gpuStage.setPointerCapture(e.pointerId)},{passive:true});
  gpuStage.addEventListener('pointermove',e=>{
    if(!drag)return;
    const dx=e.clientX-px,dy=e.clientY-py;px=e.clientX;py=e.clientY;
    vy=dx*.45;ry=Math.max(-68,Math.min(68,ry+dx*.45));rx=Math.max(-22,Math.min(26,rx-dy*.25));apply();
  },{passive:true});
  const gEnd=()=>{if(!drag)return;drag=false;if(raf)cancelAnimationFrame(raf);raf=requestAnimationFrame(inertia)};
  gpuStage.addEventListener('pointerup',gEnd,{passive:true});
  gpuStage.addEventListener('pointercancel',gEnd,{passive:true});
  gpuStage.addEventListener('dblclick',()=>{ry=-14;rx=6;vy=0;apply()});
  gpuStage.dataset.cursor='Arraste';
}

/* ============ flip cards módulo/missão (hover desktop, tap mobile) ============ */
function wrapFlip(el){
  if(!el||el.dataset.fxFlip)return;
  const title=($('h3',el)||{}).textContent||'';
  const tag=($('.tag',el)||{}).textContent||'';
  const desc=($('p',el)||{}).textContent||'';
  const action=el.querySelector('button');
  const inner=document.createElement('div');inner.className='fx-flip-inner';
  const front=document.createElement('div');front.className='fx-flip-front';
  while(el.firstChild)front.appendChild(el.firstChild);
  const back=document.createElement('div');back.className='fx-flip-back';
  back.innerHTML='<span class="tag">'+tag+'</span><h3>'+title+'</h3><p>'+desc+'</p>'+
    (action?'<button type="button" class="btn primary fx-flip-action">'+action.textContent+'</button>':'')+
    '<span class="fx-flip-hint">TOQUE P/ VOLTAR</span>';
  inner.appendChild(front);inner.appendChild(back);el.appendChild(inner);
  el.classList.add('fx-flip');el.dataset.fxFlip='1';
  const backBtn=$('.fx-flip-action',back);
  if(backBtn&&action)backBtn.addEventListener('click',ev=>{
    ev.stopPropagation();el.classList.remove('flipped');
    setTimeout(()=>action.click(),REDUCED?0:180);
  });
}
function applyFlips(scope){
  $$('#cards .card, #missions .mission',scope||document).forEach(wrapFlip);
}
applyFlips();
/* tap para virar (sem roubar clique de botão/link/campo) */
document.addEventListener('click',e=>{
  const card=e.target.closest&&e.target.closest('.fx-flip');
  if(!card)return;
  if(e.target.closest('button,a,input,label,textarea,select'))return;
  if(FINE&&card.closest('#cards,#missions'))return; /* desktop: hover já vira */
  card.classList.toggle('flipped');
},{passive:true});

/* ============ scroll reveal + scramble + split h2 ============ */
const CHARS='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@$I1|!:/()[]{}<>';
function scramble(el){
  if(REDUCED||el.dataset.fxScrambled)return;
  el.dataset.fxScrambled='1';
  const cells=$$('.fx-ch',el);
  if(!cells.length)return;
  /* Sem corte/sobreposição/mudança de layout: reserva a altura do título e a
     largura EXATA de cada caractere antes de trocar glifos (fonte proporcional:
     'W' no lugar de 'i' alargava a palavra, quebrava a linha e empurrava o resto).
     Só entram glifos que cabem na célula reservada; overflow fica visível no CSS. */
  el.classList.add('fx-scrambling');
  if(el.offsetHeight)el.style.minHeight=el.offsetHeight+'px';
  const cs=getComputedStyle(el);
  const cv=scramble._cv||(scramble._cv=document.createElement('canvas').getContext('2d'));
  cv.font=cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;
  const pool=CHARS.split('').map(ch=>[ch,cv.measureText(ch).width]);
  let pending=cells.length;
  const finish=()=>{if(--pending>0)return;el.classList.remove('fx-scrambling');el.style.minHeight=''};
  cells.forEach((cell,ci)=>{
    const original=cell.textContent;
    const w=cell.getBoundingClientRect().width;
    cell.style.width=w+'px';
    const fits=pool.filter(p=>p[1]<=w+1).map(p=>p[0]);
    let frame=0;const total=10;
    const tick=()=>{
      frame++;
      if(frame<total){
        cell.textContent=fits.length?fits[Math.floor(Math.random()*fits.length)]:original;
        setTimeout(tick,34);
      }else{cell.textContent=original;cell.style.width='';finish()}
    };
    setTimeout(tick,ci*18);
  });
}
const escHtml=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
$$('.section-head h2, .fx-show-head h2').forEach(h2=>{
  if(h2.dataset.fxSplit)return;h2.dataset.fxSplit='1';
  const words=h2.textContent.trim().split(/\s+/);
  h2.setAttribute('aria-label',h2.textContent.trim());
  h2.innerHTML=words.map((w,i)=>'<span class="fx-word" aria-hidden="true"><span style="transition-delay:'+(i*65)+'ms">'+
    Array.from(w).map(ch=>'<span class="fx-ch">'+escHtml(ch)+'</span>').join('')+'</span></span>').join(' ');
});
const io=new IntersectionObserver(es=>es.forEach(en=>{
  if(!en.isIntersecting)return;
  const el=en.target;
  el.classList.add('in','fx-in');el.dataset.fxRevealed='1';
  /* limpa delay/transição do reveal p/ não atrasar tilt/hover depois */
  setTimeout(()=>{el.style.transitionDelay='';el.classList.remove('fx-reveal','fx-in')},950);
  if(el.matches('.section-head,.fx-show-head')){el.classList.add('fx-split-in');const h=$('h2',el);if(h)scramble(h)}
  if(el.tagName==='H2'){el.closest('.section-head,.fx-show-head')&&el.closest('.section-head,.fx-show-head').classList.add('fx-split-in');scramble(el)}
  io.unobserve(el);
}),{threshold:.14,rootMargin:'0px 0px -6% 0px'});
function observeFx(scope){
  $$('.reveal:not(.in), .fx-reveal:not(.fx-in), .section-head, .fx-show-head',(scope||document)).forEach(el=>io.observe(el));
}
function markDynamic(scope){
  $$('#cards .card, #missions .mission, #checkGrid .card, #tables .table-wrap',(scope||document)).forEach((el,i)=>{
    if(!el.dataset.fxRevealed&&!el.classList.contains('fx-reveal')&&!el.classList.contains('fx-in')){
      el.classList.add('fx-reveal');el.style.transitionDelay=((i%6)*55)+'ms';
    }
  });
  observeFx(scope);
}
markDynamic();observeFx();
/* cards/missões são re-renderizados (filtro, fim de missão): reaplica flip/reveal/tilt */
let moTimer=null;
const mo=new MutationObserver(()=>{
  clearTimeout(moTimer);
  moTimer=setTimeout(()=>{applyFlips();markDynamic();bindTilt()},90);
});
['cards','missions','checkGrid'].forEach(id=>{const n=document.getElementById(id);if(n)mo.observe(n,{childList:true})});

/* ============ typewriter no eyebrow do hero ============ */
const eyebrow=$('.hero .eyebrow');
if(eyebrow&&!REDUCED){
  const full=eyebrow.textContent.trim();
  eyebrow.setAttribute('aria-label',full);
  eyebrow.textContent='';eyebrow.classList.add('fx-type-caret');
  let i=0;
  const type=()=>{
    eyebrow.textContent=full.slice(0,++i);
    if(i<full.length)setTimeout(type,34);
    else setTimeout(()=>eyebrow.classList.remove('fx-type-caret'),2600);
  };
  setTimeout(type,REDUCED?0:520);
}

/* ============ parallax + scroll scrubbing (progresso, chip girando, hero) ============ */
const heroImg=$('.hero-bg img'),progress=$('#readProgress');
let ticking=false;
function onScroll(){
  if(ticking)return;ticking=true;
  requestAnimationFrame(()=>{
    ticking=false;
    const h=root, max=h.scrollHeight-h.clientHeight;
    const p=max>0?Math.min(1,Math.max(0,h.scrollTop/max)):0;
    root.style.setProperty('--fx-scroll',p.toFixed(4));
    if(progress)progress.style.width=(p*100)+'%';
    if(heroImg&&HEAVY&&h.scrollTop<innerHeight*1.2){
      heroImg.style.transform='scale(1.14) translateY('+(h.scrollTop*.22)+'px)';
    }
  });
}
addEventListener('scroll',onScroll,{passive:true});
onScroll();

/* ============ tilt 3D + botões magnéticos (só pointer fino) ============ */
function bindTilt(){
  if(!FINE||REDUCED)return;
  $$('.card,.mission,.panel,.hero-card,.fx-gpu-card').forEach(el=>{
    if(el.dataset.fxTilt)return;el.dataset.fxTilt='1';el.classList.add('fx-tilt');
    let raf=null;
    el.addEventListener('pointermove',e=>{
      if(raf)return;
      raf=requestAnimationFrame(()=>{
        raf=null;
        const r=el.getBoundingClientRect();
        const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
        el.style.transform='perspective(950px) rotateY('+(x*7).toFixed(2)+'deg) rotateX('+(-y*7).toFixed(2)+'deg) translateY(-3px)';
      });
    },{passive:true});
    el.addEventListener('pointerleave',()=>{el.style.transform='';el.style.transition='transform .45s cubic-bezier(.2,.8,.3,1)';setTimeout(()=>el.style.transition='',470)},{passive:true});
  });
}
bindTilt();
if(FINE&&!REDUCED){
  $$('.hero-cta .btn, .cta .btn, .prof-explain').forEach(btn=>{
    btn.classList.add('fx-magnetic');
    btn.addEventListener('pointermove',e=>{
      const r=btn.getBoundingClientRect();
      const x=e.clientX-r.left-r.width/2, y=e.clientY-r.top-r.height/2;
      btn.style.transform='translate('+(x*.22).toFixed(1)+'px,'+(y*.32).toFixed(1)+'px)';
    },{passive:true});
    btn.addEventListener('pointerleave',()=>{btn.style.transform=''},{passive:true});
  });
}

/* ============ ripple nos botões ============ */
document.addEventListener('pointerdown',e=>{
  const btn=e.target.closest&&e.target.closest('.btn,.chip-btn,.prof-lessons button,.opt,.prof-float-btn');
  if(!btn||REDUCED)return;
  const r=btn.getBoundingClientRect(),d=Math.max(r.width,r.height)*2.1;
  const s=document.createElement('span');s.className='fx-ripple';
  s.style.width=s.style.height=d+'px';
  s.style.left=(e.clientX-r.left)+'px';s.style.top=(e.clientY-r.top)+'px';
  btn.appendChild(s);setTimeout(()=>s.remove(),660);
},{passive:true});

/* ============ spotlight + cursor follower morphing ============ */
const spot=document.createElement('div');spot.className='fx-spotlight';spot.setAttribute('aria-hidden','true');
document.body.appendChild(spot);
let cursor=null,cx=innerWidth/2,cy=innerHeight/2,tx=cx,ty=cy,cursorRaf=null;
if(FINE&&!REDUCED){
  cursor=document.createElement('div');cursor.className='fx-cursor';cursor.setAttribute('aria-hidden','true');
  cursor.innerHTML='<span></span>';document.body.appendChild(cursor);
  const label=$('span',cursor);
  /* Bolha menor e deslocada do ponteiro (offset suave, vira p/ dentro nas bordas):
     nunca senta em cima do ponto clicado nem do placar/UI sob o mouse. */
  let ox=0,oy=0,tox=0,toy=0;
  const loop=()=>{
    cx+=(tx-cx)*.2;cy+=(ty-cy)*.2;ox+=(tox-ox)*.22;oy+=(toy-oy)*.22;
    cursor.style.transform='translate('+(cx+ox)+'px,'+(cy+oy)+'px) translate(-50%,-50%)';
    if(Math.abs(tx-cx)>.4||Math.abs(ty-cy)>.4||Math.abs(tox-ox)>.4||Math.abs(toy-oy)>.4)cursorRaf=requestAnimationFrame(loop);else cursorRaf=null;
  };
  const kick=()=>{if(!cursorRaf)cursorRaf=requestAnimationFrame(loop)};
  addEventListener('pointermove',e=>{
    tx=e.clientX;ty=e.clientY;
    root.style.setProperty('--fx-mx',tx+'px');root.style.setProperty('--fx-my',ty+'px');
    spot.classList.add('on');
    cursor.classList.add('on');
    const t=e.target,closest=s=>t.closest&&t.closest(s);
    /* UI/placar primeiro: botão, link, campo, nav, placar, feed e barras nunca
       ganham bolha "Ver" — o follower some e o cursor nativo fica livre. */
    const uiEl=closest('a,input,select,textarea,label,.btn,.chip-btn,.topbar,.toolbar,.quiz-top,.sim-feed,.quiz-feed,.identify-lupa,.row-btns,[id$="Score"],.sim-score,.real-score,.g3-score,.mon-score,.prof-score,button:not(.part):not(.match-item)');
    /* "Ver" só em peça/card; peça arrastável e palco de peça dizem "Arraste". */
    const dragEl=!uiEl&&closest('[data-cursor],.fx-gpu-stage,.part');
    const cardEl=!uiEl&&!dragEl&&closest('.fx-part,.card,.mission,.match-item,.hero-card');
    if(dragEl||cardEl){
      cursor.classList.add('big');cursor.classList.remove('hide');
      label.textContent=dragEl?((dragEl.dataset&&dragEl.dataset.cursor)||'Arraste'):'Ver';
      tox=tx>innerWidth-76?-28:28;toy=ty>innerHeight-76?-28:28;
    }else{
      cursor.classList.remove('big');tox=0;toy=0;
      cursor.classList.toggle('hide',!!uiEl);
    }
    kick();
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>cursor.classList.add('hide'),{passive:true});
}else if(!REDUCED){
  /* toque: spotlight segue o dedo, sem cursor */
  addEventListener('pointermove',e=>{
    root.style.setProperty('--fx-mx',e.clientX+'px');root.style.setProperty('--fx-my',e.clientY+'px');
    spot.classList.add('on');
  },{passive:true});
}

/* ============ partículas interativas no hero (leve; desliga no fraco) ============ */
if(hero&&HEAVY&&!COARSE){
  const cv=document.createElement('canvas');cv.className='fx-particles';cv.setAttribute('aria-hidden','true');
  hero.appendChild(cv);
  const ctx=cv.getContext('2d');
  let W=0,H=0,pts=[],mx=-999,my=-999,running=true,visible=true;
  const N=FINE?54:0;
  function size(){
    W=cv.width=hero.clientWidth;H=cv.height=hero.clientHeight;
    pts=Array.from({length:N},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,r:Math.random()*1.8+.7}));
  }
  size();addEventListener('resize',size,{passive:true});
  hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top},{passive:true});
  hero.addEventListener('pointerleave',()=>{mx=my=-999},{passive:true});
  new IntersectionObserver(es=>{visible=es[0].isIntersecting},{threshold:.02}).observe(hero);
  document.addEventListener('visibilitychange',()=>{running=!document.hidden});
  (function draw(){
    requestAnimationFrame(draw);
    if(!running||!visible)return;
    ctx.clearRect(0,0,W,H);
    for(const p of pts){
      p.x+=p.vx;p.y+=p.vy;
      if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
      const dx=p.x-mx,dy=p.y-my,d2=dx*dx+dy*dy;
      if(d2<14400){p.x+=dx*.012;p.y+=dy*.012}
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);
      ctx.fillStyle='rgba(34,211,238,.55)';ctx.fill();
      if(d2<19600){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(mx,my);ctx.strokeStyle='rgba(251,191,36,.16)';ctx.stroke()}
    }
  })();
}

/* ============ distorção líquida leve na imagem do hero (SVG turbulence) ============ */
if(hero&&heroImg&&HEAVY&&FINE){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('width','0');svg.setAttribute('height','0');svg.style.position='absolute';
  svg.innerHTML='<filter id="fx-liquid"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="0"/></filter>';
  document.body.appendChild(svg);
  const disp=svg.querySelector('feDisplacementMap');
  let scale=0,target=0,last=0;
  heroImg.style.filter='url(#fx-liquid) saturate(1.15)';
  hero.addEventListener('pointermove',()=>{target=5},{passive:true});
  hero.addEventListener('pointerleave',()=>{target=0},{passive:true});
  (function liquid(t){
    requestAnimationFrame(liquid);
    if(t-last<50)return;last=t; /* ~20fps, suficiente p/ ondulação sutil */
    scale+=(target-scale)*.08;
    if(Math.abs(scale)>.02||target>0)disp.setAttribute('scale',scale.toFixed(2));
  })(0);
}

/* ============ cortina ao clicar em âncora da navegação ============ */
const curtain=document.createElement('div');
curtain.className='fx-curtain';curtain.setAttribute('aria-hidden','true');
curtain.innerHTML='<i></i><i></i><i></i><i></i><i></i>';
document.body.appendChild(curtain);
let transitioning=false;
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('a[href^="#"]');
  if(!a||REDUCED||transitioning)return;
  const id=a.getAttribute('href').slice(1);
  const dest=id?document.getElementById(id):null;
  if(!dest)return;
  e.preventDefault();transitioning=true;
  curtain.classList.remove('out');curtain.classList.add('in');
  setTimeout(()=>{
    dest.scrollIntoView({behavior:'auto',block:'start'});
    try{history.pushState(null,'','#'+id)}catch(err){}
    curtain.classList.remove('in');curtain.classList.add('out');
    setTimeout(()=>{curtain.classList.remove('out');transitioning=false},520);
  },330);
});
});
})();
