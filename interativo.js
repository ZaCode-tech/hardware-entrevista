/* IIFE: script.js já declara const $/$$ no escopo global; sem isto este arquivo inteiro morre com SyntaxError */
(()=>{
'use strict';
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
function dica(texto,tipo){try{window.dispatchEvent(new CustomEvent('professor:dica',{detail:{texto:String(texto).replace(/<[^>]+>/g,''),tipo:tipo||'dica'}}))}catch(e){}}
/* foto real de cada peça (cabos: foto da origem/destino + selo de plugue) */
const IMG={mobo:'img/placa-mae-real.png','cpu-amd':'img/cpu-amd.png','cpu-intel':'img/cpu-intel.png',
cooler:'img/cooler-real.png',ram:'img/ram-vertical.png',gpu:'img/gpu-side.png',nvme:'img/nvme-real.png',
ssd:'img/ssd-real.png',hd:'img/hd-real.png',psu:'img/fonte-real.png',fans:'img/fan-real.png',
c24:'img/fonte-real.png',eps:'img/fonte-real.png',pciep:'img/gpu-real.png',satadata:'img/ssd-real.png',
satapower:'img/fonte-real.png',frontpanel:'img/placa-mae-real.png'};
const CABLES=new Set(['c24','eps','pciep','satadata','satapower','frontpanel']);
/* ===== Simulador de montagem ===== */
const PARTS=[
{id:'mobo',icon:'▦',name:'Placa-mãe ATX',zone:'mobo',req:[],ok:'Placa-mãe parafusada nos espaçadores, alinhada com o espelho traseiro (I/O shield). Nunca parafuse direto na chapa: espaçador faltando ou sobrando fecha curto.'},
{id:'cpu-amd',icon:'▣',name:'CPU AMD Ryzen',zone:'cpu',req:['mobo'],plat:'amd',ok:'Ryzen encaixado no AM5 alinhando o triângulo dourado, sem forçar. AM5 é LGA: os pinos ficam no socket da placa, não no processador.'},
{id:'cpu-intel',icon:'▣',name:'CPU Intel Core',zone:'cpu',req:['mobo'],plat:'intel',ok:'Core encaixado no LGA1700 pelo entalhe lateral e travado pela alavanca. Intel é LGA: pinos no socket, contatos lisos na CPU.'},
{id:'cooler',icon:'✿',name:'Cooler + pasta térmica',zone:'cooler',req:['cpu'],ok:'Pasta térmica do tamanho de uma ervilha, cooler apertado em X (cruzado) e cabo no CPU_FAN. Apertar um lado só entorta a base e piora o contato.'},
{id:'ram',icon:'▤',name:'RAM 2×16GB',zone:'ram',req:['mobo'],ok:'Pentes nos slots A2 e B2 (2º e 4º) para dual channel, com o clique das travas dos dois lados. A1+B1 ou slots vizinhos derrubam desempenho/estabilidade.'},
{id:'gpu',icon:'▧',name:'Placa de vídeo',zone:'gpu',req:['mobo'],ok:'GPU no PCIe x16 principal (o de cima, ligado direto à CPU), trava do slot fechada e parafusada no gabinete. Slot de baixo pode rodar x4 pelo chipset.'},
{id:'nvme',icon:'◎',name:'SSD NVMe M.2',zone:'nvme',req:['mobo'],ok:'NVMe inclinado a 30°, encaixado até o fim e preso com o parafuso/espaçador M.2. Sem parafuso ele levanta e some da BIOS.'},
{id:'ssd',icon:'▭',name:'SSD SATA 2,5"',zone:'ssd',req:[],ok:'SSD na baia 2,5" parafusado. SSD não tem parte móvel, mas solto ele força os cabos SATA e pode desconectar.'},
{id:'hd',icon:'◉',name:'HD 3,5" 1TB',zone:'hd',req:[],ok:'HD na baia 3,5" com os 4 parafusos. HD mecânico vibra: parafuso faltando vira ruído e desgaste do disco.'},
{id:'psu',icon:'ϟ',name:'Fonte 650W',zone:'psu',req:[],ok:'Fonte com a ventoinha virada para a grade do gabinete (respira ar de fora) e parafusada atrás. Fonte modular: só conecte os cabos que vai usar.'},
{id:'c24',icon:'⌁',name:'Cabo 24 pinos',zone:'c24',req:['mobo','psu'],ok:'24 pinos até o clique da trava. É a alimentação principal da placa-mãe: mal encaixado é causa clássica de “não liga / desliga sozinho”.'},
{id:'eps',icon:'⌁',name:'Cabo EPS 8 pinos CPU',zone:'eps',req:['mobo','psu'],ok:'EPS 4+4 no topo da placa, perto do socket. Sem ele a placa acende LED mas não dá POST. Não confunda com PCIe 6+2: o encaixe é diferente.'},
{id:'pciep',icon:'⌁',name:'Cabo PCIe 8 pinos GPU',zone:'pciep',req:['gpu','psu'],ok:'PCIe 6+2 na placa de vídeo até o clique. GPU forte sem esse cabo: tela preta ou aviso “conecte a energia”. Use cabos separados em GPU de alto consumo.'},
{id:'satadata',icon:'⌁',name:'Cabo SATA dados',zone:'satadata',req:['mobo','ssd'],ok:'SATA dados da placa-mãe (porta SATA_1) até o SSD/HD, conector em L sem forçar. Cabo de dados não leva energia.'},
{id:'satapower',icon:'⌁',name:'Cabo SATA energia',zone:'satapower',req:['psu','ssd'],ok:'SATA energia da fonte até o SSD/HD. Drive com dados mas sem energia não aparece na BIOS — confira os dois cabos.'},
{id:'fans',icon:'✿',name:'Fans frontais 3×120mm',zone:'fans',req:['mobo'],ok:'Fans frontais soprando para dentro (seta do fluxo apontando para o gabinete) e cabos nos CHA_FAN 4 pinos PWM. Frente entra ar frio, trás/topo sai ar quente.'},
{id:'frontpanel',icon:'⌁',name:'Front panel (power/LED)',zone:'frontpanel',req:['mobo'],ok:'Power SW, Reset SW, Power LED e HDD LED nos pinos certos do manual. LED invertido só não acende; Power SW invertido funciona igual (é só um botão).'}
];
const WRONG={
cpu:'CPU só entra no socket, alinhada pela marca. Forçar processador entorta pino do socket e mata a placa.',
cooler:'Cooler vai sobre a CPU já instalada, com pasta térmica. Antes da CPU ele só atrapalha o acesso ao socket.',
ram:'RAM vai nos slots DIMM longos ao lado do socket. Em outro lugar não encaixa — e o entalhe impede inverter.',
gpu:'Placa de vídeo vai no slot PCIe x16 longo. Nos slots curtos x1 ela nem entra direito e perde desempenho.',
nvme:'NVMe vai no slot M.2 (conector curto e achatado). Não é SATA: não usa cabo nenhum.',
ssd:'SSD SATA 2,5" vai na baia de drives e depois recebe dois cabos: dados e energia.',
hd:'HD 3,5" vai na baia maior de drives, parafusado dos dois lados quando possível.',
psu:'Fonte vai na parte de baixo/traseira do gabinete, com a grade para fora. Fonte solta dentro do PC é risco de curto.',
mobo:'A placa-mãe é a base: ocupa a parede do gabinete sobre os espaçadores. Todo o resto encaixa nela ou ao redor.',
fans:'Fan frontal vai na frente do gabinete soprando para dentro. Fan virado ao contrário bagunça o fluxo de ar.',
c24:'O 24 pinos é o conector mais largo da placa, na borda direita. Não entra em nenhum outro lugar.',
eps:'EPS 8 pinos fica no topo da placa, perto da CPU. É diferente do PCIe da placa de vídeo.',
pciep:'O cabo PCIe de energia vai na placa de vídeo, não na placa-mãe.',
satadata:'SATA dados liga a porta SATA da placa ao drive. É o cabo fino, sem energia.',
satapower:'SATA energia sai da fonte e alimenta o drive. Sem ele o SSD/HD nem gira nem aparece.',
frontpanel:'Front panel é o conjuntinho de pinos no canto inferior da placa: power, reset e LEDs do gabinete.'
};
const NEED={mobo:'a placa-mãe instalada',cpu:'a CPU instalada antes',gpu:'a placa de vídeo instalada',psu:'a fonte instalada',ssd:'um drive SATA instalado'};
let platform='amd',installed=new Set(),errors=0,selected=null;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const tray=$('#tray'),feed=$('#simFeed');
function partById(id){return PARTS.find(p=>p.id===id)}
function renderTray(){
  tray.innerHTML=PARTS.map(p=>{
    const used=installed.has(p.id)||(p.plat&&installed.has('cpu'));
    return `<button class="part ${used?'used':''} ${selected===p.id?'selected':''}" data-part="${p.id}" ${used?'disabled':''} aria-label="Instalar ${p.name}"><img class="p-img" src="${IMG[p.id]}" alt="" draggable="false">${CABLES.has(p.id)?'<span class="p-plug">🔌</span>':''}<span>${p.name}</span></button>`;
  }).join('');
  $$('.part').forEach(el=>{
    el.addEventListener('click',()=>{if(el.dataset.dragged)return;selectPart(el.dataset.part)});
    el.addEventListener('pointerdown',e=>startDrag(e,el.dataset.part));
  });
}
function selectPart(id){selected=selected===id?null:id;renderTray();
  if(selected)showFeed(`<b>${partById(id).name} na mão.</b> Agora toque no lugar certo do gabinete.`,'');}
function showFeed(html,cls){feed.innerHTML=html;feed.scrollTop=0;feed.className='sim-feed '+cls;
  dica(html,cls==='ok'?'acerto':cls==='err'?'erro':'dica')}
function updateScore(){
  const n=installed.size,total=16;
  $('#simScore').textContent=`${n}/${total} instalados · ${errors} erro${errors===1?'':'s'}`;
  $('#simBar').style.width=(n/total*100)+'%';
  if(n===total){
    const medal=errors===0?'🥇 Montagem perfeita, zero erros — nível técnico sênior!':errors<=3?'🥈 PC montado com poucos tropeços.':'🥉 PC montado! Repita para baixar os erros.';
    showFeed(`<b>PC montado do zero e pronto para o primeiro boot!</b> ${medal} Antes de ligar: confira 24 pinos, EPS, PCIe da GPU, RAM travada e front panel. Primeiro boot sem vídeo? Vá à missão de diagnóstico.`,'ok');
    try{localStorage.setItem('hw-sim-done',JSON.stringify({errors,at:Date.now()}))}catch(e){}
  }
}
function tryInstall(partId,zoneId){
  const p=partById(partId);if(!p)return;
  const zoneEl=document.querySelector(`.zone[data-zone="${zoneId}"]`);
  const fail=msg=>{errors++;updateScore();showFeed(msg,'err');
    if(zoneEl){zoneEl.classList.remove('shaking');void zoneEl.getBoundingClientRect();zoneEl.classList.add('shaking')}};
  if(p.plat&&p.plat!==platform)return fail(`<b>Plataforma errada!</b> Você está montando ${platform==='amd'?'AMD AM5':'Intel LGA1700'} e pegou uma CPU ${p.plat==='amd'?'AMD':'Intel'}. Socket e processador precisam ser da mesma plataforma — AM5 não aceita Intel e vice-versa. Troque a plataforma no topo ou pegue a CPU certa.`);
  if(p.zone!==zoneId)return fail(`<b>Lugar errado.</b> ${WRONG[p.zone]||''}`);
  const missing=p.req.filter(r=>!installed.has(r));
  if(missing.length)return fail(`<b>Ordem errada.</b> Antes de instalar ${p.name.toLowerCase()}, precisa de ${missing.map(m=>NEED[m]||m).join(' e ')}. Na bancada, ordem evita retrabalho e peça forçada.`);
  installed.add(p.plat?'cpu':p.id);
  if(zoneEl)zoneEl.classList.add('done');
  placeRealImg(p,zoneEl);
  if(p.id==='cooler'){document.querySelector('.zone[data-zone="cpu"] .placed-art').style.opacity='0'}
  if(p.plat){$('#cpuLabel').textContent=platform==='amd'?'RYZEN':'INTEL CORE';}
  selected=null;renderTray();updateScore();
  showFeed(`<b>✓ ${p.name} instalado no gabinete.</b> ${p.ok}`,'ok');
  return true;
}
/* a foto real fica sobre a cena, acumulando com as outras peças */
function placeRealImg(p,zoneEl){
  if(CABLES.has(p.id)||!zoneEl)return; /* cabo: a arte do cabo já aparece na zona */
  const box=$('#sceneBox');if(!box)return;
  box.querySelectorAll('.sim-placed[data-part="'+p.id+'"]').forEach(e=>e.remove());
  const hit=zoneEl.querySelector('.zone-hit');if(!hit)return;
  const b=hit.getBBox();
  const shrink={cooler:.96,'cpu-amd':.92,'cpu-intel':.92}[p.id]||1;const cx=b.x+b.width/2,cy=b.y+b.height/2;
  const spots=p.id==='fans'?[0,1,2].map(i=>[b.x,b.y+i*b.height/3,b.width,b.height/3])
    :p.id==='ram'?[[454,230,42,178],[489,230,42,178]]
    :[[cx-b.width*shrink/2,cy-b.height*shrink/2,b.width*shrink,b.height*shrink]];
  spots.forEach(([x,y,w,h])=>{
    const im=document.createElement('img');im.src=IMG[p.id];im.alt=p.name;
    im.className='sim-placed'+(p.id==='gpu'?' flip':'');im.dataset.part=p.id;
    im.style.cssText=`left:${x/10}%;top:${y/10}%;width:${w/10}%;height:${h/10}%;z-index:${p.id==='cooler'?5:p.id==='gpu'?4:3}`;
    box.appendChild(im)});
}
$$('.zone').forEach(z=>{
  z.addEventListener('click',()=>{if(selected)tryInstall(selected,z.dataset.zone)});
});
/* arrastar com mouse e toque */
let drag=null,lockCount=0,edgeTimer=null,edgeDir=0;
function lockScroll(on){lockCount=Math.max(0,lockCount+(on?1:-1));
  document.documentElement.classList.toggle('sim-dragging',lockCount>0);
  if(!on){edgeDir=0;if(edgeTimer){clearInterval(edgeTimer);edgeTimer=null}}}
function edgeScroll(y){const m=54;edgeDir=y<m?-1:(y>innerHeight-m?1:0);
  if(edgeDir&&!edgeTimer)edgeTimer=setInterval(()=>{if(edgeDir)window.scrollBy(0,edgeDir*14)},16);
  if(!edgeDir&&edgeTimer){clearInterval(edgeTimer);edgeTimer=null}}
const RADIUS=()=>(innerWidth<640||matchMedia('(pointer:coarse)').matches)?95:78;
function zoneAt(x,y,partId){
  const t=document.elementFromPoint(x,y);
  const z=t&&t.closest?t.closest('.zone'):null;
  if(z)return z;
  /* soltou perto (raio generoso): encaixa na zona mais próxima do dedo */
  let best=null,bd=RADIUS();
  $$('.zone').forEach(zn=>{const r=zn.getBoundingClientRect();
    const d=Math.hypot(x-(r.left+r.width/2),y-(r.top+r.height/2));
    if(d<bd){bd=d;best=zn}});
  const p=partById(partId);
  if(p){const mine=document.querySelector(`.zone[data-zone="${p.zone}"]`);
    if(mine){const r=mine.getBoundingClientRect();
      if(Math.hypot(x-(r.left+r.width/2),y-(r.top+r.height/2))<RADIUS()+30)return mine}}
  return best;
}
function startDrag(e,partId){
  const el=e.currentTarget;const sx=e.clientX,sy=e.clientY;let moved=false,ghost=null,locked=false;
  const wrap=el.closest('.sim-wrap');
  if(wrap){const r=wrap.getBoundingClientRect();
    if(r.top<54||r.bottom>innerHeight+4)wrap.scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'start'})}
  const move=ev=>{
    ev.preventDefault();
    if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)<8)return;
    if(!moved){moved=true;el.dataset.dragged='1';lockScroll(true);locked=true;
      ghost=document.createElement('div');ghost.className='drag-ghost';
      ghost.innerHTML=`<img src="${IMG[partId]}" alt="">${CABLES.has(partId)?'<span>🔌 '+partById(partId).name+'</span>':'<span>'+partById(partId).name+'</span>'}`;
      document.body.appendChild(ghost)}
    edgeScroll(ev.clientY);
    ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px';
    $$('.zone').forEach(z=>z.classList.remove('hot'));
    const zone=zoneAt(ev.clientX,ev.clientY,partId);
    if(zone)zone.classList.add('hot');
  };
  const up=ev=>{
    document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',up);
    document.removeEventListener('pointercancel',up);
    if(locked)lockScroll(false);
    $$('.zone').forEach(z=>z.classList.remove('hot'));
    if(moved){
      const zone=zoneAt(ev.clientX,ev.clientY,partId);
      const p=partById(partId);
      const willFit=zone&&p&&zone.dataset.zone===p.zone&&(!p.plat||p.plat===platform)
        &&p.req.every(r=>installed.has(r));
      if(zone&&willFit&&ghost&&!REDUCED){
        /* voa até a posição final e a peça assenta lá dentro */
        const r=zone.getBoundingClientRect();
        ghost.classList.add('flying');
        ghost.style.left=(r.left+r.width/2)+'px';
        ghost.style.top=(r.top+r.height/2+40)+'px';
        ghost.style.width=Math.max(70,Math.min(190,r.width))+'px';
        lockScroll(true);
        setTimeout(()=>{ghost.remove();lockScroll(false);tryInstall(partId,zone.dataset.zone)},440);
      }else{
        if(ghost)ghost.remove();
        if(zone)tryInstall(partId,zone.dataset.zone);
        else showFeed(`<b>${p.name} voltou pra bandeja.</b> Solte a foto perto do lugar certo no gabinete — não precisa acertar o centro — ou toque na peça e depois no alvo.`,'');
      }
      setTimeout(()=>delete el.dataset.dragged,80);
    }else if(ghost)ghost.remove();
  };
  document.addEventListener('pointermove',move,{passive:false});
  document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
}
function resetSim(){
  installed=new Set();errors=0;selected=null;
  $$('.zone').forEach(z=>z.classList.remove('done'));
  document.querySelectorAll('.sim-placed').forEach(e=>e.remove());
  document.querySelector('.zone[data-zone="cpu"] .placed-art').style.opacity='';
  renderTray();updateScore();
  showFeed('<b>Comece pela placa-mãe.</b> Confira os espaçadores do gabinete antes de parafusar — espaçador no lugar errado fecha curto atrás da placa.','');
}
$('#simReset').addEventListener('click',resetSim);
function setPlatform(pl){
  platform=pl;
  $('#platAmd').classList.toggle('active',pl==='amd');
  $('#platIntel').classList.toggle('active',pl==='intel');
  $('#socketLabel').textContent=pl==='amd'?'SOCKET AM5':'SOCKET LGA1700';
  resetSim();
  showFeed(pl==='amd'?'<b>Plataforma AMD AM5.</b> Ryzen série 7000/9000, DDR5, pinos no socket. Pegue a CPU AMD.':'<b>Plataforma Intel LGA1700.</b> Core 12ª–14ª geração, DDR4 ou DDR5 conforme a placa, pinos no socket. Pegue a CPU Intel.','');
}
$('#platAmd').addEventListener('click',()=>setPlatform('amd'));
$('#platIntel').addEventListener('click',()=>setPlatform('intel'));
/* socket por cima do cooler para o clique acertar a CPU; arte da CPU some sob o cooler */
document.querySelector('#scene').appendChild(document.querySelector('.zone[data-zone="cpu"]'));
renderTray();updateScore();

