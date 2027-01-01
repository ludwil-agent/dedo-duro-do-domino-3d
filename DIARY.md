# Diário — DEDO-DURO DO DOMINÓ 3D

## 01/01/2027 — nascimento do jogo

- **11:38** Wilson enviou o prompt mestre completo + desenho à mão
  (`referencia-desenho-wilson.jpg`): homenzinho-palito com seta "ALVO dedo
  duro", pedras na mão embaixo, pilha de dominós grandes do outro lado.
  Resumo fiel em `PROMPT-DO-WILSON.md`.
- **11:39** Acréscimos dele: inglês primeiro com botãozinho de português,
  lançamento sempre em inglês, 10 capítulos com dificuldade progressiva,
  personagenzinhos **vermelhos** se misturando aos pretos no decorrer, mira
  rápida estilo sniper sem parar a partida.
- **11:44** Ajuste dele: quantidade razoável e equilibrada por tela até a
  décima (dá para eliminar todos e continuar jogando as pedras), aparecendo
  **um de cada vez**, dos **dois lados das mãos**; cada dedo-duro tem
  **câmera fotográfica** — cliquezinho + flashzinho por pedra fotografada,
  balãozinho "agora vou entregar o jogo!"; depois da foto, ao subir para
  entregar, começa o jogo de flecha com **flechas infinitas**.
- **11:45** Wilson autorizou publicar no GitHub (repo público + Pages) ao
  terminar de construir e testar, para ele jogar pelo link. Vitrines
  (AI Lounge, Product Hunt etc.) esperam o teste e o ok dele depois.
- **11:45** Ideia futura guardada (NÃO construir agora): versão/expansão
  também com **cartas de baralho**, vários tipos de jogos de carta, mesma
  mecânica de dedo-duros espiando/fotografando a mão e flechas infinitas.
  "Mas é mais pra frente."

## O que foi construído

- Dominó real duplo-seis (28 pedras, 7/7/14), abertura sorteio ou maior
  duplo, compra/passe/fechamento/contagem, IA em 3 dificuldades que **nunca**
  lê a mão do jogador — só recebe o que um espião fotografou **e** entregou.
- Cena 3D própria sem dependências (canvas, ordenação por profundidade):
  mesa com sequência serpenteante, rival de boné segurando os versos,
  duas mãos articuladas em primeira pessoa segurando as pedras em pé,
  escadaria lateral com corrimão dourado, luminária, poeira no feixe de luz.
- Dedo-duros palito pretos (vermelhos do capítulo 4, mais rápidos e
  esquivando da mira), olhos/boca brancos, 15 expressões, balões de
  pensamento EN/PT, câmera na mão com clique + flash por foto.
- Missão completa: entrar de um dos lados → subir nas mãos → fotografar
  pedra por pedra → correr para a escada → subir degrau a degrau →
  entregar ao rival → comemorar e sair. Eliminado antes, o segredo morre
  com ele.
- Arco em primeiro plano que segue a mira, flechas infinitas (intervalo
  curto de 200 ms), 3 acertos por espião com reações, pontuação de defesa
  (acerto, eliminação, eliminação antes de fotografar, entrega vazia).
- 10 capítulos com tema visual próprio cada um, estrelas, desbloqueio
  progressivo, recordes/histórico salvos, configurações (dificuldade,
  abertura, qualidade adaptativa, música/efeitos), áudio 100% sintetizado.
- Inglês primeiro, bandeirinhas 🇺🇸/🇧🇷 trocando tudo; botão
  "💚 Support the creator" (Ko-fi); PolyForm Noncommercial 1.0.0 + NOTICE.

## Decisões registradas

- Pilha: HTML + JS próprio sem dependências (padrão comprovado dos jogos do
  Wilson, leve no Galaxy A05s), em vez de React/Three.js do prompt — a
  lógica ficou separada em `logic.js` testável, como o prompt pedia na
  arquitetura.
