'use strict';
/* Dados estruturados: para inserir imagens depois, salve em img/ com os nomes de CATS[].img
   (ex.: img/placa-mae.jpg, img/hero-placa-mae.jpg). Sem imagem, o card usa só o visual CSS. */
const CATS = {
  placa:{label:'Placa-mãe',icon:'▦',img:'img/placa-mae.jpg'},
  cpu:{label:'Processador AMD × Intel',icon:'▣',img:'img/processador.jpg'},
  ram:{label:'Memória RAM',icon:'▤',img:'img/memoria-ram.jpg'},
  gpu:{label:'Placa de vídeo',icon:'▧',img:'img/placa-video.jpg'},
  fonte:{label:'Fonte',icon:'ϟ',img:'img/fonte.jpg'},
  storage:{label:'Armazenamento',icon:'◎',img:'img/ssd-nvme.jpg'},
  cooler:{label:'Refrigeração e fans',icon:'✿',img:'img/cooler-fan.jpg'},
  conectores:{label:'Conectores e cabos',icon:'⌁',img:'img/conectores.jpg'},
  bios:{label:'BIOS/UEFI',icon:'⚙',img:'img/bios.jpg'},
  diagnostico:{label:'Diagnóstico',icon:'✚',img:'img/diagnostico.jpg'},
  ferramentas:{label:'Ferramentas e ESD',icon:'⚒',img:'img/ferramentas.jpg'},
  montagem:{label:'Montagem passo a passo',icon:'⬢',img:'img/montagem.jpg'}
};
/* [categoria, título, explicação, [passos/detalhes]] */
const LESSONS = [
['placa','O que a placa-mãe faz','É a placa principal que interliga processador, RAM, placa de vídeo, armazenamento e periféricos, distribuindo energia e dados entre eles.',['Socket define quais CPUs aceita','Chipset define recursos: portas, linhas PCIe, overclock','VRM alimenta a CPU — fases e dissipadores importam em CPU forte']],
['placa','Formatos ATX, Micro-ATX e Mini-ITX','ATX 305×244 mm, Micro-ATX 244×244 mm e Mini-ITX 170×170 mm. Placa menor cabe em gabinete maior; o contrário, não.',['Confira os furos/standoffs do gabinete','ITX costuma ter só 2 slots de RAM e 1 PCIe x16','ATX tem mais slots de expansão e conectores']],
['placa','Chipset e compatibilidade','O chipset (ex.: B650, X670 AMD; B760, Z790 Intel) define overclock, quantidade de USB/SATA/NVMe e linhas PCIe.',['CPU no socket certo não garante suporte: confira a lista de CPUs e a versão de BIOS','Placa barata com CPU forte pode limitar pelo VRM']],
['placa','Slots de expansão PCIe','O slot x16 principal recebe a placa de vídeo; slots x1/x4 recebem placa de rede, som e adaptadores. Geração e linhas definem a banda.',['GPU sempre no primeiro x16, ligado direto à CPU','Segundo slot costuma vir do chipset, com menos banda']],
['cpu','Sockets AMD: AM4 e AM5','AM4 (PGA, pinos no processador) atende Ryzen 1000 a 5000 com DDR4. AM5 (LGA1718, pinos na placa) atende Ryzen 7000 em diante, só DDR5.',['AM4: cuidado para não entortar pinos da CPU','AM5: cuidado com os pinos do socket da placa','Coolers AM4 geralmente servem no AM5']],
['cpu','Sockets Intel: LGA1200, 1700 e 1851','LGA1200: 10ª/11ª geração, DDR4. LGA1700: 12ª a 14ª, DDR4 ou DDR5 conforme a placa. LGA1851: Core Ultra 200, só DDR5.',['LGA = pinos na placa-mãe, contatos lisos na CPU','Trava do socket fecha com pressão — é normal ser firme','Confira altura do cooler: LGA1700 mudou o padrão de furos']],
['cpu','Núcleos, threads e clock','Núcleos são unidades físicas; threads são fluxos simultâneos (SMT/Hyper-Threading). Clock em GHz é frequência, não desempenho sozinho.',['IPC importa: arquitetura nova rende mais no mesmo clock','Cache L3 grande ajuda muito em jogos','TDP indica classe de consumo/calor, não consumo exato']],
['cpu','Gráfico integrado (iGPU)','CPUs com vídeo integrado dão imagem sem placa de vídeo — essencial para diagnóstico. Ryzen sem “G” nas séries antigas e Intel “F” não têm iGPU.',['Sem vídeo: testar na saída da placa-mãe só funciona com iGPU','Ryzen 7000+ tem iGPU básica na maioria dos modelos']],
['ram','DDR4 × DDR5','DDR5 tem entalhe em outra posição, tensão menor (1,1 V contra 1,2 V) e frequências maiores. Não são intercambiáveis.',['Nunca force o módulo: confira o entalhe','DDR5 de desktop é UDIMM; notebook usa SO-DIMM']],
['ram','Dual channel e slots certos','Dois módulos iguais em dual channel dobram a banda teórica. Em placas de 4 slots, o par recomendado costuma ser A2+B2 (2º e 4º).', ['Confira o manual da placa','Kit 2×16 GB rende melhor que 1×32 GB','4 módulos podem limitar frequência alta']],
['ram','XMP e EXPO','Perfis que aplicam a frequência/timings anunciados da RAM. XMP é Intel; EXPO é AMD. Sem ativar, a memória roda na frequência base JEDEC.',['Ative na BIOS após montar','Instabilidade: baixe um degrau a frequência']],
['ram','Latência e frequência','CL é a latência em ciclos: frequência maior com CL proporcional mantém tempo parecido. Para jogos, equilíbrio e dual channel pesam mais que número isolado.',['DDR4-3200 CL16 e DDR5-6000 CL30 são pontos doces comuns']],
['gpu','Como a placa de vídeo se conecta','Encaixa no PCIe x16, é parafusada no gabinete e, nos modelos fortes, recebe alimentação direta da fonte (6/8 pinos ou 12V-2×6).',['Solte a trava do slot antes de remover','Cabo de vídeo vai na GPU, não na placa-mãe']],
['gpu','VRAM e resolução','VRAM guarda texturas e frame buffer. Quanto maior a resolução e as texturas, mais VRAM é exigida; faltando, há travadas e queda de FPS.',['1080p: 8 GB costuma bastar hoje','1440p/4K pedem 12–16 GB em jogos pesados']],
['gpu','Saídas de vídeo: HDMI e DisplayPort','DisplayPort geralmente suporta taxas de atualização maiores; HDMI é o padrão de TVs. Confira versão do cabo para 4K/144 Hz.',['Sem imagem: teste outro cabo e outra saída','Monitor na entrada errada é causa clássica']],
['gpu','Driver e DDU','Driver atualizado corrige bugs e melhora desempenho. Ao trocar de marca (AMD↔NVIDIA), limpe o driver antigo; o DDU em modo seguro é a ferramenta padrão.',['Instale driver do site oficial','Reinstalar driver resolve muito artefato e tela preta']],
['fonte','Potência e dimensionamento','Some o consumo estimado de CPU + GPU e deixe margem de 30–40%. Fonte trabalhando folgada esquenta e faz menos ruído.',['PC gamer médio: 550–750 W de qualidade','GPU topo de linha pode pedir 850 W+']],
['fonte','Certificação 80 Plus','Indica eficiência: Bronze, Gold, Platinum, Titanium. Gold é o ponto de equilíbrio comum entre preço e eficiência.',['Eficiência não é qualidade sozinha: veja proteções e garantia']],
['fonte','Modular, semi-modular e fixa','Modular permite destacar todos os cabos; semi, os principais são fixos; fixa tem tudo soldado. Modular facilita organização e fluxo de ar.',['Nunca misture cabos modulares de fontes diferentes: a pinagem muda']],
['fonte','Proteções e segurança','Fontes boas têm OVP, UVP, OCP, OPP, SCP e OTP. Nunca abra uma fonte: capacitores guardam carga perigosa mesmo fora da tomada.',['Fonte genérica é risco para todo o PC','Cheiro de queimado ou estalo: desligue e troque']],
['storage','SSD SATA × NVMe','SSD SATA usa cabo SATA e limita perto de 550 MB/s. NVMe vai no slot M.2 via PCIe e passa de 3.000 MB/s nos modelos Gen3/Gen4.',['Para sistema, NVMe é o padrão atual','Confira se o M.2 da placa é PCIe, SATA ou ambos']],
['storage','M.2: tamanhos e chaves','2280 é o tamanho comum (22×80 mm). Chave M é NVMe PCIe; chave B+M pode ser SATA ou PCIe x2.',['Parafuso ou trava prende a ponta do SSD','Dissipador no NVMe Gen4/5 ajuda em uso intenso']],
['storage','HDD ainda tem lugar','HD mecânico é barato por TB para arquivos e backup, mas lento e sensível a impacto. Sistema e programas vão no SSD.',['HD fazendo clique repetido: backup imediato']],
['storage','Partição, formatação e boot','UEFI moderno usa GPT e partição EFI. Ao instalar o sistema, deixe o instalador criar as partições no disco certo.',['Desconecte outros discos na instalação para não errar o alvo']],
['cooler','Air cooler × water cooler (AIO)','Air cooler é simples e durável; AIO de 240/360 mm dissipa mais e libera espaço sobre a RAM, mas tem bomba e mangueiras com vida útil.',['Confira altura do air cooler × largura do gabinete','Radiador no topo como exaustão é o arranjo comum']],
['cooler','Pasta térmica: quanto e como','Uma gota do tamanho de uma ervilha no centro basta na maioria das CPUs; a pressão do cooler espalha. Troque ao remontar.',['Remova a pasta velha com álcool isopropílico','Pasta demais não melhora e suja o socket']],
['cooler','Fans PWM × DC e fluxo de ar','Fan 4 pinos é PWM (controle fino); 3 pinos é DC (por tensão). Ar entra pela frente/baixo e sai atrás/cima.',['Seta na carcaça indica direção do ar','Pressão positiva (mais entrada) reduz poeira']],
['cooler','Curva de fan e ruído','Na BIOS, ajuste a curva por temperatura: silencioso em idle, forte sob carga. Fan barulhento pode ser rolamento gasto ou cabo encostando.',['Ligue fans de gabinete nos headers CHA_FAN/SYS_FAN']],
['conectores','Energia da placa: ATX 24 pinos e EPS 8 pinos','O 24 pinos alimenta a placa; o EPS 4/8 pinos no topo alimenta a CPU. Esquecer o EPS é causa nº 1 de “liga mas não dá vídeo”.',['EPS é 4+4; PCIe da GPU é 6+2 — não confunda','Encaixe até travar o clipe']],
['conectores','Energia da GPU: 6, 8 e 12V-2×6','Placas fortes pedem 6/8 pinos PCIe; modelos recentes usam 12VHPWR/12V-2×6 de 16 pinos, que exige encaixe total, sem dobrar o cabo na saída.',['Use cabos separados da fonte quando possível','Adaptador mal encaixado derrete conector']],
['conectores','Front panel: power, reset e LEDs','Pinos pequenos no canto da placa: POWER SW, RESET SW, POWER LED, HDD LED. LED tem polaridade; botão, não.',['Confira o diagrama no manual/serigrafia','Para testar fora do gabinete, feche POWER SW com chave de fenda']],
['conectores','USB, áudio frontal e SATA','USB 3.0 frontal é o conector largo azul; USB-C frontal é menor; HD Audio é o de 9 pinos. SATA de dados é o cabo fino em L.',['Conector USB 3.0 é frágil: alinhe antes de empurrar']],
['bios','BIOS × UEFI e POST','UEFI é a interface moderna que inicializa o hardware no POST (Power-On Self-Test) e entrega o boot ao sistema. Sem passar no POST, não há imagem.',['LEDs de debug (CPU/DRAM/VGA/BOOT) indicam a etapa travada']],
['bios','Atualizar BIOS com segurança','Atualize para suportar CPU nova ou corrigir bugs, usando arquivo oficial do modelo exato e sem risco de queda de energia.',['Nunca desligue no meio da atualização','Algumas placas atualizam sem CPU (BIOS Flashback)']],
['bios','Ordem de boot e Secure Boot','Defina o SSD do sistema como primeiro boot. Secure Boot e TPM 2.0 são exigidos pelo Windows 11 e ficam nas opções de segurança.',['Pendrive de instalação: use o menu de boot (F8/F11/F12/Del)']],
['bios','Clear CMOS','Reseta as configurações da BIOS: desligue da tomada, retire a bateria CR2032 por alguns minutos ou feche o jumper CLRTC conforme o manual.',['Resolve overclock/XMP instável e senha esquecida de setup em muitos casos']],
['diagnostico','Método de eliminação','Confirme energia e conexões, depois teste um componente por vez com peça conhecida boa. Anote cada teste para não repetir nem chutar.',['Comece pelo mais simples e barato de testar','Um sintoma, uma variável por vez']],
['diagnostico','Sem vídeo: roteiro mental','Monitor/cabo/entrada, cabo na GPU, EPS da CPU, RAM recolocada, um módulo só, Clear CMOS, outra GPU/fonte, LEDs de debug.',['Ventoinhas girando não significa POST concluído']],
['diagnostico','Não liga nada','Tomada, chave da fonte, cabo de força, front panel, curto com o gabinete, fonte testada fora, botão power fechado direto nos pinos.',['Teste a placa fora do gabinete sobre superfície isolante']],
['diagnostico','Tela azul e travamentos','Memória, driver, temperatura, disco e fonte são os suspeitos usuais. Código do erro e Visualizador de Eventos apontam a direção.',['MemTest86 para RAM; cristal/SMART para disco']],
['ferramentas','Kit básico de bancada','Chave Phillips nº 2 magnética, pinça, abraçadeiras, álcool isopropílico, pasta térmica, lanterna, multímetro e fonte de teste.',['Parafuso certo: rosca grossa no gabinete, fina em SSD/HDD']],
['ferramentas','ESD: descarga eletrostática','Eletricidade estática pode danificar componentes sem você sentir. Pulseira antiestática aterrada, manta ESD e tocar metal aterrado antes de manusear.',['Segure placas pelas bordas','Nada de montar sobre carpete ou com roupa de lã']],
['ferramentas','Multímetro na fonte','Com a fonte ligada por jumper (PS_ON ao terra), meça 12 V, 5 V e 3,3 V nos conectores. Fora da tolerância de ±5%, a fonte está condenada.',['Só quem sabe o que está fazendo; nunca abra a fonte']],
['ferramentas','Organização e registro','Fotografe antes de desmontar, separe parafusos por etapa e registre modelo, sintoma e testes. Isso é profissionalismo em entrevista e no trabalho.',['Etiquete cabos em manutenção de cliente']],
['montagem','Ordem de montagem recomendada','CPU, cooler e RAM na placa fora do gabinete; placa no gabinete; GPU; SSDs; fonte e cabos; front panel por último, com calma.',['Teste o conjunto fora do gabinete antes de fechar']],
['montagem','Standoffs e curto-circuito','Parafusos de latão (standoffs) só onde há furo na placa. Standoff sobrando encosta em trilhas e causa curto: PC não liga ou desarma.',['Confira o padrão ATX/mATX/ITX do gabinete']],
['montagem','Cable management','Cabos por trás da bandeja, sem bloquear fluxo de ar nem encostar em fans. Fonte modular e abraçadeiras ajudam muito.',['Não dobre o 12V-2×6 logo na saída do conector']],
['montagem','Primeira ligação: o que conferir','Fans girando, LEDs de debug apagando em sequência, imagem na tela, entrar na BIOS, conferir RAM reconhecida, temperaturas e SSD detectado.',['Depois: sistema, drivers do chipset/GPU e testes de estresse leves']]
];

