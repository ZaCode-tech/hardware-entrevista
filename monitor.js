
(()=>{'use strict';
const sec=document.getElementById('monitor'); if(!sec) return;
const $=id=>document.getElementById(id);
const screen=$('monScreen'),pc=$('monPc'),feed=$('monFeed'),scoreEl=$('monScore'),led=$('monLed'),ledTxt=$('monLedTxt');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function dica(t,tipo){try{window.dispatchEvent(new CustomEvent('professor:dica',{detail:{texto:String(t).replace(/<[^>]+>/g,''),tipo:tipo||'dica'}}))}catch(e){}}
function say(html,tipo){feed.innerHTML=html;feed.className='mon-feed'+(tipo==='acerto'?' good':tipo==='erro'?' bad':'');dica(html,tipo);}
/* falhas: sintoma ao ligar, pista ao investigar a peça certa, correção */
const FAULTS={
 ram:{nome:'Esqueceu a memória RAM',peca:'ram',tela:'black',led:'DRAM aceso na placa-mãe',
  sintoma:'Fans giram, RGB acende… e o monitor fica <b>preto, sem vídeo</b>. LED <b>DRAM</b> aceso na placa.',
  pista:'Olhando os slots DIMM: <b>nenhum pente de RAM instalado</b>. Sem memória, o POST nem começa.',
  fix:'Instalar RAM 2×16GB nos slots A2+B2',fixOk:'RAM encaixada nos slots A2+B2, travas clicaram dos dois lados.',
  prof:'Sem RAM não tem POST, é a primeira coisa que eu confiro. Instala os dois pentes no A2 e B2.'},
 ramslot:{nome:'RAM no slot errado / mal encaixada',peca:'ram',tela:'black',led:'DRAM aceso na placa-mãe',
  sintoma:'Fans giram, monitor <b>preto</b> e o LED <b>DRAM</b> não apaga.',
  pista:'Tem RAM, mas está no slot <b>A1</b> e uma trava está aberta: pente <b>mal encaixado</b>.',
  fix:'Reencaixar a RAM no A2+B2 até clicar',fixOk:'Pentes pressionados até as travas clicarem, nos slots A2+B2.',
  prof:'RAM mal encaixada é clássico de bancada. Tira, confere o entalhe e pressiona até clicar.'},
 hdmi:{nome:'HDMI na placa-mãe, CPU sem vídeo integrado',peca:'hdmi',tela:'nosignal',led:'BOOT apagado, PC fez POST',
  sintoma:'PC liga, fans giram, LED de boot apaga… mas o monitor diz <b>SEM SINAL</b>.',
  pista:'O cabo HDMI está na <b>placa-mãe</b>. Esse processador <b>não tem vídeo integrado</b> — quem dá vídeo é a placa de vídeo.',
  fix:'Trocar o HDMI para a placa de vídeo',fixOk:'HDMI agora na saída da GPU, atrás do gabinete.',
  prof:'O PC até ligou, o sinal é que saiu pela porta errada. CPU sem vídeo integrado: monitor sempre na placa de vídeo.'},
 pcie:{nome:'GPU sem cabo de energia PCIe',peca:'pcie',tela:'black',led:'VGA aceso na placa-mãe',
  sintoma:'Monitor <b>preto</b>, LED <b>VGA</b> aceso e a placa de vídeo nem gira os fans direito.',
  pista:'A GPU está no slot, mas o conector <b>PCIe 8 pinos está vazio</b>: placa de vídeo sem alimentação.',
  fix:'Conectar o cabo PCIe 6+2 na GPU',fixOk:'Cabo PCIe 6+2 encaixado até o clique na placa de vídeo.',
  prof:'GPU potente não vive só do slot. Confere o cabo PCIe da fonte até clicar.'},
 eps:{nome:'Cabo EPS da CPU não conectado',peca:'eps',tela:'black',led:'CPU aceso na placa-mãe',
  sintoma:'Fans giram por um segundo, monitor <b>preto</b>, LED <b>CPU</b> aceso.',
  pista:'No topo da placa-mãe, o conector <b>EPS 8 pinos está vazio</b>: processador sem energia.',
  fix:'Conectar o EPS 4+4 no topo da placa',fixOk:'EPS 4+4 conectado no topo da placa-mãe. Não confundir com PCIe 6+2!',
  prof:'Sem EPS o processador não acorda. E atenção: EPS é 4+4, PCIe da GPU é 6+2, são cabos diferentes.'},
 frontpanel:{nome:'Front panel solto (botão power)',peca:'frontpanel',tela:'nosignal',led:'nada acende',
  sintoma:'Aperta o power e <b>nada acontece</b>: sem fan, sem LED, monitor em <b>SEM SINAL</b>.',
  pista:'Os fiozinhos do <b>front panel</b> estão soltos: o botão power não está ligado nos pinos <b>PWR SW</b> da placa.',
  fix:'Ligar o PWR SW nos pinos do front panel',fixOk:'PWR SW nos pinos certos, seguindo o manual da placa-mãe.',
  prof:'PC morto total: antes de culpar a fonte, confere front panel e a chave da fonte. Botão sem fio não liga nada.'},
 nvme:{nome:'NVMe sem boot / sem sistema',peca:'nvme',tela:'bios',led:'BOOT aceso na placa-mãe',
  sintoma:'Tem vídeo! Mas cai na <b>BIOS</b> e diz que <b>não achou dispositivo de boot</b>.',
  pista:'O NVMe está no slot, mas <b>sem sistema instalado</b> e fora da ordem de boot. Hardware ok, falta o Windows/bootloader.',
  fix:'Instalar o sistema e pôr o NVMe em 1º no boot',fixOk:'Sistema instalado e NVMe como primeira opção de boot na BIOS.',
  prof:'Isso não é defeito de montagem: deu vídeo e POST, só não tem sistema pra carregar. Instala e ajusta a ordem de boot.'}
};
const PECAS=[
 ['ram','Memória RAM','img/ram-real.png','slots DIMM A2+B2'],
 ['hdmi','Cabo HDMI / saída de vídeo','img/placa-video.jpg','GPU ou placa-mãe?'],
 ['pcie','Cabo PCIe da GPU','img/fonte.jpg','cabo 6+2 vindo da fonte'],
 ['eps','Cabo EPS da CPU','img/placa-mae-crop.jpg','conector no topo da placa-mãe'],
 ['frontpanel','Front panel / power','img/conectores.jpg','fiozinhos PWR SW'],
 ['nvme','SSD NVMe','img/nvme-real.png','slot M.2 e boot'],
 ['gpu','Placa de vídeo','img/gpu-real.png','slot PCIe x16'],
 ['fonte','Fonte / chave','img/fonte-real.png','chave I/O atrás']
];
const FIXES_EXTRA=['Trocar a fonte','Atualizar a BIOS','Trocar o monitor','Reinstalar o Windows do zero'];
let mode='livre',fault=null,phase='montar',investigated=new Set();
let livreScore=0,challengeScore=0,timer=null,t0=0,elapsed=0;
let wrongChecks=0,wrongFixes=0,hintUsed=false,pendingAward=null;
let challengeBest=+localStorage.getItem('monBest')||0;
const grid=$('monGrid'),fixes=$('monFixes');
PECAS.forEach(([id,nome,img,sub])=>{
 const b=document.createElement('button');b.className='mon-chip';b.dataset.peca=id;
 b.innerHTML='<img class="mon-chip-img mon-img-'+id+'" src="'+img+'" alt="'+nome+'"><span>'+nome+'</span><small>'+sub+'</small>';
 b.onclick=()=>investigate(id,b);grid.appendChild(b);});
function setScreen(state,ledCls,ledText){screen.dataset.state=state;led.className=ledCls||'';ledTxt.textContent=ledText||'monitor em espera';}
function postLines(){$('monPost').innerHTML=
 'Hardware na Prática — POST\nCPU AMD Ryzen ............ <span class="ok">OK</span>\nRAM 32GB DDR5 dual channel <span class="ok">OK</span>\nGPU Radeon ............... <span class="ok">OK</span>\nNVMe 1TB ................. <span class="ok">OK</span>\n<span class="warn">Pressione DEL para a BIOS</span>';}
function roundPenalty(){return wrongChecks*10+wrongFixes*15+(hintUsed?5:0);}
function refreshScore(){
 const total=mode==='desafio'?challengeScore:livreScore;
 const pen=(phase==='diagnostico'||pendingAward)?roundPenalty():0;
 scoreEl.textContent=(mode==='desafio'?'Desafio · ':'')+'Pontos: '+total
  +(mode==='desafio'?' · Tempo: '+elapsed+'s':'')
  +(pen?' · penalidades da rodada: -'+pen:'')
  +(challengeBest?' · Recorde desafio: '+challengeBest:'');}
function startTimer(){stopTimer();t0=Date.now();elapsed=0;timer=setInterval(()=>{elapsed=Math.floor((Date.now()-t0)/1000);refreshScore();},500);}
function stopTimer(){if(timer)clearInterval(timer);timer=null;
 if(t0)elapsed=Math.floor((Date.now()-t0)/1000);}
function newRound(newFault){
 /* nunca nomeia a falha: cenário só aparece pelo sintoma, depois de ligar */
 fault=newFault;phase='montar';investigated=new Set();
 wrongChecks=0;wrongFixes=0;hintUsed=false;pendingAward=null;elapsed=0;t0=0;stopTimer();
 document.querySelectorAll('.mon-chip').forEach(c=>c.classList.remove('checked','suspect'));
 fixes.innerHTML='<span class="mon-fixes-wait">Liga o PC primeiro: a correção aparece depois do sintoma.</span>';
 pc.classList.remove('on');setScreen('off','','monitor em espera');refreshScore();
 if(mode==='desafio')say('<b>Desafio de diagnóstico!</b> Montei um PC com <b>uma falha escondida</b>. Aperta <b>Ligar o PC</b>, olha o monitor e descobre o que aconteceu. Tempo valendo a partir de ligar.','info');
 else if(fault)say('<b>PC montado na bancada.</b> Aperta <b>Ligar o PC</b> e observa o monitor: o sintoma é que conta o que aconteceu.','info');
 else say('<b>PC montado e conferido.</b> Aperta <b>Ligar o PC</b> e vê o POST no monitor. Ou sorteia uma falha pra treinar diagnóstico.','info');}
function power(){
 if(phase==='ligado'){say('<b>Já está ligado e dando vídeo.</b> Sorteia outra falha ou entra no desafio pra treinar de novo.','info');return;}
 if(phase==='diagnostico'){say('<b>Já está ligado — e o sintoma está no monitor.</b> Investiga as peças e aplica a correção antes de religar.','info');return;}
 if(!fault){
  /* religada após correção: pontos contam aqui, uma vez só, mesmo sem ter investigado */
  const award=pendingAward;pendingAward=null;
  phase='ligado';pc.classList.add('on');setScreen('post','on','sinal HDMI · 1080p');postLines();
  let extra='';
  if(award){
   stopTimer();
   let pts,detalhe;
   if(award.mode==='desafio'){
    pts=Math.max(20,90+(award.found?30:0)-elapsed*2-roundPenalty());
    challengeScore+=pts;
    if(pts>challengeBest){challengeBest=pts;try{localStorage.setItem('monBest',challengeBest)}catch(e){}}
    detalhe='base 90'+(award.found?' +30 achou o suspeito investigando':' (sem investigar o suspeito)')+' -'+(elapsed*2)+' pelo tempo ('+elapsed+'s)'+(roundPenalty()?' -'+roundPenalty()+' de penalidades':'')+', mínimo 20';
   }else{
    pts=Math.max(10,30+(award.found?20:0)-roundPenalty());
    livreScore+=pts;
    detalhe='base 30'+(award.found?' +20 achou o suspeito investigando':' (sem investigar o suspeito)')+(roundPenalty()?' -'+roundPenalty()+' de penalidades':'')+', mínimo 10';
   }
   extra=' <b>+'+pts+' pontos</b> ('+detalhe+').';
   wrongChecks=0;wrongFixes=0;hintUsed=false;
  }
  refreshScore();
  setTimeout(()=>{setScreen('desktop','on','sinal HDMI · 1080p');
   say('<b>✓ Vídeo no monitor!</b> POST completo, sistema carregou.'+extra+' Diagnóstico por sintoma, sem chute: é isso que a entrevista quer ouvir.','acerto');},reduced?100:1600);
  dica('POST completo e vídeo no monitor.'+(extra?' Pontos da rodada somados.':''),'acerto');return;}
 phase='diagnostico';if(mode==='desafio')startTimer();
 const f=fault;pc.classList.toggle('on',f.tela!=='nosignal'||f.peca==='hdmi');
 setScreen(f.tela,f.tela==='nosignal'?'amber':'on',f.tela==='nosignal'?'sem sinal':'sinal HDMI · tela preta');
 if(f.tela==='bios')$('monBios').textContent='BIOS SETUP\n\nNenhum dispositivo de boot encontrado.\nVerifique o armazenamento e a ordem de boot.\n\nLED BOOT aceso na placa-mãe.';
 say('<b>Ligou… e olha o monitor.</b> '+f.sintoma+'<br><b>Professor:</b> o que será que aconteceu? Investiga clicando nas peças e cabos aqui embaixo antes de trocar qualquer coisa.','erro');
 dica('Olha o monitor. O que será que aconteceu? Investiga as peças e cabos antes de trocar qualquer coisa.','erro');
 buildFixes();refreshScore();}
function investigate(id,btn){
 /* antes de ligar / já dando vídeo: não mexe em estado nenhum (nem investigados,
    nem penalidade, nem correção pendente) e não entrega pista da falha */
 if(phase==='montar'){say(pendingAward
   ?'<b>Correção já aplicada.</b> Aperta <b>Ligar o PC</b> de novo e confere o monitor pra fechar a rodada.'
   :'<b>Calma, técnico.</b> Primeiro aperta <b>Ligar o PC</b> e observa o sintoma no monitor. Diagnóstico começa pelo sintoma.','info');return;}
 if(phase==='ligado'){say('<b>PC dando vídeo.</b> Nada pra investigar aqui — sorteia uma falha pra treinar.','info');return;}
 if(investigated.has(id)){say('<b>Já conferido.</b> '+(id===fault.peca?fault.pista:'Não era aí — continua pelo sintoma.'),'info');return;}
 investigated.add(id);
 if(fault&&id===fault.peca){btn.classList.add('suspect');
  say('<b>Achou o suspeito!</b> '+fault.pista+'<br>Agora escolhe a <b>correção certa</b> aqui embaixo e religa.','acerto');
  dica('Achou o suspeito. '+fault.pista.replace(/<[^>]+>/g,'')+' Agora escolhe a correção certa e religa.','acerto');}
 else{btn.classList.add('checked');wrongChecks++;
  const dicas={gpu:'GPU bem encaixada no PCIe x16, trava fechada.',fonte:'Fonte com a chave no I, cabo de força firme atrás.',
   ram:'RAM presente e encaixada.',hdmi:'HDMI plugado na saída certa.',pcie:'Cabo PCIe conectado na GPU.',
   eps:'EPS conectado no topo da placa.',frontpanel:'Front panel ligado nos pinos certos.',nvme:'NVMe reconhecido na BIOS.'};
  say('<b>Conferido:</b> '+(dicas[id]||'tudo certo aqui.')+' Não é aí (-10 na rodada). Pensa no sintoma: '+(fault?fault.led:'')+'. Continua investigando.','info');
  refreshScore();}}
function buildFixes(){
 fixes.innerHTML='';
 const opts=[fault.fix,...FIXES_EXTRA].sort(()=>Math.random()-.5);
 opts.forEach(txt=>{const b=document.createElement('button');b.textContent='🔧 '+txt;
  b.onclick=()=>applyFix(txt,b);fixes.appendChild(b);});}
function applyFix(txt,btn){
 if(phase!=='diagnostico'||!fault){say('<b>Primeiro liga e diagnostica.</b> Correção sem sintoma é chute, e chute não passa em entrevista.','info');return;}
 if(txt!==fault.fix){
  if(btn&&!btn.disabled){btn.disabled=true;btn.classList.add('tried');wrongFixes++;}
  refreshScore();
  say('<b>Não era isso</b> (-15 na rodada, essa opção sai do jogo). Trocar peça sem diagnóstico só gasta tempo e dinheiro do cliente. Volta pro sintoma: '+fault.led+'. Investiga a peça certa.','erro');
  dica('Não era isso. Volta para o sintoma e investiga a peça certa.','erro');return;}
 pendingAward={mode,found:investigated.has(fault.peca)};
 say('<b>Correção aplicada:</b> '+fault.fixOk+'<br>Agora aperta <b>Ligar o PC</b> de novo e confere o monitor.','acerto');
 dica('Correção aplicada. Liga de novo e confere o monitor.','acerto');
 fault=null;phase='montar';fixes.innerHTML='';refreshScore();}
$('monPower').onclick=power;
$('monRandom').onclick=()=>{mode='livre';const ks=Object.keys(FAULTS);newRound(FAULTS[ks[Math.floor(Math.random()*ks.length)]]);};
$('monChallenge').onclick=()=>{mode='desafio';challengeScore=0;const ks=Object.keys(FAULTS);newRound(FAULTS[ks[Math.floor(Math.random()*ks.length)]]);};
$('monOk').onclick=()=>{mode='livre';newRound(null);};
$('monHint').onclick=()=>{
 if(phase!=='diagnostico'||!fault){say('<b>Pista só depois de ligar.</b> Liga o PC, olha o sintoma no monitor e aí eu te dou a pista — antes disso seria entregar o diagnóstico.','info');return;}
 if(hintUsed){say('<b>Pista do professor:</b> olha o LED da placa — <b>'+fault.led+'</b>. Ele aponta a área do problema. Investiga essa peça/cabo. (pista já cobrada nesta rodada)','info');return;}
 hintUsed=true;refreshScore();
 say('<b>Pista do professor</b> (-5 na rodada)<b>:</b> olha o LED da placa — <b>'+fault.led+'</b>. Ele aponta a área do problema. Investiga essa peça/cabo.','info');
 dica('Pista: olha o LED da placa. '+fault.led+'. Ele aponta a área do problema.');};
newRound(null);
})();