- Vermelhos: mesma silhueta palito, olhos/boca brancos, ~38% mais rápidos,
  fotografam mais rápido e esquivam da mira; entram do capítulo 4 (25%)
  até 65% no capítulo 10.
- Equilíbrio: simultâneos 1→5 conforme o prompt, mas spawn escalonado um
  de cada vez (intervalo 9 s → 5,5 s) e lados alternados das mãos, para
  dar para eliminar todos e continuar jogando as pedras.
- Mãos: modeladas em código, articuladas, sem prometer mão de foto —
  teto honesto do navegador fluido no celular dele.

## Testes

- `node tests/logic.test.cjs` — **588 verificações** (baralho, distribuição,
  abertura, 180 partidas simuladas nas 3 dificuldades sem erro de regra,
  jogadas inválidas rejeitadas, conhecimento do espião só após entrega,
  CPU bloqueando com informação entregue, 3 flechadas, capítulos).
- `index.html?autotest=1` em Chromium headless tamanho celular — **10/10**
  (distribuição, tocar pedra joga, foto registrada, CPU sem saber antes da
  entrega, 3 flechas eliminam, entrega ensina a CPU, bandeirinhas, capítulos).
- Screenshots em `screenshots/` (menu, espião fotografando, escada + vermelho
  com câmera, vermelhos, vitória, menu PT, horizontal).

## Estado

- **Publicado no GitHub em 01/01/2027** (autorização dele às 11:45):
  jogar em https://ludwil-agent.github.io/dedo-duro-do-domino-3d/ ·
  código em https://github.com/ludwil-agent/dedo-duro-do-domino-3d
  (Pages conferido no ar, HTTP 200). Aguardando o teste dele para vitrines
  e ajustes.
- Ideia futura guardada: expansão com cartas de baralho (vários jogos de
  carta, mesma espionagem + flechas infinitas) — só quando ele pedir.

## 01/01/2027 12:33 — Wilson testou, gostou e pediu polimento + zoom

- **Nome em inglês escolhido: SNITCH DOMINO 3D** — "snitch" é a gíria
  certa para dedo-duro em inglês, curta e direta para título/vitrine.
  Slogan: *"Play your tiles. Guard your secrets!"* Alternativas
  consideradas: "Domino Snitch 3D", "Tattletale Domino 3D" (tattletale é
  mais infantil/escolar) e "Spy on My Dominoes" (longo, perde o
  dedo-duro). Título exibido muda por bandeirinha (🇺🇸 SNITCH DOMINO 3D /
  🇧🇷 DEDO-DURO DO DOMINÓ 3D); repositório/pasta/URL **não** foram
  renomeados, para não quebrar o link que ele já tem.
- **Qualidade cinematográfica** (prompt mestre do Alemão aplicado no teto
  fluido do celular): luz quente principal + preenchimento frio + rim
  light nas esferas/membros, sombras de contato suaves radiais (sem
  polígono duro), pedras polidas com cantos arredondados, bisel interno,
  gloss, pips escavados com brilho e verso com medalhão dourado; mesa com
  veio de madeira, reflexos no aro polido, feltro texturizado com
  medalhão central, latão nos cantos/pés; sala com janela noturna (lua,
  estrelas, cortinas), pôster, rodapé/painéis, tapete, luminária de latão
  com cone volumétrico e poeira no feixe; vinheta/grade quente.
- **Personagens mais naturais:** adversário com orelhas, nariz, bochechas,
  queixo, cabelo sob o boné, boné com costuras/aba curva, olhos com
  íris/pupila/brilho e piscada, moletom com zíper/cordões/bolso, braços
  com cotovelo e mãos com dedos/unhas envolvendo o leque; mãos do jogador
  com dedos de 3 segmentos, nós dos dedos, unhas com brilho, montes da
  palma, punho e manga com punho de camisa. Dedo-duros mantêm a
  identidade palito preto/vermelho, com volume, rim light e piscada.
