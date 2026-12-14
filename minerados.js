/* Padrões minerados — IIFE isolada, só hooks de evento/DOM.
   Não toca na lógica de arrasto (realista.js) nem na fala (professor.js). */
(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const SYS_REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
let userReduced=false;
try{userReduced=localStorage.getItem('hw-reduced')==='1'}catch(e){}
const reduced=()=>SYS_REDUCED||userReduced;

/* ===== botão reduzir movimento ===== */
function buildMotionBtn(){
  const bar=$('.topbar');if(!bar||$('#mnMotion'))return;
  const b=document.createElement('button');
  b.type='button';b.id='mnMotion';b.className='mn-motion-btn';
  const sync=()=>{document.documentElement.classList.toggle('mn-reduced',userReduced);
    b.setAttribute('aria-pressed',String(userReduced));
    b.textContent=userReduced?'▶ Movimento':'⏸ Reduzir movimento'};
  b.onclick=()=>{userReduced=!userReduced;
    try{localStorage.setItem('hw-reduced',userReduced?'1':'0')}catch(e){}
    sync()};
  const theme=$('#themeBtn');
  if(theme)theme.after(b);else bar.appendChild(b);
  sync();
}
buildMotionBtn();

/* ===== console POST + atmosfera + guias no simulador realista ===== */
const wrap=$('.real-wrap'),stage=$('#realStage'),inner=$('#realInner'),tray=$('#realTray');
if(wrap&&stage&&inner){
  /* atmosfera da bancada: escura / clara / RGB */
  const top=wrap.querySelector('.real-top');
  if(top&&!$('.mn-atmo')){
    const box=document.createElement('div');box.className='mn-atmo';
    box.setAttribute('role','group');box.setAttribute('aria-label','Atmosfera da bancada');
    box.innerHTML='<button type="button" data-atmo="dark" class="active">🌙 Escura</button>'+
      '<button type="button" data-atmo="light">☀ Clara</button>'+
      '<button type="button" data-atmo="rgb">🌈 RGB</button>';
    const seg=top.querySelector('.real-seg');
    if(seg)seg.after(box);else top.prepend(box);
    /* atmosfera só muda no clique do usuário: nada de restaurar/persistir nem auto-troca.
       Sempre começa em "Escura"; RGB é brilho estático (sem ciclo de cor no CSS). */
    try{localStorage.removeItem('hw-atmo')}catch(e){}
    box.addEventListener('click',e=>{const b=e.target.closest('[data-atmo]');if(!b)return;
      const a=b.dataset.atmo;
      wrap.classList.toggle('mn-bench-light',a==='light');
      wrap.classList.toggle('mn-bench-rgb',a==='rgb');
      box.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b))});
  }
  /* controles pílula: estado da lupa (o clique continua sendo do realista.js) */
  const zoom=$('#realZoom');
  if(zoom){zoom.setAttribute('aria-pressed','false');
    zoom.addEventListener('click',()=>{
      const on=stage.classList.contains('zoom');
      zoom.setAttribute('aria-pressed',String(on));
      zoom.textContent=on?'🔍 Lupa ligada':'🔍 Lupa'})}
  /* console POST */
  let post=$('#mnPost');
  if(!post){
    post=document.createElement('div');post.id='mnPost';post.className='mn-post';
    post.setAttribute('role','status');post.setAttribute('aria-label','Console POST da montagem');
    const barEl=wrap.querySelector('.real-bar');
    if(barEl)barEl.after(post);else stage.before(post);
  }
  const DETECT={
    placa:'Placa-mãe ATX detectada · BIOS/UEFI pronta',
    'cpu-amd':'CPU detectada: AMD Ryzen (AM5) · microcódigo OK',
    'cpu-intel':'CPU detectada: Intel Core (LGA1700) · microcódigo OK',
    cooler:'Cooler instalado · CPU_FAN aguardando cabo',
    ram:'RAM detectada: 32 GB DDR5 · dual channel A2+B2',
    gpu:'GPU detectada: PCIe x16 · saída de vídeo ativa',
    nvme:'NVMe detectado: M.2 PCIe · bootável',
    fonte:'Fonte detectada: 650 W modular · trilho 12 V OK',
    ssd:'SSD SATA detectado: 2,5" · link 6 Gb/s',
    hd:'HD detectado: 3,5" 1 TB · SMART OK',
    fan:'Fans do gabinete instalados · fluxo frente → trás'};
  const CABLE_OK={c24:'ATX 24 pinos: energia da placa OK',ceps:'EPS CPU: VRM alimentado',
    cgpu:'PCIe GPU: alimentação da placa de vídeo OK',csatap:'SATA energia: drives alimentados',
    csatad:'SATA dados: link com a placa OK',cfan:'CPU_FAN: rotação monitorada',
    ccha:'CHA_FAN: fans sob controle da BIOS',cfp:'Front panel: botão power respondendo'};
  let lastLines=[],lastGot=0,lastTotal=18;
  /* BOOT OK (motionsites.js: pill/flash/carinbo) só com 18/18. Antes disso, qualquer
     resíduo de "Boot OK" é apagado aqui e o clique na pill é barrado na captura —
     inclusive o clique antes do 1º estado chegar (lá faltam() daria 0 e ligaria). */
  function scrubBoot(got,total){
    const pronto=total===18&&got===18;
    wrap.classList.toggle('mn-boot-ready',pronto);
    if(pronto)return;
    wrap.querySelectorAll('.ms-boot-flash.on').forEach(e=>e.classList.remove('on'));
    wrap.querySelectorAll('.ms-receipt.boot-ok').forEach(e=>e.classList.remove('boot-ok'));
    const pill=wrap.querySelector('.ms-boot-pill');
    if(pill)pill.classList.remove('pronto');
    if(pill&&(pill.classList.contains('ok')||/Boot OK/.test(pill.textContent))){
      pill.classList.remove('ok');
      pill.innerHTML=got+'/'+total+' peças · Testar boot ⏻';}
  }
  wrap.addEventListener('click',e=>{
    const pill=e.target.closest&&e.target.closest('.ms-boot-pill');
    if(!pill||(lastTotal===18&&lastGot===18))return;
    e.preventDefault();e.stopPropagation();
    scrubBoot(lastGot,lastTotal);
    if(pill.animate&&!reduced())pill.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:380});
    try{window.dispatchEvent(new CustomEvent('professor:dica',{detail:{tipo:'erro',
      texto:'Ainda não liga: boot só com 18 de 18. Faltam '+(lastTotal-lastGot)+' item(ns) — instale as peças e conecte todos os cabos primeiro.'}}))}catch(err){}
  },true);
  function renderPost(detail){
    const done=detail.done||[],cables=detail.cables||[];
    const lines=['<span class="dim">POST · bancada '+(detail.plat==='intel'?'Intel LGA1700':'AMD AM5')+' · ligando…</span>'];
    done.forEach(id=>{if(DETECT[id])lines.push('✓ '+DETECT[id])});
    cables.forEach(id=>{if(CABLE_OK[id])lines.push('✓ '+CABLE_OK[id])});
    const total=detail.total||18,got=done.length+cables.length;
    lastGot=got;lastTotal=total;scrubBoot(got,total);
    if(got===0)lines.push('<span class="warn">⚠ Sem placa-mãe: nada detectado. Instale a primeira peça.</span>');
    else if(!(total===18&&got===18))lines.push('<span class="warn">… POST incompleto: '+got+'/'+total+' — faltam '+(total-got)+' item(ns). Boot só com 18/18.</span>');
    else lines.push('<span class="ok">✓ POST OK — BOOT OK (18/18). Vídeo na GPU, fans girando.</span>');
    post.innerHTML=lines.map((l,i)=>
      '<div'+(lastLines[i]!==l?' class="new"':'')+'>'+l+'</div>').join('');
    lastLines=lines;
    post.scrollTop=post.scrollHeight;
  }
  window.addEventListener('realista:estado',e=>renderPost(e.detail||{}));
  /* cursor customizado (efeitos.js) some dentro da cena: nunca cobre rótulo
     (M.2 etc.) nem chip; na bandeja o "Arraste" continua aparecendo */
  const syncCursor=inside=>{const c=document.querySelector('.fx-cursor');
    if(c)c.style.opacity=inside?'0':''};
  stage.addEventListener('pointerenter',()=>syncCursor(true));
  stage.addEventListener('pointerleave',()=>syncCursor(false));
  try{window.dispatchEvent(new CustomEvent('realista:pedir-estado'))}catch(e){}

  /* linha-guia: alvo da peça selecionada na bandeja */
  function syncGuide(){
    inner.querySelectorAll('.real-target.guide').forEach(t=>t.classList.remove('guide'));
    const sel=tray&&tray.querySelector('.real-card.sel');
    if(sel){const t=inner.querySelector('.real-target[data-id="'+sel.dataset.id+'"]');
      if(t)t.classList.add('guide')}
  }
  if(tray&&'MutationObserver' in window)
    new MutationObserver(syncGuide).observe(tray,{attributes:true,subtree:true,attributeFilter:['class']});
  /* plugue na mão: guia o conector dele (sem interferir no arrasto) */
  inner.addEventListener('pointerdown',e=>{
    const plug=e.target.closest&&e.target.closest('.real-plug[data-drag]');
    inner.querySelectorAll('.real-target.guide').forEach(t=>t.classList.remove('guide'));
    if(plug){const t=inner.querySelector('.real-target[data-cable="'+plug.dataset.drag+'"]');
      if(t)t.classList.add('guide')}
  },true);
  ['pointerup','pointercancel'].forEach(ev=>
    addEventListener(ev,()=>setTimeout(syncGuide,60),true));
}