/* ===== Missões guiadas ===== */
/* [pergunta, certa, errada1, errada2, explicação] */
const MISSIONS=[
{id:'zero',icon:'⬢',title:'Montar PC do zero',desc:'A sequência completa, da bancada ao primeiro boot.',steps:[
['Primeiro passo antes de tocar nas peças?','Pulseira antiestática e fonte desligada da tomada','Ligar a fonte para testar','Parafusar a placa direto na chapa','ESD queima componente sem deixar marca. Descarregue a estática e trabalhe sem energia.'],
['Onde a placa-mãe é parafusada?','Sobre os espaçadores, alinhada ao I/O shield','Direto na chapa do gabinete','Sobre a cobertura da fonte','Espaçador evita curto atrás da placa. Confira se cada furo tem um espaçador — nem a mais, nem a menos.'],
['Ordem certa ao redor do socket?','CPU → pasta térmica → cooler → cabo CPU_FAN','Cooler → CPU por baixo','Pasta depois do cooler apertado','Cooler sem CPU não faz sentido, e pasta vai entre CPU e base do cooler, antes de apertar em X.'],
['RAM 2 pentes em placa de 4 slots?','Slots A2 e B2 (2º e 4º)','Slots vizinhos A1 e A2','Qualquer um, tanto faz','A2+B2 é o dual channel recomendado pelos fabricantes e o mais estável para o primeiro boot.'],
['Cabos de energia obrigatórios?','24 pinos + EPS da CPU (+ PCIe se a GPU pedir)','Só o 24 pinos','Só o EPS','Sem EPS a placa não dá POST; sem 24 pinos nem acende. GPU forte exige o PCIe dela.'],
['Antes do primeiro boot, conferir?','Front panel, travas da RAM/GPU e cabos até o clique','Fechar o gabinete e torcer','Atualizar a BIOS primeiro','Conferência visual de 1 minuto evita abrir tudo de novo. Gabinete só fecha depois que der vídeo.']]},
{id:'gpu',icon:'▧',title:'Trocar placa de vídeo',desc:'Remover a antiga e instalar a nova sem quebrar a trava.',steps:[
['Antes de remover a GPU antiga?','Desinstalar driver com DDU (troca de marca) e desligar da tomada','Arrancar com o PC ligado','Formatar o Windows','Troca NVIDIA↔AMD pede limpeza de driver. E nunca mexa com energia ligada.'],
['Como soltar a GPU do slot?','Tirar parafuso do gabinete, apertar a trava do PCIe e puxar reto','Puxar com força de um lado só','Girar a placa para sair','A trava do slot x16 segura a placa; forçar quebra trava e conector.'],
['GPU nova vai em qual slot?','PCIe x16 principal, o mais perto da CPU','Slot x1 curto','Slot de baixo sempre','O x16 de cima liga direto na CPU com 16 linhas. O de baixo costuma ser x4 pelo chipset.'],
['Energia da GPU nova?','Cabo PCIe 6+2 da fonte até o clique','Cabo EPS da CPU','Nenhum, o slot basta sempre','EPS e PCIe têm encaixes diferentes. GPU sem cabo de energia dá tela preta ou aviso na tela.'],
['Depois de instalar?','Driver oficial mais recente e teste de temperatura','Deixar o driver genérico do Windows','Overclock imediato','Driver oficial libera desempenho e correções. Teste com jogo/benchmark observando temperatura.']]},
{id:'nvme',icon:'◎',title:'Instalar SSD NVMe',desc:'M.2 sem cabo, com parafuso e reconhecido na BIOS.',steps:[
['NVMe usa qual conector?','Slot M.2 da placa-mãe, sem cabo','Cabo SATA','Slot PCIe x1','M.2 é conexão direta na placa. NVMe usa linhas PCIe; SSD M.2 SATA é outro protocolo — confira a compatibilidade.'],
['Ângulo de encaixe?','Inclinado a ~30°, empurrar até o fim e abaixar','Reto, forçando para baixo','De cabeça para baixo','O conector M.2 encaixa inclinado. Forçar reto danifica os contatos dourados.'],
['Como ele fica preso?','Parafuso/espaçador M.2 na ponta','Fita isolante','Só o encaixe segura','Sem parafuso o SSD levanta, perde contato e some da BIOS intermitente.'],
['Não apareceu na BIOS. Primeiro suspeito?','Encaixe/parafuso e slot desativado por compartilhar linhas SATA','SSD queimado com certeza','Falta de cabo de energia','Algumas placas desativam portas SATA ao usar M.2. Confira o manual e reencaixe antes de condenar a peça.'],
['Para virar disco do Windows?','Inicializar GPT e instalar/ clonar o sistema','Nada, já vem pronto','Formatar em FAT32','Disco novo precisa inicializar (GPT para UEFI) e particionar antes de aparecer no Explorer.']]},
{id:'sata',icon:'▭',title:'Instalar SSD/HD SATA',desc:'Baia, dois cabos e reconhecimento no sistema.',steps:[
['Quantos cabos um drive SATA usa?','Dois: dados (placa) e energia (fonte)','Um só','Três','Dados fino até a placa-mãe; energia larga vindo da fonte. Faltando um, o drive não aparece.'],
['SSD 2,5" e HD 3,5" vão onde?','Baias do tamanho certo, parafusados','Soltos no fundo do gabinete','Em cima da fonte','Drive solto força cabo e, no HD, vibração sem parafuso desgasta o disco.'],
['Porta SATA da placa: qual usar?','SATA_1 primeiro, conferindo o manual','A última sempre','Qualquer uma sem olhar','Algumas portas desligam quando há NVMe instalado. O manual mostra o mapa.'],
['Drive novo não aparece no Explorer?','Gerenciamento de Disco: inicializar e criar volume','Trocar o cabo de energia','Reinstalar o Windows','Disco sem partição não ganha letra. Inicialize em GPT e formate NTFS.'],
['HD fazendo clique repetido?','Backup imediato e troca do disco','Desfragmentar resolve','Bater de leve nele','Clique da morte é falha mecânica. Salve os dados antes de qualquer teste longo.']]},
{id:'fonte',icon:'ϟ',title:'Trocar fonte e cabos',desc:'Dimensionar, conectar e não misturar cabo modular.',steps:[
['Como escolher a potência?','Somar consumo de CPU+GPU com folga de 30–40% e 80 Plus','A mais barata que couber','Sempre 1000W','Fonte subdimensionada desliga em carga; folga dá eficiência e vida útil. Qualidade importa mais que número grande.'],
['Posição da ventoinha da fonte?','Virada para a grade do gabinete, respirando de fora','Virada para dentro sempre','Tanto faz','Com grade embaixo, fan para baixo pega ar frio de fora e não rouba ar da GPU.'],
['Cabo modular de outra fonte pode usar?','Não: pinagem muda entre modelos e queima peças','Sim, conector igual é igual','Só o de 24 pinos','Esse é um erro clássico e caro: o lado da fonte não é padronizado. Use só os cabos da própria fonte.'],
['Cabos mínimos para ligar?','24 pinos + EPS CPU (+ PCIe/SATA conforme o PC)','Só 24 pinos','Todos os cabos da caixa','Conecte o necessário; cabo sobrando é fluxo de ar pior e bagunça.'],
['PC desliga jogando, fonte nova resolve?','Testar: temperatura, driver e outra fonte conhecida antes de condenar','Trocar direto sem testar','Aumentar o overclock','Desligamento em carga pode ser fonte, temperatura ou VRM. Método: um teste por vez.']]},
{id:'fans',icon:'✿',title:'Fans e fluxo de ar',desc:'Ar frio entra, ar quente sai, sem virar forno.',steps:[
['Sentido certo dos fans frontais?','Soprando para dentro do gabinete','Soprando para fora','Um para cada lado','Frente entra ar frio; trás e topo expelem o quente. A seta na lateral do fan mostra o fluxo.'],
['Onde ligar o cabo do fan?','CHA_FAN/SYS_FAN 4 pinos PWM da placa','Direto no 24 pinos','No conector da GPU','PWM 4 pinos controla velocidade pela temperatura. CPU_FAN é só para o cooler do processador.'],
['Pressão positiva é o quê?','Mais ar entrando (com filtro) que saindo','Gabinete pressurizado de verdade','Todos os fans no máximo','Leve pressão positiva reduz poeira entrando pelas frestas sem filtro.'],
['Fan fazendo barulho de rolamento?','Verificar parafuso solto/cabo encostando e trocar se persistir','Óleo de cozinha no eixo','Desligar todos os fans','Cabo encostando na pá é o suspeito nº 1. Rolamento gasto não tem conserto confiável.'],
['Temperatura alta mesmo com fans?','Conferir sentido, poeira nos filtros e pasta térmica','Adicionar fan soprando contra os outros','Abrir a tampa para sempre','Fluxo bagunçado anula fan extra. Limpeza e sentido certo vêm antes de comprar mais.']]},
{id:'ram',icon:'▤',title:'RAM dual channel e XMP',desc:'Slots certos, clique e perfil de memória.',steps:[
['2 pentes em 4 slots: onde?','A2 e B2','A1 e A2 vizinhos','B1 e B2','A2+B2 ativa dual channel com melhor sinal. O manual confirma o par recomendado.'],
['Como saber que encaixou?','Clique das travas e pente nivelado','Empurrar até entortar','Só um lado travado basta','Pente mal encaixado é a causa nº 1 de “liga sem vídeo” após upgrade.'],
['RAM nova roda abaixo da velocidade da caixa?','Ativar XMP/EXPO na BIOS','É defeito sempre','Trocar de slot resolve a velocidade','Sem XMP/EXPO a memória roda no padrão JEDEC. Ative o perfil e teste estabilidade.'],
['Misturar pentes diferentes?','Funciona no menor denominador, mas pode instabilizar','Proibido, queima a placa','Sempre roda no mais rápido','Velocidade e latência igualam pelo pente mais fraco. Kit casado é o ideal.'],
['Tela azul após upgrade de RAM?','MemTest86 e testar um pente por vez','Formatar o Windows','Aumentar a voltagem no chute','Erro de memória se prova com teste dedicado, isolando pente e slot.']]},
{id:'cooler',icon:'✿',title:'Trocar cooler e pasta térmica',desc:'Remoção segura, limpeza e aperto em X.',steps:[
['Antes de tirar o cooler antigo?','Desligar, soltar cabo CPU_FAN e girar de leve para soltar a pasta','Puxar reto com força','Água para amolecer','Pasta velha cola; em AMD já houve CPU saindo junto com o cooler e entortando pinos. Gire antes de puxar.'],
['Limpeza da pasta velha?','Álcool isopropílico e pano que não solta fiapo','Papel higiênico seco','Lixa fina','Resíduo velho vira isolante térmico. Superfície limpa e seca antes da pasta nova.'],
['Quantidade de pasta nova?','Grão de ervilha no centro (ou X fino em CPU grande)','Cobrir tudo com camada grossa','Nenhuma, o metal encosta','Pasta preenche microfalhas; excesso escorre e pode isolar. Pouco e bem espalhado pela pressão.'],
['Aperto dos parafusos?','Em X/cruzado, aos poucos, sem força bruta','Um lado até o fim, depois o outro','Com parafusadeira no máximo','Aperto cruzado distribui pressão e não entorta placa nem base do cooler.'],
['Cabo do cooler vai onde?','CPU_FAN (4 pinos)','CHA_FAN qualquer','Direto na fonte','No CPU_FAN a placa controla pela temperatura da CPU e avisa se o fan parar.']]},
{id:'front',icon:'⌁',title:'Conectar front panel',desc:'Power, reset e LEDs sem adivinhar pino.',steps:[
['Onde fica o front panel?','Canto inferior da placa, conjunto de pinos F_PANEL','Perto do socket','Na placa de vídeo','É o bloco de pininhos onde ligam botão power, reset e LEDs do gabinete.'],
['Como saber a posição de cada fio?','Manual da placa ou serigrafia ao lado dos pinos','Testando um por um no chute','Todos na mesma fileira','Cada placa tem seu mapa. Chutar pode ligar LED no lugar do botão e confundir o diagnóstico.'],
['Power SW invertido funciona?','Sim, botão não tem polaridade','Não, queima a placa','Só liga uma vez','Power e Reset são só contatos. Quem tem polaridade é LED: invertido, só não acende.'],
['PC não liga pelo botão: teste rápido?','Curto breve nos pinos Power SW com chave de fenda','Trocar a fonte direto','Bater no gabinete','Se ligar no curto, o problema é botão/cabo do gabinete — diagnóstico em 10 segundos.'],
['USB frontal não funciona?','Conferir cabo USB 2.0/3.0 no header certo, sem pino torto','Forçar o conector invertido','É normal não funcionar','Header USB tem pino-guia; forçar entorta pino. USB 3.0 é o conector largo azul.']]},
{id:'diag',icon:'✚',title:'Diagnóstico: liga sem vídeo',desc:'O clássico da entrevista — método de eliminação.',steps:[
['PC liga, fans giram, sem vídeo. Primeiro?','Monitor/cabo na saída certa (GPU, não placa-mãe) e entrada do monitor','Trocar a placa-mãe','Formatar o SSD','Com GPU instalada, o vídeo sai dela. Cabo na placa-mãe com GPU presente é erro campeão.'],
['Continua sem vídeo. Próximo passo barato?','Reencaixar RAM (um pente no A2) e limpar contatos','Comprar GPU nova','Atualizar BIOS no escuro','RAM mal encaixada lidera as causas. Um pente só isola pente e slot defeituosos.'],
['Ainda nada. Energia conferida?','24 pinos, EPS da CPU e PCIe da GPU até o clique','Só olhar se o LED acende','Trocar o cabo do monitor de novo','Sem EPS não há POST. Conector “quase” encaixado engana até técnico experiente.'],
['Como isolar a peça culpada?','Boot mínimo: placa+CPU+1 RAM+fonte, fora do gabinete se preciso','Trocar tudo de uma vez','Testar com overclock','Boot mínimo elimina GPU, drives e gabinete (curto em espaçador) da equação.'],
['Beep/LED de debug aceso em DRAM?','Problema de memória: reencaixar, trocar slot/pente','Problema de SSD','Normal, ignore','LEDs EZ Debug e beeps apontam a etapa do POST que falhou: CPU, DRAM, VGA ou BOOT.']]}
];
const MISSION_IMG={zero:'img/gabinete-real.jpg',gpu:'img/gpu-real.png',nvme:'img/nvme-real.png',
sata:'img/ssd-real.png',fonte:'img/fonte-real.png',fans:'img/fan-real.png',ram:'img/ram-real.png',
cooler:'img/cooler-real.png',front:'img/placa-mae-real.png',diag:'img/placa-mae-real.png'};
const missionsEl=$('#missions'),stage=$('#missionStage');
let missionState=null;
function medalFor(id){try{return JSON.parse(localStorage.getItem('hw-mission-'+id)||'null')}catch(e){return null}}
function renderMissions(){
  missionsEl.innerHTML=MISSIONS.map(m=>{
    const done=medalFor(m.id);
    return `<article class="mission"><img class="mission-img" src="${MISSION_IMG[m.id]||'img/gabinete-real.jpg'}" alt=""><span class="tag">${m.icon} MISSÃO</span><h3>${m.title}</h3><p>${m.desc}</p>
    <span class="medal">${done?`🏅 concluída · ${done.score}/${m.steps.length} · ${done.time}s · ${done.errors} erro(s)`:'○ ainda não concluída'}</span>
    <button class="btn primary" data-mission="${m.id}">${done?'Refazer missão':'Começar missão'} →</button></article>`;
  }).join('');
  $$('[data-mission]').forEach(b=>b.addEventListener('click',()=>startMission(b.dataset.mission)));
}
function startMission(id){
  const m=MISSIONS.find(x=>x.id===id);
  missionState={m,step:0,score:0,errors:0,t0:Date.now(),answered:false};
  stage.hidden=false;renderStep();
  stage.scrollIntoView({behavior:'smooth',block:'start'});
}
function renderStep(){
  const {m,step,score,errors}=missionState;
  if(step>=m.steps.length){
    const time=Math.round((Date.now()-missionState.t0)/1000);
    const medal=errors===0?'🥇 Ouro — serviço limpo, sem retrabalho!':errors<=2?'🥈 Prata — quase perfeito.':'🥉 Bronze — concluiu; refaça para fixar a ordem.';
    try{const prev=medalFor(m.id);if(!prev||score>prev.score||(score===prev.score&&time<prev.time))localStorage.setItem('hw-mission-'+m.id,JSON.stringify({score,time,errors}))}catch(e){}
    dica(`Missão ${m.title} concluída: ${score} de ${m.steps.length}, ${errors} erro(s). ${medal}`,'acerto');
    stage.innerHTML=`<img class="mission-img" src="${MISSION_IMG[m.id]||'img/gabinete-real.jpg'}" alt=""><span class="tag">${m.icon} MISSÃO CONCLUÍDA</span><h3>${m.title}</h3>
      <p><b>${medal}</b><br>Placar ${score}/${m.steps.length} · tempo ${time}s · ${errors} erro(s). Na entrevista, conte o serviço nessa ordem: segurança, instalação, conferência e teste.</p>
      <div class="row-btns"><button class="btn primary" id="mAgain">Refazer</button><button class="btn ghost" id="mClose">Voltar às missões</button></div>`;
    $('#mAgain').addEventListener('click',()=>startMission(m.id));
    $('#mClose').addEventListener('click',()=>{stage.hidden=true;renderMissions()});
    renderMissions();return;
  }
  const [q,certa,w1,w2,why]=m.steps[step];
  const opts=[certa,w1,w2].map((t,i)=>({t,ok:i===0}));
  /* embaralha de forma estável por passo */
  opts.sort((a,b)=>((step*7+a.t.length)%3)-((step*7+b.t.length)%3));
  missionState.answered=false;
  stage.innerHTML=`<img class="mission-img" src="${MISSION_IMG[m.id]||'img/gabinete-real.jpg'}" alt=""><span class="tag">${m.icon} ${m.title.toUpperCase()}</span>
    <div class="quiz-top"><span class="mono">Etapa ${step+1} de ${m.steps.length}</span><span class="mono">Placar ${score} · erros ${errors}</span></div>
    <div class="step-dots">${m.steps.map((_,i)=>`<i class="${i<step?'done':i===step?'now':''}"></i>`).join('')}</div>
    <h3>${q}</h3>
    <div class="choice-grid">${opts.map(o=>`<button class="choice" data-ok="${o.ok?1:0}">${o.t}</button>`).join('')}</div>
    <p class="quiz-feed" id="mFeed" hidden></p>
    <div class="row-btns"><button class="btn primary" id="mNext" disabled>${step===m.steps.length-1?'Concluir missão':'Próxima etapa →'}</button></div>`;
  stage.querySelectorAll('.choice').forEach(btn=>btn.addEventListener('click',()=>{
    if(missionState.answered)return;missionState.answered=true;
    const ok=btn.dataset.ok==='1';
    if(ok)missionState.score++;else missionState.errors++;
    stage.querySelectorAll('.choice').forEach(b=>{if(b.dataset.ok==='1')b.classList.add('right');else if(b===btn)b.classList.add('wrong');b.disabled=true});
    const f=$('#mFeed');f.hidden=false;
    f.innerHTML=(ok?'<b>✓ Isso.</b> ':'<b>✗ Não é esse o passo.</b> ')+why;
    dica((ok?'Isso. ':'Não é esse o passo. ')+why,ok?'acerto':'erro');
    $('#mNext').disabled=false;
  }));
  $('#mNext').addEventListener('click',()=>{missionState.step++;renderStep()});
}
renderMissions();