- **Zoom na mesa (vista de cima):** botão **🔍 TOP / 🔍 MESA** no HUD abre
  a câmera aproximada de cima da mesa para enxergar as pedras, com
  **Xzinho** para fechar. Ao abrir, o jogo **pausa de verdade**
  (dedo-duros congelam, relógio/spawn/CPU param — tudo anda pelo mesmo
  `G.time`/`dt` pausado); ao clicar no X, retoma exatamente de onde parou
  para eliminar o dedo-duro. Esc também fecha o zoom.
- **Testes:** lógica 588/588; navegador real tamanho celular **15/15**
  (inclui abrir zoom → tempo e espião congelados → X → jogo retoma;
  título SNITCH/DEDO-DURO por bandeirinha). Screenshots novos: menu,
  partida, zoom, rival, mãos, menu PT, escada, vermelhos.
- **Grau honesto:** visual ~78% → **~84%** do prompt. Mãos/adversário são
  modelados em código, mais naturais e polidos, mas não foto — teto do
  navegador fluido no Galaxy A05s, como avisado. Regras/espionagem/flechas
  seguem 100% reais. Vitrines continuam esperando o ok dele.

## 01/01/2027 12:51–12:54 — ajustes do teste dele + palito novo

- Wilson testou no celular e mandou print com círculo rosa no botão
  "Comprar do monte": estava grande e **em cima das pedras dele**.
  Ajuste: botão de comprar (e passar) agora é **pequenininho no canto,
  do lado da mesa**, fora das pedras, **vermelho transparente**
  (fundo ~30% de opacidade, subindo no pulso) e **piscando em vermelho**,
  com rótulo curto "Comprar"/"Draw" e título completo acessível. Continua
  tocável (118×50) e claro quando é hora de comprar.
- **Zoom com imagem ampla da mesa:** o enquadramento agora é calculado
  pela sequência de pedras (perto com poucas pedras, afastando conforme a
  sequência cresce, sempre cabendo a mesa toda), HUD/bandeiras/apoio
  escondidos enquanto olha, banner compacto no canto. Pausa total e
  Xzinho para voltar mantidos e testados.
- **Pedras mais polidas:** espessura maior, faixas de bisel nas laterais,
  bisel duplo na face (sulco escuro + lábio claro), gloss mais forte com
  ponto especular, veios sutis de marfim, divisória gravada com lábio,
  pino de latão com sombra e brilho, pips mais fundos com sombra de
  borda, crescente interno e glint. Screenshot de perto em
  `screenshots/tiles.png`.
- **Homem-palito novo (referências dele às 12:54):** Wilson enviou duas
  imagens de referência (copiadas para `referencia-palito-moletom-wilson.jpg`
  e `referencia-palito-terno-wilson.jpg`) e pediu: palito mais ou menos
  daquele jeito, **azul claro royal** como cor principal, misturando
  cores aos poucos. Implementado como **influência de estilo/proporção,
  desenho próprio** (sem copiar o desenho, a letra nem o logo das
  imagens): palito mais alto e esguio, cabeça redonda grande e clara com
  cabelo, olhos escuros semicerrados maliciosos + sobrancelhas expressivas
  (15 expressões mantidas), roupa simples própria alternando moletom
  (capuz, cordões, bolso) e terno (camisa, gravata dourada), membros
  finos escuros articulados, pés ovais.
- **Paleta registrada:** base **azul claro royal** (`#3d7bff`) nos
  capítulos 1–4; **vermelho** continua o mais rápido/esquivador do
  capítulo 4 em diante; cores misturando aos poucos — verde-água do
  capítulo 5, roxo do 7, laranja do 9 (sempre com o royal predominando).
  A cor base **mudou de preto para azul royal por pedido dele** em
  01/01/2027; o preto ficou nos membros finos, como nas referências.