/* [categoria, tarefa, como executar / critério de acerto] */
const EXERCISES = [
['montagem','Monte o conjunto mínimo fora do gabinete','Placa + CPU + cooler + 1 RAM + fonte sobre a caixa da placa. Feche POWER SW com a fenda e confirme POST na tela.'],
['placa','Identifique socket, chipset e formato','Numa placa qualquer, diga socket, chipset, formato e quais CPUs ela aceita consultando a lista oficial.'],
['cpu','Diferencie AM4, AM5, LGA1700 e LGA1851','Explique em voz alta pinos, DDR suportada e gerações de cada socket sem olhar.'],
['cpu','Instale e remova uma CPU LGA','Alinhe os triângulos, feche a trava sem forçar lateralmente e confira se nenhum pino do socket entortou.'],
['cpu','Instale uma CPU AM4 sem entortar pinos','Desça a CPU reta, sem pressão; feche a alavanca. Ao remover o cooler, gire levemente antes de puxar.'],
['ram','Instale RAM em dual channel','Módulos iguais em A2+B2, clipes travados, confira na BIOS os dois canais e a capacidade total.'],
['ram','Ative XMP/EXPO e valide','Ative o perfil, salve, rode um teste de memória e confirme estabilidade por 15 minutos.'],
['ram','Diagnostique RAM com um módulo','PC sem vídeo: teste cada módulo sozinho em cada slot e registre qual combinação falha.'],
['gpu','Instale uma placa de vídeo completa','Slot x16, parafuso, cabo de energia, cabo do monitor na GPU e driver oficial instalado.'],
['gpu','Troque de marca de GPU sem resíduo','Desinstale com DDU em modo seguro, troque a placa e instale o driver limpo.'],
['fonte','Dimensione uma fonte','Para CPU de 125 W + GPU de 220 W, calcule a margem e justifique uma fonte de 650–750 W de qualidade.'],
['fonte','Teste uma fonte fora do PC','Jumper PS_ON, fan girando e tensões 12/5/3,3 V medidas no multímetro dentro de ±5%.'],
['storage','Instale um NVMe 2280','Encaixe em ângulo de ~30°, abaixe, parafuse e confirme detecção na BIOS.'],
['storage','Clone sistema de HD para SSD','Clone, troque a ordem de boot e valide o sistema subindo pelo SSD antes de formatar o HD.'],
['cooler','Troque a pasta térmica','Limpe com álcool isopropílico, aplique uma gota central, monte em cruz e compare temperaturas antes/depois.'],
['cooler','Corrija fluxo de ar','Fans frontais entrando, traseira/topo saindo; confira as setas e meça temperatura em carga.'],
['conectores','Ligue o front panel sem manual','Identifique POWER/RESET/LEDs pela serigrafia e teste cada função.'],
['conectores','Diferencie EPS 4+4 de PCIe 6+2','Mostre os dois cabos, onde cada um vai e por que não são intercambiáveis.'],
['bios','Atualize a BIOS com segurança','Arquivo oficial do modelo exato, pendrive FAT32, sem desligar durante o processo e conferência da versão depois.'],
['bios','Faça Clear CMOS','Fonte fora da tomada, bateria fora por minutos, remontar e reconfigurar boot e XMP/EXPO.'],
['bios','Configure boot para instalar sistema','Menu de boot no pendrive UEFI, Secure Boot e TPM conferidos para Windows 11.'],
['diagnostico','PC liga e não dá vídeo em 10 minutos','Execute o roteiro: cabo/monitor, EPS, RAM, um módulo, Clear CMOS, LED de debug.'],
['diagnostico','PC não liga nada','Tomada, chave da fonte, front panel, curto de standoff e teste fora do gabinete.'],
['diagnostico','PC desliga jogando','Monitore temperatura de CPU/GPU, teste fonte conhecida boa e rode estresse separando CPU e GPU.'],
['diagnostico','Tela azul aleatória','MemTest86, SMART do disco, driver de vídeo limpo e temperaturas registradas.'],
['ferramentas','Monte sua bancada antiestática','Manta, pulseira aterrada, ferramentas separadas e peças sobre superfície adequada.'],
['ferramentas','Identifique parafusos','Separe rosca grossa (gabinete/fonte) de rosca fina (SSD/HDD/placa) e diga onde cada um vai.'],
['montagem','Cable management completo','Cabos atrás da bandeja, nenhum encostando em fan, foto do antes/depois.'],
['montagem','Confira standoffs','Conte furos da placa e standoffs do gabinete: nenhum sobrando sob a placa.'],
['placa','Leia os LEDs de debug','Provoque falha sem RAM e identifique o LED DRAM aceso; repita sem GPU se houver iGPU ausente.'],
['gpu','Confira gargalo CPU × GPU','Com monitoramento em jogo, diga se quem limita é CPU ou GPU pelo uso de cada um.'],
['storage','Confira saúde de um SSD','SMART, vida útil, temperatura e firmware atualizado pelo software do fabricante.'],
['cooler','Ajuste curva de fan','Silencioso até 60 °C e forte acima de 80 °C, validando ruído e temperatura.'],
['fonte','Organize cabos modulares','Só conecte os cabos usados e guarde os demais etiquetados com a fonte de origem.'],
['diagnostico','Registre um atendimento','Ficha com cliente, equipamento, sintoma, testes, causa e solução — como faria na loja.'],
['montagem','Simule a entrega ao cliente','Explique o que foi montado/testado, temperaturas, garantia das peças e cuidados básicos em 2 minutos.']
];
/* [categoria, pergunta, resposta modelo] */
const INTERVIEW = [
['diagnostico','O PC liga, gira os fans, mas não dá vídeo. Por onde você começa?','Confirmo monitor, cabo e entrada; vejo se o cabo está na GPU; confiro o EPS 8 pinos da CPU; recoloco a RAM e testo um módulo no slot recomendado; olho os LEDs de debug; faço Clear CMOS; e só então testo outra GPU/fonte. Um passo por vez, anotando.'],
['diagnostico','O computador não liga nada. Qual seu roteiro?','Tomada e cabo de força, chave da fonte, front panel bem ligado, fechar POWER SW direto nos pinos, procurar curto de standoff e testar a placa fora do gabinete com fonte conhecida boa.'],
['cpu','Qual a diferença entre AM4, AM5 e LGA1700?','AM4 é AMD PGA com DDR4 para Ryzen até a série 5000. AM5 é AMD LGA1718, só DDR5, Ryzen 7000 em diante. LGA1700 é Intel de 12ª a 14ª geração, com placas DDR4 ou DDR5. Socket e memória precisam casar com a placa.'],
['ram','DDR4 funciona em placa DDR5?','Não. Entalhe, tensão e controlador são diferentes. A memória tem que ser do tipo que a placa e a CPU suportam; forçar danifica módulo e slot.'],
['ram','O que é dual channel e onde coloco dois módulos?','É usar dois canais de memória ao mesmo tempo para dobrar a banda teórica. Em placa de 4 slots, normalmente A2 e B2, conferindo o manual.'],
['fonte','Como você dimensiona uma fonte?','Estimo CPU + GPU + restante, deixo 30–40% de margem e escolho fonte de marca confiável, 80 Plus Bronze ou Gold, com proteções e cabos adequados à GPU.'],
['fonte','Fonte genérica de 500 W serve para PC gamer?','Não recomendo. Potência anunciada nem sempre é real, faltam proteções e ela pode danificar o resto. Fonte é item de segurança do conjunto.'],
['gpu','Cliente trocou a placa de vídeo e ficou sem imagem. O que confere?','Cabo do monitor na GPU nova, alimentação PCIe encaixada, placa bem assentada no x16, fonte suficiente, driver antigo removido e, se preciso, testar a placa antiga para isolar.'],
['bios','Quando atualizar a BIOS?','Para suportar CPU nova, corrigir bug ou instabilidade conhecida, sempre com arquivo oficial do modelo exato e energia estável. Não atualizo por rotina sem motivo.'],
['bios','O que é POST e LED de debug?','POST é o autoteste ao ligar. Os LEDs CPU, DRAM, VGA e BOOT mostram em qual etapa a placa travou, direcionando o diagnóstico.'],
['ferramentas','Como você evita dano por eletricidade estática?','Pulseira antiestática aterrada, manta ESD, segurar placas pelas bordas e descarregar tocando metal aterrado antes de manusear.'],
['montagem','Qual sua ordem de montagem?','CPU, cooler e RAM na placa fora do gabinete, teste rápido de POST, placa no gabinete conferindo standoffs, GPU, SSDs, fonte e cabos, front panel por último.'],
['cooler','Quanto de pasta térmica você usa?','Uma gota central do tamanho de uma ervilha na maioria das CPUs; a pressão espalha. Remonto sempre com pasta nova após limpar a antiga.'],
['diagnostico','PC desliga só quando joga. Suspeitos?','Temperatura de CPU/GPU, fonte insuficiente ou falhando sob carga e driver. Monitoro temperaturas, estresso CPU e GPU separados e testo fonte conhecida boa.'],
['storage','NVMe ou SSD SATA para o sistema?','NVMe no M.2 PCIe, muito mais rápido e sem cabos. SSD SATA fica para upgrade de notebook antigo ou armazenamento secundário.'],
['placa','O que olhar ao escolher placa-mãe para CPU forte?','VRM com fases e dissipador decentes, chipset adequado, slots M.2, conectores e lista de suporte de CPU/BIOS. Placa fraca limita CPU forte.'],
['conectores','EPS 8 pinos e PCIe 8 pinos são iguais?','Não. EPS 4+4 alimenta a CPU; PCIe 6+2 alimenta a GPU. Pinagem diferente: ligar errado pode danificar.'],
['ram','RAM de 3200 MHz aparece como 2133. Por quê?','Falta ativar XMP na Intel ou EXPO na AMD na BIOS. Sem o perfil, ela roda na frequência base JEDEC.'],
['diagnostico','Como testa se o problema é a fonte?','Substituo por fonte conhecida boa ou meço as tensões 12, 5 e 3,3 V com multímetro, dentro de ±5%. Nunca abro a fonte.'],
['gpu','O que é gargalo?','Quando um componente limita o outro: CPU fraca segura GPU forte ou o contrário. Identifico monitorando uso de CPU e GPU durante o jogo.'],
['bios','PC não reconhece o pendrive de instalação. E agora?','Uso o menu de boot, confirmo pendrive em modo UEFI/GPT, testo outra porta USB traseira e recrio a mídia oficial se preciso.'],
['montagem','Para que servem os standoffs?','Elevam a placa para não encostar no gabinete. Standoff sobrando sob a placa causa curto e o PC não liga ou desarma.'],
['cooler','Fan de 3 pinos e de 4 pinos, diferença?','4 pinos é PWM, controle fino de rotação; 3 pinos controla por tensão. Ambos ligam no header, mas o PWM responde melhor à curva.'],
['diagnostico','Cliente relata tela azul aleatória. Roteiro?','Anoto o código do erro, testo RAM com MemTest86, confiro SMART do disco, temperaturas e reinstalo driver de vídeo limpo.'],
['storage','HD fazendo barulho de clique. Conduta?','Backup imediato dos dados e substituição: clique repetido indica falha mecânica iminente. Não insisto em testes longos antes de salvar os arquivos.'],
['cpu','Intel “F” e Ryzen sem vídeo integrado: implicação prática?','Sem iGPU, a saída de vídeo da placa-mãe não funciona; precisa de placa de vídeo dedicada para dar imagem e para diagnóstico.'],
['ferramentas','Quais ferramentas você leva para atendimento?','Phillips magnética, pinça, abraçadeiras, álcool isopropílico, pasta térmica, lanterna, multímetro, pendrive de instalação/testes e pulseira ESD.'],
['montagem','Como você entrega um PC montado?','POST conferido, BIOS configurada, sistema e drivers atualizados, temperaturas testadas, cabos organizados e foto/registro do serviço.'],
['diagnostico','Você não sabe a causa. O que faz?','Volto ao método: reproduzo o sintoma, isolo por eliminação com peças de teste, consulto manual e registro cada resultado. Não troco peça no chute.'],
['placa','ATX, Micro-ATX ou Mini-ITX: como decide?','Pelo gabinete, quantidade de slots e orçamento. ITX é compacto e caro; mATX é o custo-benefício; ATX dá mais expansão.']
];