/* ===== Mini-jogo: ligar cabos ===== */
const PAIRS=[
['Cabo 24 pinos','Conector largo na borda da placa-mãe','img/fonte-real.png','img/placa-mae-real.png'],
['EPS 4+4 pinos','Topo da placa, perto da CPU','img/fonte-real.png','img/placa-mae-real.png'],
['PCIe 6+2 pinos','Placa de vídeo','img/fonte-real.png','img/gpu-real.png'],
['SATA dados','Porta SATA da placa → SSD/HD','img/ssd-real.png','img/placa-mae-real.png'],
['SATA energia','Fonte → SSD/HD','img/fonte-real.png','img/ssd-real.png'],
['CPU_FAN 4 pinos','Cooler do processador','img/cooler-real.png','img/placa-mae-real.png'],
['Front panel','Botão power, reset e LEDs','img/gabinete-real.jpg','img/placa-mae-real.png'],
['USB 3.0 header','USB frontal do gabinete','img/gabinete-real.jpg','img/placa-mae-real.png']
];
let matchSel=null,matchDone=0;
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function renderMatch(){
  matchSel=null;matchDone=0;
  $('#matchScore').textContent='0/8 pares';$('#matchFeed').hidden=true;
  $('#matchLeft').innerHTML=shuffle(PAIRS.map((p,i)=>i)).map(i=>`<button class="match-item" data-side="l" data-i="${i}"><img src="${PAIRS[i][2]}" alt="" draggable="false"><span>🔌 ${PAIRS[i][0]}</span></button>`).join('');
  $('#matchRight').innerHTML=shuffle(PAIRS.map((p,i)=>i)).map(i=>`<button class="match-item" data-side="r" data-i="${i}"><img src="${PAIRS[i][3]}" alt="" draggable="false"><span>${PAIRS[i][1]}</span></button>`).join('');
  document.querySelectorAll('.match-item').forEach(b=>b.addEventListener('click',()=>pickMatch(b)));
}
function pickMatch(btn){
  if(btn.classList.contains('done'))return;
  if(!matchSel){matchSel=btn;btn.classList.add('sel');return}
  if(matchSel===btn){btn.classList.remove('sel');matchSel=null;return}
  if(matchSel.dataset.side===btn.dataset.side){matchSel.classList.remove('sel');matchSel=btn;btn.classList.add('sel');return}
  const feed=$('#matchFeed');feed.hidden=false;
  if(matchSel.dataset.i===btn.dataset.i){
    matchSel.classList.add('done');btn.classList.add('done');
    matchSel.classList.remove('sel');matchSel=null;matchDone++;
    $('#matchScore').textContent=matchDone+'/8 pares';
    feed.innerHTML=matchDone===8?'<b>✓ Todos os cabos ligados!</b> Esse mapa de conectores é pergunta certa em entrevista de bancada.':`<b>✓ Par certo.</b> Faltam ${8-matchDone}.`;
    dica(feed.innerHTML,'acerto');
  }else{
    feed.innerHTML='<b>✗ Esse cabo não vai aí.</b> Pense: quem alimenta quem? EPS é CPU, PCIe é GPU, SATA dados não leva energia.';
    dica(feed.innerHTML,'erro');
    btn.classList.add('shaking');setTimeout(()=>btn.classList.remove('shaking'),500);
  }
}
$('#matchReset').addEventListener('click',renderMatch);
renderMatch();

