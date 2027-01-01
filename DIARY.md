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