/* [pergunta, [opções], índice certo, explicação] */
const QUIZ = [
['Socket AM5 usa qual memória?',['DDR4','DDR5','DDR3','SO-DIMM'],1,'AM5 é só DDR5; DDR4 é da plataforma AM4.'],
['Em placa de 4 slots, o par de RAM recomendado costuma ser:',['A1+B1','A2+B2','A1+A2','B1+B2'],1,'A2+B2 é o padrão da maioria dos manuais para dual channel.'],
['PC liga sem vídeo e o EPS 8 pinos está solto. Efeito:',['Liga normal','CPU sem alimentação: sem POST','Só perde o áudio','Reduz o clock'],1,'Sem EPS a CPU não alimenta e não há POST.'],
['EPS 4+4 alimenta:',['A GPU','O processador','O SSD','Os fans'],1,'EPS é da CPU; GPU usa PCIe 6+2.'],
['Formato Mini-ITX mede:',['305×244 mm','244×244 mm','170×170 mm','330×305 mm'],2,'Mini-ITX é 170×170 mm.'],
['XMP e EXPO servem para:',['Overclock da GPU','Aplicar frequência/timings da RAM','Atualizar BIOS','Formatar SSD'],1,'São os perfis de memória Intel e AMD.'],
['NVMe Gen4 x4 passa de:',['550 MB/s','1.000 MB/s','3.000 MB/s','100 MB/s'],2,'Modelos Gen4 comuns passam de 3.500 MB/s.'],
['Fan PWM tem quantos pinos?',['2','3','4','6'],2,'PWM é 4 pinos; DC é 3.'],
['Standoff sobrando sob a placa causa:',['Mais desempenho','Curto-circuito','Menos ruído','Dual channel'],1,'Encosta em trilhas e pode impedir ligar.'],
['Intel com sufixo F significa:',['Mais cache','Sem gráfico integrado','Overclock liberado','Notebook'],1,'“F” não tem iGPU: exige placa de vídeo.'],
['LGA1700 atende quais gerações Intel?',['10ª/11ª','12ª a 14ª','Só Core Ultra','8ª/9ª'],1,'LGA1700 é 12ª, 13ª e 14ª geração.'],
['Tensão padrão da DDR5 de desktop:',['1,35 V','1,2 V','1,1 V','1,5 V'],2,'DDR5 trabalha a 1,1 V; DDR4, 1,2 V.'],
['LED de debug aceso em DRAM indica:',['Problema de boot','Problema de memória','GPU queimada','Fonte sem terra'],1,'A etapa travada é a inicialização da RAM.'],
['Clear CMOS serve para:',['Apagar o SSD','Resetar configurações da BIOS','Limpar driver','Formatar RAM'],1,'Volta a BIOS ao padrão de fábrica.'],
['Fonte 80 Plus Gold indica:',['Potência real dobrada','Faixa de eficiência','Silêncio total','Garantia vitalícia'],1,'É certificação de eficiência energética.'],
['Cabo modular de outra fonte pode ser usado?',['Sempre','Nunca: pinagem pode diferir','Só no SATA','Só se for preto'],1,'Misturar cabos modulares pode queimar componentes.'],
['Pasta térmica ideal na maioria das CPUs:',['Espalhar com o dedo','Gota central tamanho ervilha','Cobrir o socket','Não usar'],1,'A pressão do cooler espalha a gota central.'],
['PCIe 4.0 x16 tem banda aproximada de:',['8 GB/s','16 GB/s','32 GB/s','4 GB/s'],2,'Cerca de 1,97 GB/s por linha × 16.'],
['M.2 2280 significa:',['22×80 mm','2280 MB/s','2.280 pinos','Geração 22'],0,'É largura × comprimento em milímetros.'],
['Sem vídeo, primeiro teste barato:',['Trocar a placa-mãe','Monitor, cabo, entrada e RAM recolocada','Comprar GPU nova','Formatar'],1,'Comece pelo simples antes de trocar peça.'],
['HD com clique repetido:',['Normal','Backup imediato e troca','Só desfragmentar','Trocar o cabo resolve'],1,'Clique indica falha mecânica iminente.'],
['Dual channel faz o quê?',['Dobra a capacidade','Usa dois canais de memória','Dobra o clock','Ativa XMP'],1,'Dois canais simultâneos, mais banda.'],
['12V-2×6 é conector de:',['CPU','GPU de alto consumo','Fan','Áudio frontal'],1,'Alimenta placas de vídeo recentes e fortes.'],
['ESD é:',['Um tipo de SSD','Descarga eletrostática','Overclock','Driver'],1,'Estática pode danificar componentes.'],
['TPM 2.0 e Secure Boot são exigidos por:',['Windows 7','Windows 11','Linux sempre','BIOS antiga'],1,'São requisitos oficiais do Windows 11.'],
['Ryzen 5000 usa socket:',['AM5','AM4','LGA1700','TR4'],1,'Série 5000 é AM4 com DDR4.'],
['Airflow correto no gabinete:',['Entra atrás, sai na frente','Entra frente/baixo, sai trás/cima','Tudo entrando','Tudo saindo'],1,'Fluxo frente→trás e baixo→cima.'],
['Driver de vídeo ao trocar de marca:',['Instalar por cima','Limpar com DDU e instalar limpo','Não precisa','Só reiniciar'],1,'Limpeza evita conflito AMD×NVIDIA.'],
['Tolerância das tensões da fonte:',['±1%','±5%','±20%','Sem limite'],1,'12 V deve ficar entre 11,4 e 12,6 V.'],
['Botão power do gabinete liga em:',['POWER LED','POWER SW','HD AUDIO','USB 3.0'],1,'POWER SW é o botão; LED é só luz.']
];
const CHECKLISTS = [
['Sem vídeo',['Monitor ligado e na entrada certa','Cabo de vídeo na GPU (ou iGPU presente)','EPS 8 pinos da CPU encaixado','RAM recolocada até travar','Um módulo só em A2','LEDs de debug observados','Clear CMOS','Testar outra GPU/fonte']],
['Não liga nada',['Tomada e cabo de força testados','Chave da fonte em I','Front panel POWER SW correto','Fechar POWER SW direto nos pinos','Procurar curto/standoff sobrando','Placa fora do gabinete','Fonte conhecida boa']],
['Superaquecimento',['Temperaturas medidas em idle e carga','Pasta térmica e pressão do cooler','Fans girando e sentido do ar','Poeira removida de filtros/dissipadores','Curva de fan ajustada','Gabinete com entrada de ar livre']],
['Suspeita de fonte',['Sintoma só sob carga?','Conectores totalmente encaixados','Sem cabo modular de outra fonte','Tensões 12/5/3,3 V no multímetro','Teste com fonte conhecida boa','Nunca abrir a fonte']],
['Suspeita de RAM',['Um módulo por vez em A2','Contatos limpos e clipes travados','XMP/EXPO desligado para teste','MemTest86 completo','Trocar slots e registrar falhas']]
];
const TABLES = [
['Sockets AMD × Intel',['Socket','Plataforma','Memória','Pinos'],[
['AM4','Ryzen 1000–5000','DDR4','PGA (na CPU)'],['AM5','Ryzen 7000+','DDR5','LGA1718 (na placa)'],
['LGA1200','Intel 10ª/11ª','DDR4','LGA (na placa)'],['LGA1700','Intel 12ª–14ª','DDR4 ou DDR5','LGA (na placa)'],
['LGA1851','Core Ultra 200','DDR5','LGA (na placa)']]],
['DDR4 × DDR5',['','DDR4','DDR5'],[
['Tensão','1,2 V','1,1 V'],['Frequências comuns','2666–3600 MT/s','4800–6400+ MT/s'],
['Perfil','XMP','XMP / EXPO'],['Compatibilidade','AM4, LGA1200/1700','AM5, LGA1700/1851']]],
['Formatos de placa-mãe',['Formato','Tamanho','Uso típico'],[
['ATX','305×244 mm','Expansão máxima'],['Micro-ATX','244×244 mm','Custo-benefício'],['Mini-ITX','170×170 mm','PC compacto']]],
['Conectores de energia',['Conector','Alimenta','Observação'],[
['ATX 24 pinos','Placa-mãe','Principal'],['EPS 4+4','CPU','Topo da placa'],['PCIe 6+2','GPU','Não confundir com EPS'],
['12V-2×6 (16 pinos)','GPU forte','Encaixe total, sem dobrar'],['SATA power','SSD/HDD','Cabo largo'],['Molex 4 pinos','Legado/fans','Em desuso']]],
['PCIe por geração (por linha)',['Geração','Banda/linha','x16'],[
['PCIe 3.0','≈0,99 GB/s','≈16 GB/s'],['PCIe 4.0','≈1,97 GB/s','≈32 GB/s'],['PCIe 5.0','≈3,94 GB/s','≈64 GB/s']]]
];
const ITEMS = [
 ...LESSONS.map((a,i)=>({id:'l'+i,type:'licao',cat:a[0],title:a[1],body:a[2],steps:a[3]})),
 ...EXERCISES.map((a,i)=>({id:'e'+i,type:'exercicio',cat:a[0],title:a[1],body:a[2],steps:[]})),
 ...INTERVIEW.map((a,i)=>({id:'i'+i,type:'entrevista',cat:a[0],title:a[1],body:a[2],steps:[]}))
];
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let done=new Set(store.get('hw-done',[])), checks=store.get('hw-checks',{});
let activeCat='all', activeType='all', query='';
const TYPE_LABEL={licao:'LIÇÃO',exercicio:'EXERCÍCIO',entrevista:'ENTREVISTA'};