/* ===== Mini-jogo: identificar conectores (foto real) ===== */
/* Coordenadas % calibradas sobre img/placa-mae-zoom.jpg (707x862, recorte justo sem margem preta) */
const ID_TARGETS=[
['conector de 24 pinos',96.1,23.7,'Borda direita da placa: o conector mais largo, alimentação principal.'],
['EPS 8 pinos da CPU',27.5,2.4,'Topo da placa, perto do socket: alimenta o processador. Não confundir com PCIe.','label-below'],
['socket do processador',53.7,29.7,'Centro-superior: onde a CPU encaixa, alinhada pela marca, sem forçar.'],
['slots DIMM de RAM',82.8,28.1,'Quatro slots verticais à direita do socket. Dois pentes: A2 + B2.','label-below'],
['dissipador do slot M.2 NVMe',28.6,49.9,'A placa longa acima do PCIe x16 cobre o SSD NVMe, sem cabo.'],
['slot PCIe x16',45.3,58.4,'Slot longo reforçado onde entra a placa de vídeo, com trava na ponta.','label-below'],
['portas SATA',67.8,98.2,'Borda inferior: ligam SSD/HD SATA à placa pelo cabo de dados.'],
['front panel',39,98.2,'Fileira de pininhos na borda inferior: power, reset e LEDs do gabinete.']
];
let idStep=0,idErrors=0,idZoomed=false;
const ID_SCALE=2.1;
function setIdZoom(on,x,y){
  idZoomed=on;const z=$('#identifyZoom'),btn=$('#idZoomBtn');
  /* Centra o ponto na caixa: translate em % da própria caixa + scale com origem 0 0.
     Pan com clamp: a foto ampliada (ID_SCALE*100%) precisa COBRIR a caixa inteira,
     senão ponto de borda (24 pinos x=94.5, SATA/front panel y=95, EPS y=6.5)
     deixa faixa preta/vazia. Translate válido: [100-ID_SCALE*100, 0] nos dois eixos.
     O marcador mora dentro de #identifyZoom, então segue o mesmo transform e
     continua sobre o conector real mesmo quando o clamp tira o ponto do centro. */
  const clampPan=v=>Math.max(100-ID_SCALE*100,Math.min(0,v));
  const px=Math.max(0,Math.min(100,x??50)),py=Math.max(0,Math.min(100,y??50));
  z.style.transform=on?`translate(${clampPan(50-ID_SCALE*px)}%,${clampPan(50-ID_SCALE*py)}%) scale(${ID_SCALE})`:'';
  z.classList.toggle('zoomed',on);
  btn.textContent=on?'🔍 Voltar':'🔍 Zoom';
  btn.setAttribute('aria-pressed',on?'true':'false');
  btn.setAttribute('aria-label',on?'Voltar: desfazer o zoom da placa':'Ampliar foto da placa no ponto pedido');
}
function renderIdentify(){
  idStep=0;idErrors=0;setIdZoom(false);
  $('#idFeed').hidden=true;
  $('#idDots').innerHTML=shuffle(ID_TARGETS.map((t,i)=>i)).map((ti,n)=>{
    const t=ID_TARGETS[ti],edge=(t[1]>82?' label-left':(t[1]<18?' label-right':''))+(t[4]?' '+t[4]:'');
    return `<button type="button" class="hot-dot${edge}" data-i="${ti}" style="left:${t[1]}%;top:${t[2]}%" aria-label="Ponto ${n+1}"><span class="hot-num">${n+1}</span><span class="hot-label">${t[0]}</span></button>`;
  }).join('');
  document.querySelectorAll('.hot-dot').forEach(d=>d.addEventListener('click',e=>{e.stopPropagation();pickId(d)}));
  updateIdPrompt();
}
function updateIdPrompt(){
  $('#idScore').textContent=`${idStep}/8 · ${idErrors} erro(s)`;
  $('#idPrompt').textContent=idStep<8?`Clique em: ${ID_TARGETS[idStep][0]}`:'Placa dominada! 🎉';
}
function pickId(dot){
  /* tocar no ponto já achado durante um zoom manual volta — igual ao botão Voltar */
  if(dot.classList.contains('found')){if(idZoomed)setIdZoom(false);return}
  if(idStep>=8)return;
  const feed=$('#idFeed');feed.hidden=false;
  const t=ID_TARGETS[+dot.dataset.i];
  if(+dot.dataset.i===idStep){
    dot.classList.add('found');idStep++;
    /* Acerto volta sozinho p/ placa inteira, sem zoom: o marcador+rótulo ficam
       visíveis no conector e o próximo ponto já está na tela (sem tocar em Voltar). */
    setIdZoom(false);
    feed.innerHTML=`<b>✓ ${t[0]}.</b> ${t[3]}${idStep===8?` <b>Identificou os 8 conectores</b> com ${idErrors} erro(s). Isso é leitura de placa-mãe de técnico.`:' Ache o próximo na placa inteira.'}`;
    dica(feed.innerHTML,'acerto');
  }else{
    idErrors++;dot.classList.add('shaking');setTimeout(()=>dot.classList.remove('shaking'),500);
    feed.innerHTML=`<b>✗ Não é esse.</b> Procure: ${ID_TARGETS[idStep][0]}.`;
    dica(feed.innerHTML,'erro');
  }
  updateIdPrompt();
}
$('#idZoomBtn').addEventListener('click',e=>{e.stopPropagation();
  if(idZoomed){setIdZoom(false);return}
  /* Zoom enquadra o ponto PEDIDO agora, não o centro da placa */
  const t=ID_TARGETS[Math.min(idStep,ID_TARGETS.length-1)];
  setIdZoom(true,t[1],t[2])});
$('#identifyBox').addEventListener('click',e=>{
  if(idZoomed){setIdZoom(false);return}
  const r=$('#identifyBox').getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;
  setIdZoom(true,x,y);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&idZoomed)setIdZoom(false)});
$('#idReset').addEventListener('click',renderIdentify);
renderIdentify();
})();
