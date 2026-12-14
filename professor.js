(()=>{/* Aula com o Professor — IIFE, sem colisão global */
const $=s=>document.querySelector(s);
const norm=s=>(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
/* keys: grupos de conceitos; cada grupo aceita sinônimos */
const L=[
{id:'placa-mae',t:'Placa-mãe e formatos',img:'img/placa-mae.jpg',board:['ATX 30,5×24,4 cm · mATX menor · Mini-ITX 17×17','Chipset define recursos: B650/B760 × X670/Z790','Espaçadores alinhados = sem curto no gabinete'],
falas:['Bem-vindo à aula! Eu sou o Professor Circuito. Hoje a gente começa pela placa-mãe, que é onde tudo se conecta.','Os formatos são ATX, micro-ATX e Mini-ITX. O gabinete precisa aceitar o formato da placa, e placa maior costuma ter mais slots e conectores.','O chipset manda nos recursos: placas B, como B650 e B760, atendem a maioria; as X e Z liberam overclock e mais linhas PCIe.','Na montagem, confira os espaçadores do gabinete alinhados com os furos da placa. Espaçador no lugar errado fecha curto e o PC nem liga.'],
perguntas:[
{q:'Quais são os três formatos de placa-mãe mais comuns?',keys:[['atx'],['micro atx','matx','micro'],['mini itx','itx','mini']],modelo:'ATX, micro-ATX e Mini-ITX.',explica:'ATX é o padrão completo, micro-ATX é menor e mais barata, Mini-ITX é a compacta de um slot PCIe.'},
{q:'Por que os espaçadores do gabinete precisam estar alinhados com os furos da placa-mãe?',keys:[['curto','curto circuito'],['atras','traseira','contato','encosta','metal']],modelo:'Espaçador fora do furo encosta na traseira da placa e fecha curto-circuito, podendo impedir a partida e danificar a placa.',explica:'Metal encostando em trilha é curto. Sempre confira a posição antes de parafusar.'},
{q:'Qual a diferença prática entre um chipset B e um chipset X ou Z?',keys:[['overclock'],['recurso','linha','pcie','conex','usb','sata']],modelo:'O B atende o uso comum; X e Z liberam overclock e oferecem mais linhas PCIe e conexões.',explica:'Para cliente comum, B basta. X/Z é para quem vai overclockar ou usar muita expansão.'}]},
{id:'sockets',t:'AMD × Intel e sockets',img:'img/processador.jpg',board:['AM4: Ryzen 1000–5000 · DDR4 · pinos na CPU','AM5: Ryzen 7000+ · DDR5 · pinos na placa','LGA1700: Intel 12ª–14ª · LGA1851: Core Ultra'],
falas:['Agora o duelo AMD contra Intel. O que manda é o socket: processador só encaixa no socket certo, sem forçar nunca.','Na AMD, AM4 usa Ryzen até a série 5000 com memória DDR4 e pinos no processador. AM5 é Ryzen 7000 em diante, só DDR5, pinos na placa.','Na Intel, LGA1700 cobre da décima segunda à décima quarta geração. O LGA1851 é dos Core Ultra mais novos.','E atenção: encaixar não basta. A BIOS precisa suportar aquele processador, senão a máquina liga sem dar vídeo.'],
perguntas:[
{q:'Um Ryzen 5 5600 e um Ryzen 5 7600 usam o mesmo socket e a mesma memória?',keys:[['nao'],['am4'],['am5'],['ddr4'],['ddr5']],modelo:'Não. O 5600 é AM4 com DDR4; o 7600 é AM5 só com DDR5.',explica:'Trocar de geração na AMD trocou socket e memória junto. Confira antes de orçar upgrade.'},
{q:'O processador encaixou no socket, mas a máquina liga sem vídeo. O que pode faltar?',keys:[['bios'],['atualiz','suporte','compativel','versao']],modelo:'Suporte na BIOS: pode ser preciso atualizar a BIOS para reconhecer o processador.',explica:'Socket igual não garante suporte. A lista de CPUs suportadas fica no site da placa-mãe.'},
{q:'Onde ficam os pinos no AM4 e onde ficam no AM5 e nos Intel LGA?',keys:[['am4','processador','cpu'],['placa','socket']],modelo:'No AM4 os pinos ficam no processador; no AM5 e nos LGA da Intel, os pinos ficam no socket da placa-mãe.',explica:'Por isso AM4 entorta pino da CPU, e LGA entorta pino da placa — os dois pedem cuidado.'}]},
{id:'cpu',t:'Instalando o processador',img:'img/processador.jpg',board:['Triângulo da CPU alinha com o do socket','Zero força: caiu no lugar, fecha a trava','Nunca toque nos contatos/pinos'],
falas:['Instalar processador é precisão, não força. Primeiro abra a alavanca do socket e retire a tampa protetora.','Alinhe o triângulo dourado do processador com a marca do socket. Ele tem que cair sozinho no lugar, sem empurrar.','Fechou a trava, pronto. Se precisou forçar, está errado: pare, retire e confira a orientação e os pinos.','Segure sempre pelas bordas. Dedo no contato deixa gordura e pode gerar mau contato difícil de diagnosticar.'],
perguntas:[
{q:'Como você sabe a orientação certa do processador no socket?',keys:[['triangulo','marca','seta'],['alinha','socket']],modelo:'Alinhando o triângulo do processador com a marca correspondente no socket.',explica:'Todo socket tem essa referência. Errou a orientação, não fecha — e forçar quebra pino.'},
{q:'O processador não assentou e você precisou empurrar. O que fazer?',keys:[['parar','para','retirar','tira','nao forcar','sem forcar'],['orientacao','pino','conferir','verificar']],modelo:'Parar, retirar e conferir orientação e pinos. Processador certo encaixa sem força.',explica:'Força em CPU é sinônimo de pino entortado. Na entrevista, essa frase mostra experiência.'},
{q:'Por que segurar o processador só pelas bordas?',keys:[['contato','pino'],['gordura','sujeira','mau contato','estatica','esd']],modelo:'Para não sujar os contatos com gordura dos dedos nem danificar pinos, evitando mau contato.',explica:'Vale para CPU, RAM e placa de vídeo: sempre pelas bordas.'}]},
{id:'cooler',t:'Cooler e pasta térmica',img:'img/cooler-fan.jpg',board:['Pasta: grão de ervilha no centro','Aperto em X, aos poucos, sem excesso','Cabo no CPU_FAN, nunca no SYS_FAN'],
falas:['Cooler bem instalado é temperatura sob controle. Limpe a pasta velha com álcool isopropílico e papel que não solte fiapo.','Pasta nova é um grão de ervilha no centro do processador. Pasta demais vaza, de menos deixa bolha de ar e esquenta.','Aperte os parafusos em cruz, um pouco de cada vez, para a pressão ficar uniforme sobre o processador.','E ligue o cabo no conector CPU_FAN. Se ligar no lugar errado, a placa pode acusar erro de fan e nem dar boot.'],
perguntas:[
{q:'Qual a quantidade certa de pasta térmica e onde aplicar?',keys:[['grao','ervilha','pequena','pouca'],['centro','meio']],modelo:'Um grão de ervilha no centro do processador; a pressão do cooler espalha.',explica:'Excesso vaza para o socket, falta deixa bolha. O grão resolve os dois.'},
{q:'Por que apertar os parafusos do cooler em cruz?',keys:[['pressao','uniforme','igual'],['empenar','trincar','contato']],modelo:'Para distribuir a pressão uniformemente, com bom contato e sem empenar a placa.',explica:'Aperto de um lado só inclina o cooler e um canto do CPU fica sem contato.'},
{q:'Em qual conector vai o cabo do cooler do processador?',keys:[['cpu fan','cpu_fan','cpufan']],modelo:'No CPU_FAN da placa-mãe.',explica:'É o conector que a placa monitora. Sem sinal ali, muitas placas travam o boot com aviso.'}]},
{id:'ram',t:'RAM e dual channel',img:'img/memoria-ram.jpg',board:['Dual channel: slots A2 + B2','DDR4 ≠ DDR5: entalhe e voltagem diferentes','XMP (Intel) / EXPO (AMD) na BIOS'],
falas:['Memória RAM parece simples, mas é onde mora metade dos problemas de boot. Dois pentes vão nos slots A2 e B2 para ativar o dual channel.','Dual channel dobra a largura de banda. Um pente só, principalmente com vídeo integrado, derruba o desempenho.','DDR4 e DDR5 não são intercambiáveis: entalhe e voltagem são diferentes. Nunca force um pente no slot errado.','Depois de montar, ative o XMP na Intel ou EXPO na AMD, senão a memória roda abaixo da velocidade anunciada.'],
perguntas:[
{q:'Com dois pentes de RAM, em quais slots você instala e por quê?',keys:[['a2','segundo'],['b2','quarto'],['dual channel','banda']],modelo:'Nos slots A2 e B2, para ativar o dual channel e dobrar a largura de banda.',explica:'É a configuração que o manual recomenda na maioria das placas de quatro slots.'},
{q:'Dá para usar DDR4 numa placa DDR5 se encaixar com jeitinho?',keys:[['nao'],['entalhe','voltagem','incompativel','diferente']],modelo:'Não. Entalhe e voltagem são diferentes; são incompatíveis e forçar danifica pente e slot.',explica:'Memória segue a plataforma: AM4 é DDR4, AM5 é DDR5, Intel depende da placa.'},
{q:'A memória de 6000 está rodando a 4800. O que falta ativar?',keys:[['xmp','expo'],['bios']],modelo:'O perfil XMP, na Intel, ou EXPO, na AMD, dentro da BIOS.',explica:'Sem o perfil, a placa usa a velocidade padrão conservadora.'}]},
{id:'gpu',t:'Placa de vídeo',img:'img/placa-video.jpg',board:['Slot PCIe x16 principal + trava','Energia PCIe 6/8 pinos ou 12VHPWR até o fim','Cabo do monitor na GPU, não na placa-mãe'],
falas:['Placa de vídeo vai no slot PCIe x16 principal, o mais perto do processador, até a trava fazer clique.','Parafuse o suporte no gabinete: placa pesada sem apoio entorta o slot com o tempo.','Ligue a energia PCIe de seis ou oito pinos, ou o 12VHPWR nas placas novas, encaixado até o fim, sem folga.','E o clássico: cabo do monitor ligado na placa de vídeo, não na placa-mãe. Metade dos chamados de sem vídeo é isso.'],
perguntas:[
{q:'Cliente liga o PC novo e não dá vídeo, mas as fans giram. Primeira conferência?',keys:[['cabo','monitor','hdmi','displayport'],['placa de video','gpu','nao na placa mae']],modelo:'Se o cabo do monitor está na placa de vídeo, e não na saída da placa-mãe.',explica:'Com GPU dedicada instalada, a saída da placa-mãe geralmente fica desativada.'},
{q:'Qual slot usar para a placa de vídeo e o que confirma o encaixe?',keys:[['pcie x16','x16','principal'],['trava','clique']],modelo:'O PCIe x16 principal, até a trava do slot fechar com clique.',explica:'Slot secundário pode rodar em x4 e limitar a placa.'},
{q:'Qual o cuidado com o conector 12VHPWR das placas novas?',keys:[['ate o fim','totalmente','fundo','sem folga'],['derreter','queimar','aquecer','mau contato']],modelo:'Encaixar até o fim, sem folga; mau contato nesse conector pode aquecer e derreter.',explica:'É o conector de até 600 watts. Encaixe parcial concentra corrente em poucos pinos.'}]},
{id:'fonte',t:'Fonte e cabos de energia',img:'img/fonte.jpg',board:['24 pinos placa-mãe · EPS 4+4 CPU · PCIe 6+2 GPU','EPS ≠ PCIe: não são intercambiáveis','Nunca misture cabos modulares de outra fonte'],
falas:['Fonte é o coração elétrico. Dimensione somando CPU e GPU com margem, e lembre: 80 Plus é eficiência, não selo de qualidade.','Os cabos principais: 24 pinos na placa-mãe, EPS quatro mais quatro no processador e PCIe seis mais dois na placa de vídeo.','EPS e PCIe parecem iguais, mas a pinagem é diferente. Forçar o errado pode queimar placa e GPU.','E regra de ouro de bancada: cabo modular só serve na fonte dele. Mesmo encaixando, a pinagem muda entre marcas e modelos.'],
perguntas:[
{q:'Qual cabo alimenta o processador e qual alimenta a placa de vídeo?',keys:[['eps','4+4','oito pinos cpu'],['pcie','6+2','seis mais dois']],modelo:'O EPS 4+4 alimenta o processador; o PCIe 6+2 alimenta a placa de vídeo.',explica:'São parecidos por fora e diferentes por dentro. Confira a escrita no conector.'},
{q:'O cliente trocou a fonte e quer reaproveitar os cabos modulares antigos. Pode?',keys:[['nao'],['pinagem','diferente','queimar','curto']],modelo:'Não. Cabos modulares têm pinagem própria de cada fonte; reaproveitar pode fechar curto e queimar componentes.',explica:'Essa é pergunta clássica de entrevista e erro que destrói SSD na vida real.'},
{q:'O que o selo 80 Plus garante?',keys:[['eficiencia'],['nao','qualidade']],modelo:'Eficiência energética. Não garante qualidade dos componentes nem proteções.',explica:'Fonte boa se avalia por projeto, proteções e reputação, não só pelo selo.'}]},
{id:'nvme',t:'SSD NVMe M.2',img:'img/ssd-nvme.jpg',board:['Encaixa a 30°, abaixa e parafusa','Slot M.2 principal: linhas direto da CPU','Dissipador ajuda em uso pesado'],
falas:['NVMe é o armazenamento rápido da vez. Ele entra no slot M.2 inclinado, a uns trinta graus, até os contatos sumirem.','Depois abaixe a outra ponta e prenda com o parafuso ou a trava do slot. Sem prender, ele levanta e some do sistema.','Prefira o slot M.2 principal, ligado direto ao processador, para a velocidade máxima.','Se a placa tiver dissipador de M.2, use: NVMe quente reduz a velocidade para se proteger.'],
perguntas:[
{q:'Como se instala fisicamente um SSD NVMe M.2?',keys:[['inclinado','30 graus','angulo'],['parafuso','trava','prende']],modelo:'Encaixa inclinado a cerca de 30 graus no slot M.2, abaixa e prende com parafuso ou trava.',explica:'Forçar reto quebra o conector. O ângulo é parte do encaixe.'},
{q:'Por que preferir o slot M.2 principal?',keys:[['cpu','processador','direto'],['velocidade','linhas','maxima']],modelo:'Porque ele usa linhas PCIe direto do processador, entregando a velocidade máxima do SSD.',explica:'Slots secundários passam pelo chipset e dividem banda com o resto.'},
{q:'NVMe fica lento em transferência longa. Suspeita?',keys:[['temperatura','quente','calor','aquecimento'],['dissipador','throttling','reduz']],modelo:'Aquecimento: o controlador reduz a velocidade para se proteger. Dissipador e fluxo de ar resolvem.',explica:'Chama thermal throttling. Em gabinete fechado sem ar, é comum.'}]},
{id:'sata',t:'SSD e HD SATA',img:'img/ssd-nvme.jpg',board:['Dados 7 pinos + energia 15 pinos','Conector em L: só encaixa de um jeito','HD mecânico: nada de impacto ligado'],
falas:['SSD e HD SATA usam dois cabos: dados, de sete pinos, ligando na placa-mãe, e energia, de quinze pinos, vindo da fonte.','Os conectores têm formato em L, então só encaixam de um jeito. Se não entrou fácil, vire e confira, sem forçar.','HD mecânico é frágil: nada de bater ou mover o gabinete com ele ligado, e parafuse bem para não vibrar.','E lembre que em algumas placas, usar certo slot M.2 desativa portas SATA. O manual mostra a tabela.'],
perguntas:[
{q:'Quais os dois cabos de um SSD SATA e para onde vai cada um?',keys:[['dados','7 pinos','sete'],['energia','15 pinos','quinze','fonte']],modelo:'Cabo de dados de 7 pinos para a placa-mãe e cabo de energia de 15 pinos vindo da fonte.',explica:'Sem um dos dois, o disco nem aparece na BIOS.'},
{q:'O SSD SATA sumiu depois que você instalou um NVMe. O que pode ter acontecido?',keys:[['desativa','compartilha','linhas'],['sata','porta','manual']],modelo:'O slot M.2 usado pode compartilhar linhas e desativar aquela porta SATA; a tabela está no manual da placa.',explica:'Trocar o cabo para outra porta SATA costuma resolver na hora.'},
{q:'Qual cuidado especial com HD mecânico?',keys:[['impacto','batida','mover','vibracao'],['parafus','fixar','preso']],modelo:'Evitar impacto e movimento com ele ligado e fixar bem com parafusos para não vibrar.',explica:'A cabeça de leitura voa sobre o prato; impacto pode riscar a superfície.'}]},
{id:'fans',t:'Fans e fluxo de ar',img:'img/cooler-fan.jpg',board:['Frente/baixo entra · trás/topo sai','Seta no corpo da fan indica o fluxo','PWM 4 pinos: controle por temperatura'],
falas:['Fluxo de ar tem direção: entra pela frente e por baixo, sai por trás e por cima, acompanhando o calor que sobe.','Toda fan tem setas no corpo mostrando para onde sopra e para onde gira. Confira antes de parafusar.','Fan de quatro pinos é PWM: a placa controla a velocidade pela temperatura, silenciosa no leve e forte no pesado.','Pressão levemente positiva, mais ar entrando com filtro do que saindo, reduz a poeira dentro do gabinete.'],
perguntas:[
{q:'Como montar o fluxo de ar padrão de um gabinete?',keys:[['frente','baixo','entra'],['tras','topo','cima','sai']],modelo:'Entrada pela frente e por baixo; saída por trás e por cima.',explica:'É o caminho natural do ar quente, que sobe.'},
{q:'Como saber para que lado uma fan sopra antes de instalar?',keys:[['seta'],['corpo','lateral','carcaca']],modelo:'Pelas setas gravadas no corpo da fan, que indicam fluxo de ar e sentido de rotação.',explica:'Sem seta visível, o lado da grade e do adesivo geralmente é o da saída.'},
{q:'O que muda numa fan PWM de 4 pinos?',keys:[['velocidade','controle','temperatura'],['placa','bios','curva']],modelo:'A placa controla a velocidade conforme a temperatura, pela curva definida na BIOS.',explica:'Três pinos controla por voltagem, com menos precisão e faixa menor.'}]},
{id:'frontpanel',t:'Front panel e conectores',img:'img/conectores.jpg',board:['Power SW · Reset · HDD LED · Power LED','Polaridade só importa nos LEDs','USB 3.0 azul · HD Audio · seguir o manual'],
falas:['Front panel é o conjuntinho de fios do botão de ligar. Power SW e Reset são só contatos: polaridade não importa.','Já os LEDs, Power LED e HDD LED, têm positivo e negativo. Invertidos, simplesmente não acendem.','USB 3.0 é o conector azul largo, frágil: encaixe reto, sem balançar, porque os pinos entortam fácil.','Na dúvida, manual da placa-mãe aberto do lado. Cada fabricante muda a ordem dos pininhos.'],
perguntas:[
{q:'Em quais fios do front panel a polaridade importa?',keys:[['led'],['power led','hdd led']],modelo:'Só nos LEDs, Power LED e HDD LED. Power SW e Reset funcionam de qualquer lado.',explica:'Botão é contato seco; LED é diodo, só conduz num sentido.'},
{q:'O PC liga pelo botão, mas o LED de energia não acende. Provável causa?',keys:[['invertido','polaridade'],['led']],modelo:'LED ligado com a polaridade invertida. Inverter os dois fiozinhos resolve.',explica:'Não é defeito: LED invertido só não conduz.'},
{q:'Qual o cuidado ao encaixar o USB 3.0 frontal?',keys:[['reto','alinhado'],['pino','entortar','fragil','forcar']],modelo:'Encaixar reto e alinhado, sem forçar nem balançar, porque os pinos são frágeis e entortam.',explica:'É um dos conectores que mais volta com pino torto na assistência.'}]},
{id:'diagnostico',t:'Diagnóstico: liga sem vídeo',img:'img/diagnostico.jpg',board:['Método: simples → invasivo, um por vez','Monitor na GPU · cabos · RAM 1 pente no A2','LEDs Q-Code: CPU · DRAM · VGA · BOOT'],
falas:['Agora a aula que mais cai em entrevista: liga, gira fan, mas não dá vídeo. Método vence chute.','Comece pelo simples: monitor ligado, cabo na placa de vídeo, cabos de 24 pinos, EPS e PCIe bem encaixados.','Depois a RAM: um pente só no slot A2, contatos limpos. Memória mal encaixada é a causa número um.','Persistiu, teste fora do gabinete para eliminar curto de espaçador, faça Clear CMOS e leia os LEDs de diagnóstico: CPU, DRAM, VGA e BOOT apontam o culpado.'],
perguntas:[
{q:'PC liga sem vídeo. Descreva sua ordem de diagnóstico.',keys:[['monitor','cabo','gpu','placa de video'],['ram','memoria'],['fonte','cabo','energia'],['fora do gabinete','clear cmos','isolar','elimina']],modelo:'Confirmo monitor e cabo na GPU, cabos de energia, testo RAM com um pente no A2, Clear CMOS, testo fora do gabinete e isolo peça a peça.',explica:'Essa resposta, nessa ordem, é o que o entrevistador quer ouvir: método por eliminação.'},
{q:'O LED DRAM da placa fica aceso e não dá vídeo. Para onde olhar?',keys:[['memoria','ram'],['encaixe','slot','contato','pente']],modelo:'Para a memória: reencaixar, limpar contatos e testar um pente por vez nos slots.',explica:'Os LEDs Q-Code foram feitos para isso: cada um aponta um estágio do POST.'},
{q:'Por que testar a placa fora do gabinete?',keys:[['curto','espacador'],['gabinete','isol','eliminar']],modelo:'Para eliminar curto de espaçador ou contato com o gabinete e isolar a placa das outras variáveis.',explica:'Montagem mínima sobre a caixa da placa: CPU, um pente, fonte e vídeo.'}]},
{id:'bios',t:'BIOS, UEFI e XMP',img:'img/bios.jpg',board:['Boot: ordem dos dispositivos','XMP/EXPO libera a velocidade da RAM','Atualizar BIOS: nunca desligar no processo'],
falas:['BIOS, hoje UEFI, é o firmware que acorda a máquina e entrega o controle ao sistema operacional.','Nela você define a ordem de boot, ativa XMP ou EXPO da memória e confere temperaturas e fans.','Atualizar BIOS é procedimento de risco: energia estável, arquivo exato do modelo e nunca desligar no meio.','Configurou algo errado e não boota? Clear CMOS pelo jumper ou tirando a bateria volta tudo ao padrão.'],
perguntas:[
{q:'Quais os cuidados ao atualizar a BIOS?',keys:[['nao desligar','energia','estavel','nobreak'],['modelo','arquivo','versao','exato']],modelo:'Arquivo exato do modelo da placa, energia estável e nunca desligar ou reiniciar durante o processo.',explica:'Interromper no meio pode inutilizar a placa. Só atualize com motivo: suporte a CPU ou correção.'},
{q:'Mexeu na BIOS e a máquina não boota mais. Como recuperar?',keys:[['clear cmos','cmos'],['jumper','bateria']],modelo:'Clear CMOS pelo jumper da placa ou removendo a bateria por alguns minutos, voltando aos padrões.',explica:'Com a fonte desligada da tomada, sempre.'},
{q:'Para que serve a ordem de boot na BIOS?',keys:[['ordem','primeiro'],['dispositivo','ssd','pendrive','sistema']],modelo:'Definir de qual dispositivo a máquina tenta iniciar primeiro: SSD do sistema, pendrive de instalação e assim por diante.',explica:'É o que você muda para instalar o Windows pelo pendrive.'}]},
{id:'esd',t:'ESD, ferramentas e bancada',img:'img/ferramentas.jpg',board:['Pulseira antiestática ou tocar no metal','Desligar da tomada e descarregar a fonte','Phillips, pinça, multímetro, álcool isopropílico'],
falas:['Última aula: segurança da peça e sua. Descarga eletrostática, o ESD, pode matar componente sem você sentir nada.','Use pulseira antiestática ou toque numa parte metálica aterrada antes de mexer, e segure placas pelas bordas.','Antes de abrir: desligue da tomada e aperte o botão power para descarregar os capacitores da fonte.','Kit básico de bancada: chave Phillips, pinça, multímetro, álcool isopropílico e pasta térmica. Com isso você resolve a maioria.'],
perguntas:[
{q:'Como se proteger contra descarga eletrostática ao montar um PC?',keys:[['pulseira','antiestatica','aterrad'],['bordas','metal','tocar']],modelo:'Pulseira antiestática aterrada ou tocar em metal aterrado antes, segurando as placas pelas bordas.',explica:'A descarga que você nem sente já passa de mil volts.'},
{q:'Antes de trocar uma peça, qual o procedimento com a energia?',keys:[['desligar','tomada','tirar'],['descarregar','botao power','capacitor']],modelo:'Desligar e tirar da tomada, depois apertar o botão power para descarregar os capacitores.',explica:'Fonte desligada no botão ainda pode guardar carga.'},
{q:'Quais ferramentas básicas um técnico de bancada precisa ter?',keys:[['phillips','chave'],['multimetro'],['pinca','alcool','pasta']],modelo:'Chave Phillips, pinça, multímetro, álcool isopropílico e pasta térmica.',explica:'Multímetro separa achismo de diagnóstico em fonte e continuidade.'}]}
];
const ENTREVISTA=[
{q:'Me conte como você diagnostica um computador que liga mas não dá vídeo.',keys:[['monitor','cabo','gpu'],['ram','memoria'],['energia','fonte','cabo'],['elimina','isolar','um por vez','metodo']],modelo:'Confirmo monitor/cabo na GPU e energia, testo RAM com um pente, Clear CMOS, fora do gabinete e isolo por eliminação.'},
{q:'Como você dimensiona a fonte para um PC gamer?',keys:[['gpu','placa de video','consumo'],['cpu','processador'],['margem','folga'],['qualidade','protecao','marca']],modelo:'Somo consumo de GPU e CPU, adiciono margem de folga e escolho fonte de qualidade com proteções, não só pelo 80 Plus.'},
{q:'Cliente quer upgrade de processador. O que você confere antes de orçar?',keys:[['socket'],['chipset','placa mae'],['bios'],['memoria','ddr','fonte','cooler']],modelo:'Socket, chipset, suporte na BIOS, tipo de memória e se fonte e cooler aguentam o novo processador.'},
{q:'Qual a diferença entre SSD SATA e NVMe para o cliente?',keys:[['velocidade','rapido','nvme'],['pcie','m2'],['sata','cabo','preco']],modelo:'NVMe usa PCIe pelo slot M.2 e é várias vezes mais rápido; SATA usa cabos, é mais barato e serve bem para arquivos.'},
{q:'PC desliga sozinho jogando. Suas suspeitas?',keys:[['temperatura','aquecimento','cooler'],['fonte'],['driver','memoria','ram']],modelo:'Temperatura de CPU/GPU, fonte no limite ou com defeito, e depois memória e drivers, monitorando com teste de estresse.'},
{q:'Como você evita danificar peças por eletricidade estática?',keys:[['pulseira','antiestatica','aterrad'],['bordas'],['desligar','tomada']],modelo:'Pulseira antiestática, placas pelas bordas e máquina fora da tomada antes de mexer.'},
{q:'A memória de 3200 está rodando a 2133. O que você faz?',keys:[['xmp','expo'],['bios']],modelo:'Ativo o perfil XMP ou EXPO na BIOS e confirmo a velocidade depois do boot.'},
{q:'Por que não reaproveitar cabos modulares de outra fonte?',keys:[['pinagem'],['curto','queimar','danificar']],modelo:'A pinagem muda entre fontes; cabo errado pode fechar curto e queimar componentes, mesmo encaixando.'},
{q:'Como você organiza a montagem para entregar um PC limpo e frio?',keys:[['cabo','cable management','organiza'],['fluxo de ar','fan'],['teste','temperatura','estresse']],modelo:'Cabos roteados atrás da bandeja, fluxo de ar frente-trás e teste de estresse com monitoramento de temperatura antes da entrega.'},
{q:'Cliente relata tela azul aleatória. Por onde começa?',keys:[['memoria','ram','memtest'],['temperatura'],['driver','atualiz'],['disco','ssd','saude']],modelo:'Testo memória com MemTest86, confiro temperaturas, drivers e saúde do disco, um item por vez.'}];
/* ===== estado ===== */
let mode='aula',lesson=null,step=0,phase='idle',score=0,total=0,answered=0,muted=false,paused=false,lastText='',rec=null,recOn=false;
let progress={};try{progress=JSON.parse(localStorage.getItem('hw-professor')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('hw-professor',JSON.stringify(progress))}catch(e){}};
const els={};
['profAvatar','profStatus','profBoardTitle','profBoardList','profBoardImg','profCaption','profLessons','profStart','profContinue','profRepeat','profPause','profMute','profRate','profAnswer','profSend','profMic','profSkip','profModel','profScore','profBar','profCert','profNote','profInterview'].forEach(id=>els[id]=document.getElementById(id));
if(!els.profCaption)return;
/* ===== voz (desbloqueio por gesto, sem cancel imediato, keepalive) ===== */
const synth=window.speechSynthesis||null;
let voiceBR=null,voiceUnlocked=false,speakSeq=0,keepAlive=null,balloonTimer=null;
/* erro/aviso de voz só depois de tentativa explícita (Testar voz ou falar
   a partir de um gesto); no carregamento, silêncio total sobre voz */
let voiceAttempted=false;
const gestured=()=>{try{return !!(navigator.userActivation&&navigator.userActivation.isActive)}catch(e){return false}};
let floatEl=null,floatBalloon=null,floatText=null,floatStatus=null,floatMuteBtn=null,reopenBtn=null;
let floatMin=false,profSectionVisible=false;
/* Fechar o balão (ou o flutuante) persiste na sessão da aba: nenhuma fala/dica
   nova reabre — só clique explícito no avatar (ou no botão 🎓 de reabrir).
   Legenda e voz continuam normalmente, sem balão. */
const BALLOON_KEY='hw-prof-balao-fechado',FLOAT_KEY='hw-prof-float-fechado';
const sessionGet=k=>{try{return sessionStorage.getItem(k)==='1'}catch(e){return false}};
const sessionSet=(k,v)=>{try{v?sessionStorage.setItem(k,'1'):sessionStorage.removeItem(k)}catch(e){}};
let balloonDismissed=sessionGet(BALLOON_KEY),floatClosed=sessionGet(FLOAT_KEY);
function setBalloonDismissed(v){
  balloonDismissed=!!v;sessionSet(BALLOON_KEY,balloonDismissed);
  if(balloonDismissed){if(balloonTimer)clearTimeout(balloonTimer);if(floatBalloon)floatBalloon.hidden=true}
}
function setFloatClosed(v){floatClosed=!!v;sessionSet(FLOAT_KEY,floatClosed)}
function pickVoice(){
  if(!synth)return null;
  const vs=synth.getVoices()||[];
  voiceBR=vs.find(v=>/pt[-_]BR/i.test(v.lang))||vs.find(v=>/^pt/i.test(v.lang))||null;
  return voiceBR;
}
if(synth){
  pickVoice();
  if('onvoiceschanged' in synth)synth.onvoiceschanged=pickVoice;
  [300,1000,2500].forEach(ms=>setTimeout(pickVoice,ms)); /* vozes carregam async no Chrome/Android */
}
/* Desbloqueia o speechSynthesis no primeiro gesto: resume + utterance curta e muda.
   Sem isso, Chrome/Android ignora speak() chamado fora de um gesto direto. */
function unlockVoice(){
  if(voiceUnlocked||!synth)return;
  voiceUnlocked=true;
  try{
    synth.resume();
    const u=new SpeechSynthesisUtterance('.');
    u.lang='pt-BR';u.volume=0;u.rate=1;
    const v=pickVoice();if(v)u.voice=v;
    synth.speak(u);
  }catch(e){}
}
document.addEventListener('pointerdown',unlockVoice,{once:true,capture:true,passive:true});
document.addEventListener('keydown',unlockVoice,{once:true,capture:true});
function stopKeepAlive(){if(keepAlive){clearInterval(keepAlive);keepAlive=null}}
function startKeepAlive(){
  stopKeepAlive();
  /* Chrome pausa falas longas sozinho (~15s); resume periódico mantém falando */
  keepAlive=setInterval(()=>{if(synth&&synth.speaking&&!paused){try{synth.resume()}catch(e){}}},4000);
}
function speak(text,opts){
  opts=opts||{};
  const clean=String(text||'').replace(/<[^>]+>/g,'').trim();
  if(!clean)return;
  lastText=clean;
  if(opts.caption!==false){
    els.profCaption.innerHTML='<span class="who">PROFESSOR CIRCUITO</span>'+clean;
    els.profCaption.className='prof-caption';
  }
  showBalloon(clean,opts.tipo,opts.forceBalloon);
  const explicit=!!opts.explicit||gestured();
  if(explicit)voiceAttempted=true;
  const showVoiceError=voiceAttempted;
  if(muted){setTalking(false);return}
  if(!synth){
    if(explicit&&els.profNote)els.profNote.textContent='Este navegador não tem voz de leitura: acompanhe pela legenda do professor.';
    setTalking(false);return}
  unlockVoice();
  const my=++speakSeq;
  paused=false;if(els.profPause)els.profPause.textContent='⏸ Pausar';
  const launch=retry=>{
    if(my!==speakSeq||muted)return;
    let started=false;
    const u=new SpeechSynthesisUtterance(clean);
    u.lang='pt-BR';
    const v=pickVoice();if(v)u.voice=v; /* sem voz pt: navegador usa a padrão com lang pt-BR */
    u.volume=1;
    u.rate=parseFloat((els.profRate&&els.profRate.value)||'1')||1;
    u.pitch=1;
    u.onstart=()=>{started=true;setTalking(true);startKeepAlive()};
    u.onend=()=>{if(my===speakSeq){stopKeepAlive();setTalking(false);scheduleBalloonHide(7000)}};
    u.onerror=e=>{
      if(my!==speakSeq)return;
      stopKeepAlive();setTalking(false);
      const err=(e&&e.error)||'';
      if(err==='interrupted'||err==='canceled')return; /* cancel nosso, não é falha */
      if(!showVoiceError)return; /* sem tentativa explícita: silencioso */
      if(els.profNote)els.profNote.textContent='Não consegui tocar a voz do professor agora. Confira se o volume do aparelho está ligado e se a aba não está silenciada, depois toque em “Testar voz”. Enquanto isso, acompanhe pela legenda.';
      showBalloon('Não consegui tocar a voz. Confira o volume e toque em “Testar voz” na seção do professor. A legenda continua aqui.','bad',true);
    };
    try{synth.resume()}catch(e){}
    synth.speak(u);
    /* watchdog: se o Chrome engolir a fala sem disparar onstart, tenta 1 vez */
    setTimeout(()=>{
      if(!started&&my===speakSeq&&!retry&&!muted&&synth&&!synth.speaking&&!synth.pending){
        try{synth.resume()}catch(e){}
        launch(true);
      }
    },1600);
  };
  /* NUNCA cancel()+speak() no mesmo tick: o Chrome descarta a nova fala.
     Só cancela se já houver fala/fila, e aguarda ~70ms antes de falar. */
  if(synth.speaking||synth.pending){
    try{synth.cancel()}catch(e){}
    setTimeout(()=>launch(false),70);
  }else{
    launch(false);
  }
}
function setTalking(on){
  els.profAvatar.classList.toggle('talking',!!on);
  els.profStatus.textContent=on?'● FALANDO':'○ PRONTO';
  els.profStatus.classList.toggle('talking',!!on);
  if(floatEl)floatEl.classList.toggle('talking',!!on);
  if(floatStatus)floatStatus.textContent=on?'Falando…':(muted?'Mudo — toque no som':'Toque para ouvir');
  try{window.dispatchEvent(new CustomEvent('professor:falando',{detail:{falando:!!on,texto:lastText}}))}catch(e){}
}
/* ===== professor flutuante (todas as seções) ===== */
function scheduleBalloonHide(ms){
  if(balloonTimer)clearTimeout(balloonTimer);
  balloonTimer=setTimeout(()=>{if(floatBalloon)floatBalloon.hidden=true},ms||16000);
}
function showBalloon(text,tipo,force){
  if(!floatEl||!floatBalloon)return;
  /* forceBalloon NÃO ressuscita balão fechado/minimizado/flutuante fechado:
     force só fura a regra da seção do professor (abaixo). Quem reabre é o
     clique explícito no avatar, que limpa balloonDismissed/floatMin antes. */
  if(balloonDismissed||floatClosed||floatMin)return;
  /* dentro da seção do professor a legenda principal já mostra; balão só se forçado */
  if(profSectionVisible&&!force)return;
  floatText.textContent=text;
  floatBalloon.className='prof-float-balloon'+(tipo?' '+tipo:'');
  floatBalloon.hidden=false;
  scheduleBalloonHide(18000);
}
function syncMuteUI(){
  if(els.profMute)els.profMute.textContent=muted?'🔇 Mudo':'🔊 Som';
  if(floatMuteBtn){floatMuteBtn.textContent=muted?'🔇':'🔊';floatMuteBtn.setAttribute('aria-label',muted?'Ativar som do professor':'Silenciar professor')}
  if(floatStatus&&!(floatEl&&floatEl.classList.contains('talking')))floatStatus.textContent=muted?'Mudo — toque no som':'Toque para ouvir';
}
function setMuted(m){
  muted=!!m;
  if(muted&&synth){speakSeq++;stopKeepAlive();try{synth.cancel()}catch(e){}}
  syncMuteUI();setTalking(false);
}
function buildFloat(){
  floatEl=document.createElement('div');
  floatEl.className='prof-float';floatEl.id='profFloat';
  floatEl.innerHTML=
    '<div class="prof-float-balloon" hidden role="status" aria-live="polite">'+
      '<button type="button" class="prof-float-x" aria-label="Fechar balão">×</button><p></p></div>'+
    '<div class="prof-float-bar">'+
      '<button type="button" class="prof-float-avatar" aria-label="Professor Circuito: tocar para ouvir">'+
        '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="26" r="13" fill="none" stroke="currentColor" stroke-width="2.6"/>'+
        '<path d="M11 26a13 13 0 0 1 26 0" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>'+
        '<rect x="7" y="24" width="7" height="12" rx="3.5" fill="currentColor"/><rect x="34" y="24" width="7" height="12" rx="3.5" fill="currentColor"/>'+
        '<path d="M38 36q0 6-9 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="27" cy="42" r="2.6" fill="currentColor"/>'+
        '<circle cx="19" cy="25" r="1.9" fill="currentColor"/><circle cx="29" cy="25" r="1.9" fill="currentColor"/>'+
        '<path d="M19 31q5 4 10 0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'+
        '<span class="prof-float-dot" aria-hidden="true"></span></button>'+
      '<div class="prof-float-meta"><strong>Professor Circuito</strong><span class="prof-float-status">Toque para ouvir</span></div>'+
      '<button type="button" class="prof-float-btn prof-float-mute" aria-label="Silenciar professor">🔊</button>'+
      '<button type="button" class="prof-float-btn prof-float-min" aria-label="Minimizar professor">–</button>'+
      '<button type="button" class="prof-float-btn prof-float-close" aria-label="Fechar professor flutuante">×</button>'+
    '</div>';
  document.body.appendChild(floatEl);
  floatBalloon=floatEl.querySelector('.prof-float-balloon');
  floatText=floatBalloon.querySelector('p');
  floatStatus=floatEl.querySelector('.prof-float-status');
  floatMuteBtn=floatEl.querySelector('.prof-float-mute');
  reopenBtn=document.createElement('button');
  reopenBtn.type='button';reopenBtn.className='prof-float-reopen';reopenBtn.hidden=true;
  reopenBtn.textContent='🎓';reopenBtn.setAttribute('aria-label','Mostrar Professor Circuito');
  document.body.appendChild(reopenBtn);
  /* estado fechado de uma visita anterior nesta mesma sessão da aba */
  if(balloonDismissed)floatBalloon.hidden=true;
  if(floatClosed){floatEl.hidden=true;reopenBtn.hidden=false;floatBalloon.hidden=true}
  /* × do balão: fecha e persiste; voz/legenda seguem, balão só volta pelo avatar */
  floatEl.querySelector('.prof-float-x').onclick=()=>setBalloonDismissed(true);
  floatEl.querySelector('.prof-float-min').onclick=()=>{
    floatMin=true;floatEl.classList.add('min');setBalloonDismissed(true);
  };
  /* × do flutuante: idem, sem cancelar a voz em curso nem as próximas falas */
  floatEl.querySelector('.prof-float-close').onclick=()=>{
    setFloatClosed(true);setBalloonDismissed(true);
    floatEl.hidden=true;reopenBtn.hidden=false;
  };
  reopenBtn.onclick=()=>{
    setFloatClosed(false);setBalloonDismissed(false);floatMin=false;
    floatEl.hidden=false;floatEl.classList.remove('min');reopenBtn.hidden=true;
    speak('Voltei! Toque em “Professor, me explica” em qualquer seção que eu explico falando.',{caption:false,forceBalloon:true});
  };
  floatMuteBtn.onclick=()=>{unlockVoice();setMuted(!muted);if(!muted)speak('Som ligado. Agora você me ouve.',{caption:false,forceBalloon:true})};
  floatEl.querySelector('.prof-float-avatar').onclick=()=>{
    unlockVoice();
    /* clique explícito no avatar é o ÚNICO caminho que reabre o balão fechado */
    if(balloonDismissed||floatMin||floatClosed){
      setBalloonDismissed(false);setFloatClosed(false);floatMin=false;
      floatEl.hidden=false;floatEl.classList.remove('min');if(reopenBtn)reopenBtn.hidden=true;
      /* reabre mostrando a última fala, sem interromper nem repetir a voz
         (clicar de novo, já aberto, repete — comportamento de sempre) */
      if(lastText){showBalloon(lastText,'info',true);return}
    }else if(synth&&synth.speaking){
      speakSeq++;stopKeepAlive();try{synth.cancel()}catch(e){}setTalking(false);return;
    }
    speak(lastText||'Oi, eu sou o Professor Circuito. Role a página e toque em “Professor, me explica” na seção que você quiser entender.',{caption:false,forceBalloon:true});
  };
  syncMuteUI();
  const sec=document.getElementById('professor');
  if(sec&&'IntersectionObserver' in window){
    new IntersectionObserver(es=>{profSectionVisible=es[0].isIntersecting},{threshold:.12}).observe(sec);
  }
}
/* ===== botão Testar voz + botões "Professor, me explica" por seção ===== */
const EXPLICA={
  modulos:'Aqui ficam as lições e exercícios de bancada. Busque por um termo, como socket ou fonte, filtre por categoria e marque o que já estudou. Meu conselho: estude um módulo e logo depois treine a pergunta dele na entrevista oral.',
  realista:'Este é o simulador fotorrealista. Arraste cada peça real até o conector pulsante na placa e no gabinete, na ordem certa: placa-mãe, processador, cooler, memória, placa de vídeo e cabos. Toque num ponto para ouvir o nome do conector. É o treino mais parecido com a bancada de verdade.',
  interativo:'Aqui você monta o PC arrastando as peças para o gabinete. A ordem importa: placa-mãe primeiro, processador antes do cooler, cabos por último. Se errar, o simulador explica o porquê, do mesmo jeito que você vai explicar na entrevista.',
  missoes:'As missões são serviços reais de bancada, passo a passo. Em cada uma, escolha o próximo passo correto sem pular etapa de segurança, como desligar da tomada e usar pulseira antiestática. Placar, tempo e medalha ficam salvos.',
  quiz:'Quiz rápido de bancada: responda e veja na hora por que a alternativa certa é a certa. Errou, leia a explicação e repita. É assim que o conteúdo fixa para a entrevista.',
  entrevista:'Modo entrevista: leia a pergunta, responda em voz alta como se estivesse na frente do entrevistador e só depois revele a resposta modelo. Se quiser correção de verdade, use a entrevista oral comigo na seção do professor.',
  checklists:'Estes checklists são a ordem de diagnóstico que resolve: do mais simples ao mais invasivo, um componente por vez. Marque conforme avança. Na entrevista, descrever esse método vale mais que decorar peça.'
};
function buildExplainButtons(){
  Object.keys(EXPLICA).forEach(id=>{
    const sec=document.getElementById(id);if(!sec)return;
    const head=sec.querySelector('.section-head')||sec;
    if(head.querySelector('.prof-explain'))return;
    const b=document.createElement('button');
    b.type='button';b.className='btn prof-explain';
    b.innerHTML='🎓 Professor, me explica';
    b.onclick=()=>{unlockVoice();speak(EXPLICA[id],{caption:false,forceBalloon:true})};
    head.appendChild(b);
  });
}
function buildTestVoice(){
  const controls=document.querySelector('#professor .prof-controls');
  if(!controls||document.getElementById('profTestVoice'))return;
  const b=document.createElement('button');
  b.type='button';b.className='btn prof-test-voice';b.id='profTestVoice';
  b.textContent='🔊 Testar voz';
  b.onclick=()=>{
    voiceAttempted=true; /* tentativa explícita: a partir daqui erro pode aparecer */
    unlockVoice();
    if(muted)setMuted(false);
    if(synth&&!pickVoice()&&els.profNote)els.profNote.textContent='Nenhuma voz em português foi encontrada neste aparelho; vou falar com a voz padrão do navegador em pt-BR. Se sair com sotaque estranho, instale uma voz em português nas configurações de acessibilidade.';
    else if(synth&&els.profNote)els.profNote.textContent='';
    speak('Oi, eu sou o Professor Circuito. Está me ouvindo?',{forceBalloon:true,explicit:true});
  };
  const rate=controls.querySelector('.prof-rate');
  if(rate)controls.insertBefore(b,rate);else controls.appendChild(b);
}
buildFloat();buildExplainButtons();buildTestVoice();
/* ===== API pública + evento de dica de outros módulos ===== */
function dica(texto,tipo){
  if(!texto)return;
  speak(String(texto),{caption:false,tipo:tipo||'info',forceBalloon:true});
}
window.ProfessorCircuito={
  falar:texto=>{if(texto)speak(String(texto),{caption:false,forceBalloon:true})},
  dica:dica,
  responder:texto=>{if(texto)speak(String(texto),{forceBalloon:true})},
  estado:()=>({aula:lesson?lesson.t:null,aulaId:lesson?lesson.id:null,fase:phase,modo:mode,ultima:lastText,muted,balaoFechado:balloonDismissed,floatFechado:floatClosed,minimizado:floatMin}),
  repetirDevagar:()=>{if(!lastText)return;const r=els.profRate;const old=r?r.value:'1';if(r)r.value='0.7';speak(lastText,{forceBalloon:true});setTimeout(()=>{if(r)r.value=old},400)} /* rate lido no speak */
};
window.addEventListener('professor:dica',e=>{
  const d=(e&&e.detail)||{};
  if(d.texto)dica(d.texto,d.tipo);
});
function feedback(text,kind){
  speak(text,{tipo:kind});
  els.profCaption.classList.add(kind);
}
/* ===== quadro / aulas ===== */
function renderLessons(){
  els.profLessons.innerHTML=L.map(l=>{
    const done=progress[l.id]&&progress[l.id].done;
    return `<button data-lesson="${l.id}" class="${lesson&&lesson.id===l.id?'active':''} ${done?'done':''}">${done?'✓ ':''}${l.t}</button>`;
  }).join('');
  els.profLessons.querySelectorAll('button').forEach(b=>b.onclick=()=>startLesson(b.dataset.lesson));
}
function board(title,lines,img){
  els.profBoardTitle.textContent=title;
  els.profBoardList.innerHTML=lines.map(x=>`<li>${x}</li>`).join('');
  if(img){els.profBoardImg.src=img;els.profBoardImg.style.display=''}else els.profBoardImg.style.display='none';
}
function updateScore(){
  els.profScore.innerHTML=`<span>Placar: <b>${score}</b> / ${total*10} pts</span><span>Respondidas: <b>${answered}</b></span><span>Aulas concluídas: <b>${L.filter(l=>progress[l.id]&&progress[l.id].done).length}</b> / ${L.length}</span>`;
  const pct=total?Math.round(answered/total*100):0;
  els.profBar.style.width=pct+'%';
}
function startLesson(id){
  mode='aula';lesson=L.find(l=>l.id===id)||L[0];step=0;phase='falas';score=0;answered=0;total=lesson.perguntas.length;
  els.profCert.hidden=true;els.profAnswer.value='';
  board(lesson.t,lesson.board,lesson.img);renderLessons();updateScore();
  els.profContinue.disabled=false;els.profContinue.textContent='Continuar →';
  speak(lesson.falas[0]);
}
function currentQ(){return mode==='entrevista'?ENTREVISTA[step]:lesson.perguntas[step-lesson.falas.length]}
function advance(){
  if(phase==='idle'){startLesson(lesson?lesson.id:L[0].id);return}
  if(mode==='aula'&&phase==='falas'){
    step++;
    if(step<lesson.falas.length){speak(lesson.falas[step]);return}
    phase='perguntas';step=lesson.falas.length;
    ask(currentQ(),'Explicação feita. Agora eu pergunto e você responde, por voz ou texto. ');
    return;
  }
  if(phase==='perguntas'){
    const list=mode==='entrevista'?ENTREVISTA:lesson.perguntas;
    const idx=mode==='entrevista'?step:step-lesson.falas.length;
    if(idx<list.length){ask(list[idx]);return}
    finish();return;
  }
  if(phase==='fim'){startLesson(lesson?lesson.id:L[0].id)}
}
function ask(q,prefix){
  els.profAnswer.value='';els.profAnswer.focus({preventScroll:true});
  board(mode==='entrevista'?'Entrevista oral':'Pergunta do professor',[q.q,'Responda com suas palavras, como na entrevista.'],mode==='entrevista'?'img/diagnostico.jpg':lesson.img);
  speak((prefix||'')+q.q);
  els.profContinue.disabled=true;els.profContinue.textContent='Responda para continuar';
}
function evaluate(text,q){
  const t=' '+norm(text)+' ';
  const hits=q.keys.map(group=>group.some(syn=>t.includes(' '+norm(syn))||t.includes(norm(syn))));
  const got=hits.filter(Boolean).length;
  return{got,of:q.keys.length,missing:q.keys.filter((_,i)=>!hits[i])};
}
function submitAnswer(){
  if(phase!=='perguntas'){speak('Primeiro ouça a explicação e toque em Continuar. A pergunta vem logo depois.');return}
  const text=els.profAnswer.value.trim();
  if(!text){speak('Não ouvi sua resposta. Fale pelo microfone ou escreva no campo e toque em Responder.');return}
  const q=currentQ();const r=evaluate(text,q);
  answered++;
  let pts=0,kind,head;
  if(r.got===r.of){pts=10;kind='good';head='Isso aí, resposta completa! '}
  else if(r.got>=Math.ceil(r.of/2)){pts=5;kind='mid';head='Quase lá, você pegou a ideia principal. '}
  else{pts=0;kind='bad';head='Não foi dessa vez, mas é assim que se aprende. '}
  score+=pts;
  feedback(head+'O que eu esperava ouvir: '+q.modelo+(q.explica?' '+q.explica:''),kind);
  board('Correção',[q.modelo,...(q.explica?[q.explica]:[]),`Você fez ${pts} de 10 pontos nesta pergunta.`],mode==='entrevista'?'img/diagnostico.jpg':lesson.img);
  step++;
  els.profContinue.disabled=false;els.profContinue.textContent='Próxima →';
  phase='perguntas';updateScore();
  /* próxima pergunta só ao tocar Continuar: marca estado de espera */
  phase='espera';
}
function finish(){
  phase='fim';
  const max=total*10;const pct=max?Math.round(score/max*100):0;
  if(mode==='aula'&&lesson){progress[lesson.id]={done:true,score:Math.max(score,(progress[lesson.id]||{}).score||0),pct};save();renderLessons()}
  const titulo=mode==='entrevista'?'Entrevista oral concluída':'Aula concluída: '+lesson.t;
  els.profCert.hidden=false;
  els.profCert.innerHTML=`<h3>🏅 ${titulo}</h3><p>Você fez <b>${score} de ${max} pontos</b> (${pct}%). ${pct>=80?'Pronto para falar disso na entrevista.':pct>=50?'Bom caminho: repita a aula e tente fechar os pontos que faltaram.':'Sem problema: repita a aula com calma, o professor explica de novo.'}</p>`;
  speak(titulo+'. Você fez '+score+' de '+max+' pontos. '+(pct>=80?'Excelente, pronto para a entrevista!':'Continue treinando, você está evoluindo.'));
  els.profContinue.disabled=false;els.profContinue.textContent=mode==='entrevista'?'Refazer entrevista':'Repetir aula';
  updateScore();
}
function startInterview(){
  mode='entrevista';step=0;phase='perguntas';score=0;answered=0;total=ENTREVISTA.length;
  els.profCert.hidden=true;renderLessons();updateScore();
  board('Entrevista oral',['Responda como se estivesse na frente do entrevistador.','Eu corrijo mostrando os pontos que faltaram.'],'img/diagnostico.jpg');
  speak('Vamos simular a entrevista. Eu pergunto, você responde falando ou escrevendo. Primeira pergunta: '+ENTREVISTA[0].q);
  els.profContinue.disabled=true;els.profContinue.textContent='Responda para continuar';
}
/* ===== reconhecimento de voz ===== */
const Rec=window.SpeechRecognition||window.webkitSpeechRecognition;
/* sem aviso no carregamento: a nota fica vazia até o usuário tentar o microfone */
els.profMic.onclick=()=>{
    voiceAttempted=true;
    if(!Rec){
      els.profNote.textContent='Seu navegador não suporta responder por voz aqui — sem problema: escreva a resposta no campo de texto que o professor corrige do mesmo jeito.';
      return;
    }
    if(recOn){rec.stop();return}
    rec=new Rec();rec.lang='pt-BR';rec.interimResults=true;rec.continuous=false;
    rec.onstart=()=>{recOn=true;els.profMic.classList.add('rec');els.profAvatar.classList.add('listening');els.profStatus.textContent='● OUVINDO VOCÊ'};
    rec.onresult=e=>{
      let txt='';for(const r of e.results)txt+=r[0].transcript;
      els.profAnswer.value=txt;
    };
    rec.onend=()=>{recOn=false;els.profMic.classList.remove('rec');els.profAvatar.classList.remove('listening');setTalking(false)};
    rec.onerror=e=>{
      recOn=false;els.profMic.classList.remove('rec');els.profAvatar.classList.remove('listening');
      els.profNote.textContent=e.error==='not-allowed'?'Microfone bloqueado pelo navegador. Libere a permissão ou responda escrevendo no campo de texto.':'Não consegui ouvir. Tente de novo ou escreva a resposta.';
    };
    try{rec.start()}catch(e){}
};
/* ===== controles ===== */
els.profStart.onclick=()=>startLesson(lesson?lesson.id:L[0].id);
els.profInterview.onclick=startInterview;
els.profContinue.onclick=()=>{if(phase==='espera'){phase='perguntas';advance()}else advance()};
els.profSend.onclick=submitAnswer;
els.profAnswer.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))submitAnswer()});
els.profRepeat.onclick=()=>{if(lastText)speak(lastText)};
els.profPause.onclick=()=>{
  if(!synth)return;
  if(paused){synth.resume();paused=false;els.profPause.textContent='⏸ Pausar';setTalking(true)}
  else{synth.pause();paused=true;els.profPause.textContent='▶ Continuar voz';setTalking(false)}
};
els.profMute.onclick=()=>{unlockVoice();setMuted(!muted)};
els.profSkip.onclick=()=>{
  if(phase!=='perguntas'&&phase!=='espera'){speak('Nada para pular agora. Toque em Continuar.');return}
  if(phase==='perguntas'){answered++;step++;updateScore()}
  phase='perguntas';advance();
};
els.profModel.onclick=()=>{
  if(phase!=='perguntas'){speak('A resposta modelo aparece quando houver uma pergunta na tela.');return}
  const q=currentQ();
  board('Resposta modelo',[q.modelo,...(q.explica?[q.explica]:[])],mode==='entrevista'?'img/diagnostico.jpg':lesson.img);
  speak('Resposta modelo: '+q.modelo);
};
/* ===== início ===== */
lesson=L[0];total=L[0].perguntas.length;
board('Aula com o Professor',['Escolha uma aula acima e toque em Começar aula.','Eu explico falando, depois pergunto e você responde.','Ou treine a entrevista oral, pergunta por pergunta.'],'img/placa-mae.jpg');
els.profCaption.innerHTML='<span class="who">PROFESSOR CIRCUITO</span>Olá! Eu explico, faço perguntas e corrijo suas respostas — como uma aula de verdade. Escolha um tema e toque em Começar aula.';
renderLessons();updateScore();
window.__professor={lessons:L.length,questions:L.reduce((a,l)=>a+l.perguntas.length,0),interview:ENTREVISTA.length};
})();