/* ===== professor: waveform + legenda karaokê aproximada =====
   Só escuta 'professor:falando'; nunca chama speak/cancel — voz intacta. */
const caption=$('#profCaption');
if(caption&&!$('#mnWave')){
  const wave=document.createElement('div');
  wave.id='mnWave';wave.className='mn-wave';wave.setAttribute('aria-hidden','true');
  wave.innerHTML=Array.from({length:28},(_,i)=>
    '<i style="animation-delay:'+(i*47%700)+'ms;animation-duration:'+(520+(i*53)%480)+'ms"></i>').join('');
  caption.before(wave);
  const kara=document.createElement('div');
  kara.id='mnKaraoke';kara.className='mn-karaoke';kara.setAttribute('aria-hidden','true');
  caption.after(kara);
  let timer=null;
  function stopKaraoke(finish){
    if(timer){clearInterval(timer);timer=null}
    if(finish)kara.querySelectorAll('.w').forEach(w=>{w.classList.remove('on');w.classList.add('done')});
  }
  window.addEventListener('professor:falando',e=>{
    const d=e.detail||{};
    wave.classList.toggle('talking',!!d.falando);
    if(!d.falando){stopKaraoke(true);return}
    const texto=String(d.texto||'').trim();
    if(!texto)return;
    const palavras=texto.split(/\s+/);
    kara.innerHTML=palavras.map(w=>'<span class="w">'+
      w.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span>').join(' ');
    const spans=[...kara.querySelectorAll('.w')];
    if(reduced()){stopKaraoke(true);return}
    /* ritmo aproximado da fala pt-BR, ajustado pela velocidade escolhida */
    const rateEl=$('#profRate');
    const rate=rateEl?parseFloat(rateEl.value)||1:1;
    const msPorPalavra=Math.max(140,360/rate);
    let i=0;stopKaraoke(false);
    const passo=()=>{
      if(i>0&&spans[i-1]){spans[i-1].classList.remove('on');spans[i-1].classList.add('done')}
      if(i>=spans.length){stopKaraoke(true);return}
      spans[i].classList.add('on');i++;
    };
    passo();
    timer=setInterval(passo,msPorPalavra);
  });
}
})();