function renderCats(){
  $('#catFilters').innerHTML='<button class="chip-btn'+(activeCat==='all'?' active':'')+'" data-cat="all">Todas</button>'+
   Object.entries(CATS).map(([k,v])=>`<button class="chip-btn${activeCat===k?' active':''}" data-cat="${k}">${v.icon} ${v.label}</button>`).join('');
  $$('#catFilters .chip-btn').forEach(b=>b.onclick=()=>{activeCat=b.dataset.cat;renderCats();renderCards()});
}
function renderCards(){
  const list=ITEMS.filter(it=>(activeCat==='all'||it.cat===activeCat)&&(activeType==='all'||it.type===activeType)&&
    (!query||(it.title+' '+it.body+' '+CATS[it.cat].label).toLowerCase().includes(query)));
  $('#resultCount').textContent=list.length+' de '+ITEMS.length+' itens';
  $('#empty').hidden=list.length>0;
  $('#cards').innerHTML=list.map(it=>`<article class="card tilt${done.has(it.id)?' done':''}">
    <img class="card-img" src="${CATS[it.cat].img}" alt="" loading="lazy" onerror="this.remove()">
    <span class="tag">${TYPE_LABEL[it.type]} · ${CATS[it.cat].label.toUpperCase()}</span>
    <h3>${it.title}</h3><p>${it.body}</p>
    ${it.steps.length?'<ul>'+it.steps.map(s=>`<li>${s}</li>`).join('')+'</ul>':''}
    <button class="done-btn${done.has(it.id)?' on':''}" data-done="${it.id}">${done.has(it.id)?'✓ Estudado':'Marcar como estudado'}</button>
  </article>`).join('');
  $$('[data-done]').forEach(b=>b.onclick=()=>{done.has(b.dataset.done)?done.delete(b.dataset.done):done.add(b.dataset.done);
    store.set('hw-done',[...done]);renderCards();updateProgress()});
  bindTilt();
}
function updateProgress(){
  const pct=Math.round(done.size/ITEMS.length*100);
  $('#statDone').textContent=pct+'%';
}
function bindTilt(){
  if(matchMedia('(hover:none)').matches)return;
  $$('.tilt').forEach(el=>{el.onmousemove=e=>{const r=el.getBoundingClientRect();
    el.style.transform=`perspective(900px) rotateX(${((e.clientY-r.top)/r.height-.5)*-5}deg) rotateY(${((e.clientX-r.left)/r.width-.5)*5}deg) translateY(-3px)`};
    el.onmouseleave=()=>el.style.transform=''});
}
/* Quiz */
let qi=0,qScore=0,qAnswered=false;
function renderQuiz(){
  const q=QUIZ[qi];qAnswered=false;
  $('#quizPos').textContent='Pergunta '+(qi+1)+' de '+QUIZ.length;
  $('#quizScore').textContent='Placar '+qScore;
  $('#quizBar').style.width=(qi/QUIZ.length*100)+'%';
  $('#quizQ').textContent=q[0];$('#quizFeed').hidden=true;$('#quizNext').disabled=true;
  $('#quizNext').textContent=qi===QUIZ.length-1?'Ver resultado':'Próxima →';
  $('#quizOpts').innerHTML=q[1].map((o,i)=>`<button class="opt" data-i="${i}">${'ABCD'[i]}) ${o}</button>`).join('');
  $$('#quizOpts .opt').forEach(b=>b.onclick=()=>{
    if(qAnswered)return;qAnswered=true;const i=+b.dataset.i,ok=i===q[2];
    if(ok)qScore++;
    $$('#quizOpts .opt').forEach((x,j)=>{x.disabled=true;if(j===q[2])x.classList.add('right');else if(j===i)x.classList.add('wrong')});
    const f=$('#quizFeed');f.hidden=false;f.textContent=(ok?'✓ Certo. ':'✗ Não foi dessa vez. ')+q[3];
    $('#quizScore').textContent='Placar '+qScore;$('#quizNext').disabled=false;
    $('#quizBar').style.width=((qi+1)/QUIZ.length*100)+'%';
  });
}
$('#quizNext').onclick=()=>{
  if(qi<QUIZ.length-1){qi++;renderQuiz();return}
  const best=Math.max(store.get('hw-quiz-best',0),qScore);store.set('hw-quiz-best',best);
  $('#quizBest').textContent=best+'/'+QUIZ.length;
  $('#quizQ').textContent='Resultado: '+qScore+' de '+QUIZ.length+' ('+Math.round(qScore/QUIZ.length*100)+'%)';
  $('#quizOpts').innerHTML='';const f=$('#quizFeed');f.hidden=false;
  f.textContent=qScore>=QUIZ.length*.8?'Nível de bancada: pronto para a entrevista.':qScore>=QUIZ.length*.5?'Bom caminho: revise os módulos dos erros e repita.':'Volte aos módulos, marque as lições e tente de novo.';
  $('#quizNext').disabled=true;
};
$('#quizRestart').onclick=()=>{qi=0;qScore=0;renderQuiz()};
/* Entrevista */
let lastInt=-1;
function newInterview(){
  let i;do{i=Math.floor(Math.random()*INTERVIEW.length)}while(i===lastInt&&INTERVIEW.length>1);
  lastInt=i;const a=INTERVIEW[i];
  $('#intCat').textContent='ENTREVISTA · '+CATS[a[0]].label.toUpperCase();
  $('#intQ').textContent=a[1];
  const ans=$('#intA');ans.hidden=true;ans.innerHTML='<p>'+a[2]+'</p>';
  $('#intReveal').textContent='Revelar resposta modelo';
}
$('#intReveal').onclick=()=>{const a=$('#intA');a.hidden=!a.hidden;
  $('#intReveal').textContent=a.hidden?'Revelar resposta modelo':'Ocultar resposta'};