- **Testes:** lógica 588/588; navegador celular **20/20** (inclui botão
  de compra pequeno/transparente/piscando no canto fora das pedras e
  tocável comprando de verdade, zoom amplo escondendo o HUD, pausa/X).
  Screenshots novos: `draw.png` (botão no canto, PT), `zoom.png` (mesa
  ampla pausada), `tiles.png` (pedras de perto), `stickman.png` (palito
  novo de perto: moletom royal, terno royal, vermelho), `spy.png`,
  `red.png`.
- **Grau honesto:** visual ~84% → **~86%** do prompt; pedras e palito bem
  mais próximos do pedido, ainda modelados em código no teto fluido do
  celular dele. Aguardando ele aprovar o visual do palito novo.

## 01/01/2027 13:13 — caminho das pedras corrigido (print do Wilson)

- Wilson mandou print da mesa: as pedras pareciam **bagunçadas**, com
  pedra que não tinha nada a ver se encaixando na outra, sem caminho
  contínuo. Pediu o jogo certinho: pedra dando continuidade na pedra,
  desenhando o caminho pela mesa, tipo caracol, até o fim. Às 13:33 ele
  autorizou expressamente mexer na pasta mesmo assim e decidiu publicar
  **só a correção no GitHub** por enquanto — vitrines depois do ok dele.
- **Diagnóstico:** a regra do dominó estava certa (`logic.js` recusa
  pedra que não casa; a cadeia guarda esquerda/direita consistentes).
  O bug era visual, no desenho: nas fileiras ímpares da serpentina o
  código invertia os valores **e** o eixo da pedra ao mesmo tempo,
  espelhando a pedra — a face encostada na anterior mostrava o valor
  errado. Além disso cada fileira era centralizada pelo número atual de
  pedras, quebrando a curva com pedra solta, o espaçamento entre
  fileiras era grande e com 28 pedras a sequência estourava o feltro.
  A cena de demonstração do zoom também montava pedras soltas sem
  encaixe; foi trocada por uma sequência válida de verdade.
- **Correção:** layout novo puro e testável em `logic.js`
  (`chainLayout`): caminho único ancorado tipo caracol — pedras
  encostando uma na outra pelos extents reais (duplo atravessado ocupa
  a largura, pedra normal o comprimento), cada fileira começa
  exatamente embaixo do fim da anterior, pedra da curva encosta na
  fileira vizinha, metade que casa sempre virada para a pedra anterior
  em qualquer fileira, marcadores verdes nas duas pontas abertas
  certas, pedras encolhendo um pouco conforme a sequência cresce para
  as **28 caberem no feltro**. Zoom amplo enquadra o caminho inteiro
  pelos limites reais, pausado, X para voltar.
- **Testes:** lógica **746/746** (inclui todo prefixo 1–28 de uma
  sequência completa: encaixe ponta a ponta, sem sobreposição, dentro
  do feltro; regressão das fileiras ímpares sem espelho; 40 partidas
  simuladas conferindo o caminho depois de cada jogada). Navegador
  tamanho celular **24/24** (inclui vários turnos reais com caminho
  contínuo, 28 pedras cabendo em caracol, zoom pausando e X retomando).
  Screenshots novos: `screenshots/chain.png` (mesa com caminho
  contínuo) e `screenshots/zoom.png` (vista de cima pausada com as 28
  pedras no caminho).

## 01/01/2027 14:12 — balõezinhos de conversa, nada no meio da tela

- Wilson gostou bastante do jogo e pediu: os balõezinhos de conversa
  mostrando o que tem que fazer (comprar pedra etc.) não podem ficar no
  meio da tela; balãozinho de conversa na boca do personagem — por
  exemplo o computador adversário — transparente em 30%. Autorizou mexer
  na pasta mesmo assim às 14:38, depois do aviso da checagem de segurança.
- **Interpretação registrada:** fundo branco do balão com **30% de
  opacidade** (`rgba(255,255,255,.30)`), não o texto a 30%; borda clara,
  rabinho apontando para o personagem, texto escuro com halo claro e
  leve desfoque de fundo para continuar legível sobre a cena.