$('#intNext').onclick=newInterview;
/* Checklists e tabelas */
function renderChecks(){
  $('#checkGrid').innerHTML=CHECKLISTS.map(([title,steps],ci)=>`<article class="card check-card">
    <span class="tag">DIAGNÓSTICO</span><h3>${title}</h3>
    ${steps.map((s,si)=>{const k=ci+'-'+si;return `<label class="${checks[k]?'checked':''}"><input type="checkbox" data-check="${k}" ${checks[k]?'checked':''}><span>${s}</span></label>`}).join('')}
  </article>`).join('');
  $$('[data-check]').forEach(c=>c.onchange=()=>{checks[c.dataset.check]=c.checked;store.set('hw-checks',checks);renderChecks()});
}
function renderTables(){
  $('#tables').innerHTML=TABLES.map(([title,head,rows])=>`<div class="table-wrap reveal"><table>
    <caption>${title}</caption><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join('');
}
/* Busca, filtros, tema, progresso de leitura */
$('#search').addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();renderCards()});
$$('#typeFilters .chip-btn').forEach(b=>b.onclick=()=>{activeType=b.dataset.type;
  $$('#typeFilters .chip-btn').forEach(x=>x.classList.toggle('active',x===b));renderCards()});
function syncTheme(){$('#themeIcon').textContent=document.documentElement.dataset.theme==='dark'?'☀':'☾'}
$('#themeBtn').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';
  document.documentElement.dataset.theme=t;store.set('hw-theme',t);syncTheme()};
addEventListener('scroll',()=>{const h=document.documentElement;
  $('#readProgress').style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%'},{passive:true});
/* Contadores e reveal */
function counters(){
  const vals={statTotal:ITEMS.length+QUIZ.length,statLessons:LESSONS.length,statQuiz:QUIZ.length};
  Object.entries(vals).forEach(([id,v])=>{const el=document.getElementById(id);let n=0;
    const step=Math.max(1,Math.round(v/40));const t=setInterval(()=>{n+=step;if(n>=v){n=v;clearInterval(t)}el.textContent=n},28)});
}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
function observeReveals(){$$('.reveal:not(.in)').forEach(el=>io.observe(el))}
/* Init */
$('#quizBest').textContent=store.get('hw-quiz-best',null)?store.get('hw-quiz-best',0)+'/'+QUIZ.length:'—';
renderCats();renderCards();renderQuiz();newInterview();renderChecks();renderTables();
updateProgress();syncTheme();counters();observeReveals();
if(window.gsap&&window.ScrollTrigger&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  gsap.registerPlugin(ScrollTrigger);
  gsap.to('.hero-card',{y:-26,rotate:-1.2,scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
  gsap.from('.hero h1',{y:44,opacity:0,duration:1,ease:'power3.out'});
}