- **O que mudou:** removidos o banner de turno e o toast central
  (`#turnBanner`/`#toast` não existem mais). A instrução permanente de
  turno virou fala do adversário num balão ao lado da boca dele
  (projeção real da boca, rabinho voltado para ela): "Sua vez — toque
  numa pedra brilhando!", "Estou pensando…", "Sem jogada? Compre do
  monte!", "Sem jogada e sem monte? Passe a vez!", "Qual ponta?
  Escolha uma!". Avisos transitórios do computador também saem da boca
  dele em primeira pessoa: começo, "Joguei! Sua vez.", compra, passe,
  dedo-duro chegando, entrega ("O dedo-duro me contou N pedras suas!")
  e fim/fechamento. Mensagens do jogador (pedra que não encaixa, passe,
  acerto, eliminação/mão secreta) ficam num balãozinho perto da mão
  esquerda/arco, fora do centro das pedras. Os dedo-duros mantêm o
  balãozinho seguindo a cabeça, agora no mesmo estilo transparente com
  rabinho para a boca. Capítulo bloqueado treme o próprio cartão, sem
  aviso central. No zoom de cima os balões somem junto com o HUD para a
  imagem ampla da mesa; a notinha do zoom fica no canto, também a 30%.
  Botões discretos existentes mantidos (comprar/passar no canto,
  ATIRAR ∞, 🔍 MESA).
- **Testes:** lógica **746/746**; navegador real tamanho celular
  (390×844, Chromium headless) **29/29**, incluindo ausência de
  banner/toast, balão do rival ao lado da boca com fundo
  `rgba(255,255,255,0.3)` e rabinho, balão do jogador junto à mão/arco,
  computador pensando em primeira pessoa, balão do dedo-duro no mesmo
  estilo, zoom escondendo os balões e "Compre do monte" falado pelo
  rival em português. Screenshots novos: `screenshots/bubbles.png`
  (os três balões em PT), `screenshots/draw.png` (rival pedindo compra
  + botão no canto) e `screenshots/spy.png` (EN).
- Publicado só no GitHub; vitrines continuam esperando o ok dele.

## 01/01/2027 14:53 — Wilson aprovou e mandou lançar + avisar o pessoal

- Wilson: "Muito bom agora tá super aprovado. Já pode publicar onde tem
  que publicar tá Gostei muito." + "Avisa o pessoal que saiu esse jogo
  novo aí também tá".
- Preparação local do lançamento em `lancamento/`: 6 prints novos do
  estado aprovado (menu SNITCH, partida com balões, dedo-duro
  fotografando, zoom amplo pausado, vermelhos no capítulo 9, caminho
  caracol), vídeo de gameplay real
  `snitch-domino-3d-gameplay.mp4` (15 s, 390×844, H.264, sem áudio,
  capturado quadro a quadro do jogo real: menu → PLAY → pedra jogada →
  flechas → zoom pausado → X retoma), capa itch 1260×1000, 3 screenshots
  itch, logo 480 e galeria 1200×600 do Product Hunt.
- Textos em `SHOWCASE.md`: longo humilde, X curto, Peerlist, Product
  Hunt (tagline/descrição/maker comment), itch completo/curto/tags/
  declaração de IA, e texto de aviso para quem já acompanha (AI Lounge,
  Ryan Allis e comentaristas) — natural, sem spam, sem mensagem privada
  em massa, sem pedir voto.
- Pacote itch `lancamento/snitch-domino-3d-itch.zip` testado extraído
  (menu/partida carregam, zero erro); lógica 746/746; autotest navegador
  29/29.
- Publicação nas vitrines (AI Lounge, Product Hunt, Indie Hackers,
  Peerlist, LinkedIn, Reddit, X, itch.io; Dev.to só se saiu da pausa
  anti-spam) e aviso ao pessoal: via navegador nas contas logadas,
  checando duplicatas; links/resultados entram aqui quando voltarem.
