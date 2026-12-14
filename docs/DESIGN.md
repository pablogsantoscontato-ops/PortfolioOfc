# Guia de design do portfólio

Documento de consulta da parte visual do site: cores, fontes, espaçamentos, componentes e animações.
Serve para mudar o código sem perder a identidade. Todos os valores abaixo foram copiados do código atual.

Onde cada coisa vive:

| Arquivo | O que tem |
|---|---|
| `css/estilo.css` | Todo o visual, dividido em 9 seções numeradas (o índice está no topo do arquivo) |
| `js/cena.js` | Animação 3D do topo, desenhada em canvas 2D, sem bibliotecas |
| `js/main.js` | Microinterações: topo ao rolar, menu mobile, tema, seção ativa, revelar ao rolar, texto digitando, copiar e-mail |
| `js/i18n.js` | Troca de idioma PT / EN |
| `index.html` | Estrutura das seções, ícones SVG e o desenho da topologia do projeto |

Seções do `css/estilo.css`:

1. Fontes e variáveis (tema escuro padrão + tema claro)
2. Base
3. Componentes reutilizáveis (botões, tags, selos, seta)
4. Topo, menu mobile e trilho lateral
5. Hero
6. Seções (estrutura comum)
7. Sobre (7a), Foco (7b), Formação (7c), Projetos (7d), Contato (7e)
8. Rodapé e aviso
9. Responsivo e movimento reduzido

---

## 1. Identidade e intenção

- **Tom:** técnico e sóbrio, como uma ficha técnica ou uma prancha de rede. Combina com Redes e Cibersegurança (Blue Team / SOC).
- **Fundo quase preto com leve tom azul** no tema escuro, que é o padrão.
- **Um acento só:** azul claro para tudo que é ação (links, botões, item ativo).
- **Âmbar só para estado:** "em andamento", "disponível". Nunca para decoração.
- **Títulos em Archivo expandida**, que dá a cara do site. Texto corrido em Inter. Fonte mono apenas em dado técnico.
- **Layout de ficha técnica:** título da seção à esquerda, conteúdo à direita.
- **O que evitar** (pedido do Pablo): gradientes excessivos, glassmorphism, cards repetidos e cara de site feito por IA. As divisões são feitas com linhas finas, não com caixas.

---

## 2. Paleta de cores

Arquivo: `css/estilo.css`, seção 1. As cores são variáveis CSS em `:root` (tema escuro) e em `html[data-tema="claro"]` (tema claro).
Para mudar uma cor no site inteiro, mude a variável; os componentes não usam cor fixa, com exceção do quadro dos logos de certificado (fundo `#fff` e contorno `rgba(13,24,40,.08)`).

As variáveis `*-rgb` guardam a mesma cor em formato `r,g,b`, para usar com transparência: `rgba(var(--acento-rgb),.16)`.

### Superfícies e linhas

| Variável | Escuro | Claro | Uso |
|---|---|---|---|
| `--fundo` | `#06090f` | `#f4f6f9` | Fundo da página, da gaveta mobile, das células da matriz de foco e da área do desenho do projeto |
| `--fundo-rgb` | `6,9,15` | `244,246,249` | Topo translúcido ao rolar e vinheta do hero |
| `--superficie` | `#0d131d` | `#ffffff` | Card do projeto, célula da matriz no hover, nós da topologia |
| `--superficie-2` | `#131b28` | `#eef2f7` | Balões do trilho lateral |
| `--linha` | `rgba(168,190,222,.12)` | `rgba(13,24,40,.10)` | Divisórias finas: linha acima de cada seção, listas, bordas de card |
| `--linha-forte` | `rgba(168,190,222,.24)` | `rgba(13,24,40,.20)` | Bordas de botão secundário, ícones, controle de idioma e tema |
| `--tinta-rgb` | `233,238,245` | `13,24,40` | Véus leves de hover e fundo de tags (`rgba(var(--tinta-rgb),.035)` a `.1`) |

### Texto

| Variável | Escuro | Claro | Uso |
|---|---|---|---|
| `--texto` | `#e9eef5` | `#0d1828` | Títulos, `strong`, texto principal |
| `--texto-2` | `#a9b6c9` | `#43526a` | Parágrafos, legendas, itens do menu |
| `--texto-3` | `#8293ab` | `#5c6b82` | Datas, rótulos, texto de apoio, ícones inativos |

### Sinais

| Variável | Escuro | Claro | Uso |
|---|---|---|---|
| `--acento` | `#8cc8ff` | `#1f5fbf` | Ação: botão primário, links no hover, item ativo, foco do teclado, seleção de texto |
| `--acento-hover` | `#b3dbff` | `#174a96` | Hover do botão primário |
| `--acento-rgb` | `140,200,255` | `31,95,191` | Halo do item atual da linha do tempo, ligações da topologia |
| `--sobre-acento` | `#06090f` | `#ffffff` | Texto em cima do acento (botão primário, seleção) |
| `--estado` | `#f0b341` | `#8a5300` | Âmbar de estado: ponto pulsante "disponível", selo "em andamento", `em` dentro de tags |
| `--estado-rgb` | `240,179,65` | `176,108,0` | Fundo do selo (`.12` de opacidade) |
| `--ok` | `#5fd4a0` | `#11804f` | Verde de "ativo" na meta do hero |
| `--pacote` | `#e9eef5` | `#1f5fbf` | Pacotes que andam pela topologia do projeto |

### Sombra

| Variável | Escuro | Claro |
|---|---|---|
| `--sombra` | `0 30px 60px -40px rgba(0,0,0,.7)` | `0 24px 48px -32px rgba(13,24,40,.28)` |

Usada no hover do card de projeto e no aviso "E-mail copiado".

### Cores fora do CSS

- `index.html`: `<meta name="theme-color">` usa `#06090f`; o `main.js` troca para `#f4f6f9` no tema claro. O favicon (SVG inline) usa `#06090f` e `#8cc8ff`.
- Logos de certificado: fundo `#fff` fixo nos dois temas (seção 7c), para os logos das marcas aparecerem certo.
- Animação 3D: tem paleta própria, descrita na seção 8 deste guia.

---

## 3. Tipografia

Arquivo: `css/estilo.css`, seção 1 (`@font-face` e variáveis). As fontes ficam em `assets/fonts/` e são carregadas do próprio repositório, sem serviço externo. Archivo e Inter têm `preload` no `index.html`.

| Variável | Fonte | Uso |
|---|---|---|
| `--f-titulo` | Archivo (variável, peso 100 a 900, largura 62% a 125%) | `h1`, `h2`, `h3`, marca, nome no hero, números, título do contato, e-mail |
| `--f-texto` | Inter (variável, peso 100 a 900) | Todo o texto corrido, botões, menu, tags |
| `--f-mono` | JetBrains Mono (peso 400 a 600) | Só dado técnico: classe `.mono` (linha que digita no hero, meta do hero, rótulos da topologia) e o texto "ACESSO NEGADO" no canvas |

Detalhes:

- A largura expandida da Archivo é feita com `font-stretch`, de 104% a 116% conforme o tamanho (quanto maior o título, mais expandido).
- Títulos grandes usam letras mais juntas (`letter-spacing` negativo, de `-.01em` a `-.04em`).
- Corpo: `400 16px/1.65`, com `font-feature-settings:"cv11","ss01"` da Inter. Até 640px o corpo vai para `15.5px`.
- Peso padrão dos títulos: `600`.

### Escala de tamanhos

| Elemento | Classe | Tamanho | Peso / largura | Seção do CSS |
|---|---|---|---|---|
| Nome no hero | `.hero-titulo` | `clamp(44px,6.8vw,108px)`, altura de linha `.9` | 650 / 116% | 5 |
| Números do Sobre | `.numeros b` | `clamp(56px,6vw,80px)` | 650 / 116% | 7a |
| Título do contato | `.contato-titulo` | `clamp(40px,4.8vw,68px)` | 650 / 116% | 7e |
| Frase de destaque do Sobre | `.sobre-texto .destaque` | `clamp(24px,2.6vw,34px)` | 450 | 7a |
| Título de projeto | `.projeto-info h3` | `clamp(22px,2.2vw,28px)` | 600 / 110% | 7d |
| Título de seção | `.secao-cab h2` | `clamp(22px,2vw,26px)`; até 1024px vira `clamp(26px,4vw,32px)` | 600 / 108% | 6 e 9 |
| Itens da linha do tempo | `.lt-item h3` | `clamp(19px,1.8vw,23px)` | 600 / 104% | 7c |
| Título da área de foco | `.area h3` | `20px` | 600 / 104% | 7b |
| E-mail | `.email` | `clamp(17px,1.8vw,22px)` | 500 | 7e |
| Texto do hero | `.hero-texto` | `clamp(16px,1.3vw,18px)` | 400 | 5 |
| Parágrafos do Sobre e do contato | | `17px` | 400 | 7a, 7e |
| Marca no topo | `.marca` | `17px` | 640 / 112% | 4 |
| Botão | `.btn` | `15px` | 600 | 3 |
| Subtítulo | `.sub-tit` | `15px` | 600 | 6 |
| Menu | `.menu a` | `14.5px` | 500 | 4 |
| Tags | `.tags li` | `13px` | 500 | 3 |
| Selo | `.selo` | `12px` | 600 | 3 |
| Itens da gaveta mobile | `.gaveta a` | `clamp(28px,7.5vw,40px)` | 600 / 110% | 4 |

---

## 4. Grid, espaçamentos e breakpoints

Variáveis (seção 1):

| Variável | Valor | Uso |
|---|---|---|
| `--larg` | `1200px` | Largura máxima do conteúdo |
| `--pad` | `clamp(20px,5vw,56px)` | Margem lateral da página |
| `--topo-h` | `72px` (`64px` abaixo de 640px) | Altura do topo fixo; também usada no `scroll-padding-top` |
| `--raio-p` | `6px` | Tags, selos, balões |
| `--raio-m` | `8px` | Botões, ícones, controles |
| `--raio-g` | `14px` | Blocos grandes: matriz de foco e card de projeto |
| `--ease` | `cubic-bezier(.22,1,.36,1)` | Curva de quase todas as animações (saída suave) |

### Layout de ficha técnica (seção 6)

- `.secao` é um grid de 12 partes: `minmax(0,3fr) minmax(0,9fr)`, título à esquerda e conteúdo à direita.
- Espaço entre colunas: `clamp(24px,4vw,56px)`.
- Espaço acima de cada seção: `clamp(88px,11vw,140px)`.
- Cada seção começa com uma linha fina (`.secao::before`, cor `--linha`, `margin-bottom:28px`) atravessando as duas colunas.
- O título (`.secao-cab h2`) é `sticky`: acompanha a rolagem a `topo-h + 28px` do topo.
- Até 1024px o grid vira uma coluna e o título deixa de ser sticky.

### Grids internos

| Bloco | Colunas | Espaço |
|---|---|---|
| Sobre (`.sobre`) | texto + coluna de números (`1fr auto`) | `clamp(32px,5vw,72px)` |
| Foco (`.foco-grade`) | 2x2, com `gap:1px` sobre fundo `--linha` para desenhar as linhas internas | 1px |
| Formação (`.formacao`) | `1fr 1.15fr` | `clamp(32px,5vw,64px)` |
| Projeto (`.projeto`) | desenho `1.05fr` + texto `1fr` | sem espaço, separado por borda |
| Contato (`.contato-grade`) | `1.2fr 1fr`, alinhado embaixo | `clamp(32px,5vw,64px)` |

### Breakpoints (seção 9)

| Largura | O que muda |
|---|---|
| até 1439px | Trilho lateral vai para a borda direita, menor, sem rótulo e sem balões; um aviso aparece ao tocar |
| a partir de 1440px | Trilho na esquerda com rótulo vertical; aviso de toque escondido |
| até 1024px | Seções em uma coluna; Formação e Contato em uma coluna; hero alinhado embaixo; indicador "rolar" some; vinheta do hero vira vertical |
| até 860px | Menu, botão do topo e meta do hero somem; aparece o botão hambúrguer; card de projeto empilha (desenho em cima, `min-height:220px`) |
| até 640px | Topo com 64px; corpo 15.5px; botões do hero esticam; Sobre empilha com números embaixo; Foco em 1 coluna; botão do projeto com largura total; rodapé em coluna |
| até 420px | Some o nome ao lado do logo |
| até 380px | Botões de idioma e tema mais estreitos |
| `hover: none` | Traços do trilho não crescem no toque |
| `prefers-reduced-motion` | Ver seção 9 deste guia |

---

## 5. Componentes

### Botões (seção 3)

- Base `.btn`: altura `48px`, padding `0 22px`, raio `--raio-m`, fonte `600 15px`, ícone de `18px` com espaço de `10px`.
- `.btn-primario`: fundo `--acento`, texto `--sobre-acento`; hover vai para `--acento-hover`.
- `.btn-secundario`: borda `1px` em `--linha-forte`; hover troca a borda para `--texto-3` e põe véu `rgba(var(--tinta-rgb),.05)`.
- Hover: a seta anda `3px` para a direita (`.35s`). Clique: `scale(.98)`.
- Variações: `.topo-cta` (40px de altura, 14px de fonte) e `.projeto-btn` (44px, seta anda na diagonal `2px,-2px`).

### Tags e selos (seção 3)

- `.tags li`: padding `5px 10px`, raio `--raio-p`, borda `--linha`, fundo `rgba(var(--tinta-rgb),.035)`, texto `--texto-2`. Um `em` dentro da tag fica em âmbar.
- `.selo`: âmbar de estado, fundo `rgba(var(--estado-rgb),.12)`, com uma bolinha de `6px` na frente. Usado para "em andamento".
- `.seta`: ícone de link externo, `20px`; no hover do link sobe na diagonal `3px,-3px` e fica com a cor do acento.

### Topo e controles (seção 4)

- Topo fixo, transparente no começo. Depois de rolar 24px (`main.js`) ganha a classe `.rolado`: fundo `rgba(var(--fundo-rgb),.86)`, `blur(12px)` e linha embaixo.
- Menu: item ativo com um sublinhado de `2px` que cresce do centro (`scaleX`, `.35s`).
- `.ajustes`: idioma e tema num controle só, borda `--linha-forte`. Botão ativo com fundo `rgba(var(--tinta-rgb),.1)`.
- Botão de tema: sol e lua sobrepostos; na troca um gira e encolhe enquanto o outro aparece (`rotate(±90deg) scale(.5)`, `.5s`).
- Hambúrguer: duas linhas que viram um X (`rotate(±45deg)`).

### Trilho lateral (seção 4)

- Traços de `12px` por seção; o ativo vira `28px x 2px` no acento; seções já passadas ficam em `--texto-2`.
- No computador largo, passar o mouse mostra um balão com o nome da seção.

### Matriz de foco (seção 7b)

- Não são cards separados: é uma grade 2x2 com linhas compartilhadas, borda e raio `--raio-g`.
- Cada célula (`.area`) tem fundo `--fundo` e vira `--superficie` no hover (`.3s`).
- Ícone em quadrado de `40px` com borda e traço no acento.

### Linha do tempo (seção 7c)

- Linha vertical fina em `--linha-forte`, bolinhas de `11px` com borda `--texto-3`.
- Item atual (`.atual`): bolinha preenchida no acento com halo `0 0 0 5px rgba(var(--acento-rgb),.16)`; a data também fica no acento.

### Lista de certificados (seção 7c)

- Lista com linhas finas em cima e entre itens (`--linha`), sem caixas.
- Cada `.cert`: logo em quadrado branco de `40px` (raio `--raio-m`), nome em `600 15.5px` e detalhe em `13.5px` `--texto-2`.
- O detalhe traz emissor, data e carga horária (`22 h`). O nome é o link `.cert-nome` para verificar o badge no Credly, com seta `↗` em `--texto-3`; no hover o nome fica no acento com sublinhado e a seta sobe na diagonal (regra `a:hover .seta`).
- O certificado em andamento leva o `.selo`; abaixo de 640px o selo desce para a linha de baixo, alinhado ao texto (`margin-left:56px`).

### Barras de idioma (seção 7c)

- Trilho de `4px` com fundo `rgba(var(--tinta-rgb),.08)`.
- O preenchimento cresce até `--v` quando o bloco aparece (`1.4s`, atraso `.2s`). Uma marca vertical em `--m` indica a meta.

### Seção de projeto (seção 7d)

- Card único com borda `--linha`, raio `--raio-g`, fundo `--superficie`. Hover: borda `--linha-forte` e `--sombra`.
- Lado do desenho: papel quadriculado de `24px` (linhas `rgba(var(--tinta-rgb),.045)`), como prancha de topologia, `min-height:260px`.
- Topologia (SVG no `index.html`): nós com fundo `--superficie` e traço no acento; ligações tracejadas que correm; pacotes que andam pelos caminhos. Detalhes na seção 7 deste guia.
- Lado do texto: tipo do projeto no acento, título, descrição, tags e botão primário colado embaixo (`margin-top:auto`).

### Contatos (seção 7e)

- Título grande em Archivo expandida e e-mail sublinhado (sublinhado em `--linha-forte`, vira acento no hover).
- Botão `.copiar` ao lado do e-mail (`34px` de altura). Ao copiar aparece o aviso (seção 8 do CSS).
- `.canais`: lista com linhas finas; cada canal tem ícone em quadrado de `40px` com borda que vira acento no hover, e fundo da linha `rgba(var(--tinta-rgb),.03)` no hover.

### Rodapé e aviso (seção 8)

- Rodapé: linha em cima, texto `13px` `--texto-3`, links `--texto-2` que viram acento.
- `.aviso`: balão fixo embaixo no centro, cores invertidas (fundo `--texto`, texto `--fundo`), sobe `16px` ao aparecer.

---

## 6. Hero (seção 5)

- Altura mínima `100svh`. O canvas da animação 3D ocupa todo o fundo.
- `.hero-vinheta` escurece o lado do texto para a leitura: gradiente horizontal de `.94` a `0` (até 62% da largura) e um esmaecimento embaixo. Até 1024px vira gradiente vertical, porque a cena sobe e o texto desce.
- Linha de status com ponto âmbar pulsante.
- Nome em Archivo expandida, cada linha entra de baixo.
- Linha `.mono` que digita frases, com prompt `$` em `--texto-3` e cursor piscando.
- Meta do hero (canto inferior direito, só acima de 860px) em mono `12px`, com marcadores em `--ok` e `--acento`.
- Indicador "rolar" com um traço que desce numa linha de `40px` (só acima de 1024px).

---

## 7. Animações e microinterações

Curva padrão: `--ease` = `cubic-bezier(.22,1,.36,1)`.

### Entrada do hero (CSS seção 5 + `main.js`)

O `main.js` põe a classe `.pronto` no `body` dois quadros depois da carga. Isso dispara:

| Elemento | Movimento | Duração | Atraso |
|---|---|---|---|
| Linhas do nome | sobem de `translateY(105%)` | `1s` | 0 e `.08s` (2ª linha) |
| Status | sobe `12px` e aparece | `.9s` | 0 |
| Linha que digita | idem | `.9s` | `.3s` |
| Texto | idem | `.9s` | `.4s` |
| Botões | idem | `.9s` | `.5s` |

### Animações em loop (CSS)

| Nome | Onde | Parâmetros |
|---|---|---|
| `pulso` | anel do ponto de status | `2.4s` infinito, escala `.6` a `1.9` sumindo |
| `pisca` | cursor da linha que digita | `1.1s steps(1)` infinito |
| `desce` | traço do indicador "rolar" | `2.2s` infinito |
| `fluxo` | ligações da topologia | `1.6s linear` infinito, `stroke-dasharray:4 4`, `stroke-dashoffset` até `-16` |

### Pacotes da topologia (`index.html`, SVG)

Quatro círculos de raio `3` com `<animateMotion>` em loop:

| Duração | Começa em |
|---|---|
| `2.6s` | 0 |
| `3.1s` | `.8s` |
| `2.2s` | `1.4s` |
| `2.8s` | `.4s` |

### Texto digitando (`main.js`)

- Começa `2600ms` depois da carga.
- Apaga a `32ms` por letra; espera `380ms`; digita a `55ms` + até `45ms` aleatórios por letra; segura a frase pronta por `2300ms`.
- As frases vêm do `js/i18n.js` (`frases` em PT e EN).

### Revelar ao rolar (CSS seção 6 + `main.js`)

- Elementos com `.revela` começam com `opacity:0` e `translateY(14px)`; com `.visto` voltam ao normal em `.7s`.
- `IntersectionObserver` com `rootMargin: 0px 0px -8% 0px` e `threshold: 0.08`.
- Irmãos entram em cascata: `60ms` por item, no máximo `180ms`.

### Outras microinterações

| Interação | Detalhe | Onde |
|---|---|---|
| Topo ao rolar | `.rolado` depois de 24px, transição `.35s` | CSS 4, `main.js` |
| Gaveta mobile | aparece em `.3s`; links sobem `14px` em `.5s`, em cascata de `.03s` | CSS 4 |
| Seção ativa | considera ativa a seção cujo topo passou de 38% da altura da tela | `main.js` |
| Rótulo do trilho | some, troca o texto em `150ms` e volta | `main.js` |
| Aviso do trilho (toque) | some depois de `1300ms` | `main.js` |
| Aviso "E-mail copiado" | some depois de `2000ms` | `main.js` |
| Hover em cards e linhas | só cor, borda e sombra; o card em si não pula nem cresce | CSS 7 |

### Títulos que "planam" (CSS seção 9)

Quando o mouse passa, alguns títulos sobem de leve e voltam devagar ao sair, como se flutuassem.

| Elemento | Gatilho | Deslocamento |
|---|---|---|
| Nome no hero (as duas linhas) | mouse sobre o nome | `translateY(-4px)`; a segunda linha começa `.05s` depois |
| Título de seção (`.secao-cab h2`) | mouse sobre o título | `translateY(-3px)` |
| "Vamos conversar?" (`.contato-titulo`) | mouse sobre o título | `translateY(-3px)` |
| Número de "Sobre" (`.numeros b`) | mouse sobre o bloco | `translateY(-3px)` |
| Títulos da matriz de foco, da linha do tempo e do projeto | mouse sobre a célula, item ou card | `translateY(-3px)` |

- Transição: `transform .55s var(--ease)`, a mesma curva do resto do site. Só `transform` muda, então o texto ao redor não se mexe.
- Só vale com mouse: `@media (hover:hover) and (pointer:fine)`. Em celular e tablet não existe hover, e o título fica parado.
- Some com movimento reduzido: a regra fica dentro de `prefers-reduced-motion: no-preference`.
- Para um título novo planar, acrescente o seletor nas duas listas da regra: a da transição e a do `:hover`. Fique em 3px a 4px; mais que isso deixa de ser sutil.

---

## 8. Animação 3D do topo (`js/cena.js`)

Uma rede neural em 3D protegida por um escudo esférico (o "firewall"). Ataques vermelhos chegam de fora e são bloqueados no escudo com o texto "ACESSO NEGADO". Tudo em canvas 2D, com projeção 3D feita à mão.

### Elementos

| Elemento | Parâmetros |
|---|---|
| Camadas de neurônios | `[5, 8, 11, 8, 5]`, espalhadas no eixo X de `-0.86` a `0.86`, com distribuição pelo ângulo de ouro |
| Sinapses | cada neurônio liga aos 4 mais próximos da camada seguinte |
| Escudo | pontos de Fibonacci numa esfera de raio `1.08` (`SHELL`): `520` pontos, ou `300` em toque / tela menor que 760px |
| Sinais | até 12 ao mesmo tempo, velocidade `0.028` a `0.048` por quadro, com rastro de 25% do trecho |
| Ataques | até 4 ao mesmo tempo, chance de `0.025` por quadro, duração `1300` a `2200ms`; nunca vêm do lado do texto (esquerda) |
| Impacto | onda de brilho no escudo por `900ms`, anel que abre de `4` a `22px`, ícone de escudo e texto "ACESSO NEGADO" em `600 10px JetBrains Mono` |
| Estrelas | até 110 (uma a cada 12000px² de tela), piscando |
| Halo | gradiente radial de `R*0.3` a `R*1.7` |
| Anel de órbita | elipse tracejada `[2, 6]`, raios `R*1.3` e `R*0.36`, inclinada `-0.38` rad |

### Movimento

- Rotação contínua: `ry = tempo * 0.16 + mouse * 0.7 + 0.6`; inclinação `rx = -0.3 + mouse * 0.3`.
- O mouse é suavizado (`0.05` por quadro). Estrelas fazem paralaxe de até `16px` x `10px`.
- Em toque, a rolagem da página faz o papel do mouse na inclinação.
- Perspectiva: fator `3.6 / (3.6 - z)`.
- Neurônios ativados acendem, ganham halo e apagam aos poucos (`act *= 0.94` por quadro); na última camada acendem em verde.

### Posição e tamanho da cena

| Largura | Centro | Raio `R` |
|---|---|---|
| a partir de 1025px | 73% da largura, 50% da altura | `min(W*0.16, H*0.28)` |
| 641 a 1024px | 62%, 29% | `min(W*0.24, H*0.17)` |
| até 640px | 58%, 25% | `min(W*0.34, H*0.16)` |

### Paleta da cena

Fica em `PALETAS` no começo do `cena.js` e troca com o tema (evento `tema`).

| Cor | Escuro | Claro |
|---|---|---|
| AZUL (rede, escudo, halo) | `120,180,240` | `31,95,191` |
| CIANO (brilhos, contornos, sinais) | `170,215,255` | `23,74,150` |
| AMEACA (ataques, "ACESSO NEGADO") | `255,107,107` | `200,48,60` |
| OK (última camada ativa) | `95,212,160` | `17,128,79` |
| ESTRELA | `190,212,240` | `60,90,140` |
| PULSO (ponta do sinal) | `#eef5ff` | `#174a96` |
| TIRO (ponta do ataque) | `#ffe1e1` | `#ffffff` |

### Desempenho

- Desenha no máximo uns 60 quadros por segundo, mesmo em telas de 120 ou 144 Hz.
- Resolução limitada a `devicePixelRatio` 2 (1.5 em toque).
- Se nos primeiros 120 quadros mais de 40 levarem mais de 12ms, a resolução cai para 70% uma vez.
- Para quando o hero sai da tela ou a aba fica oculta, e volta sozinha.

---

## 9. Tema, idioma e movimento reduzido

### Tema claro / escuro

- Escuro é o padrão. O claro liga com `data-tema="claro"` no `<html>`, que troca as variáveis (CSS seção 1).
- Um script no `<head>` do `index.html` aplica o tema salvo antes de desenhar a página, para não piscar.
- Ao clicar no botão (`main.js`): põe a classe `trocando-tema` no `<html>`, troca o atributo, salva em `localStorage` (`portfolio-tema`), atualiza o `theme-color`, avisa a cena 3D com o evento `tema` e tira a classe depois de `450ms`.
- Enquanto `trocando-tema` está ativa, todas as cores mudam juntas em `.4s` (CSS seção 2). Fora desse momento não há transição global de cor.

### Idioma PT / EN

- O português fica no próprio HTML; o inglês fica no `var EN` do `js/i18n.js`.
- Escolha inicial: `?lang=` na URL, depois o que foi salvo (`portfolio-idioma`), depois o idioma do navegador.
- A troca é instantânea, sem animação. Dispara o evento `idioma`, que atualiza nomes do trilho, rótulo lateral, menu e frases que digitam.
- O botão ativo fica com `.ativo` e `aria-pressed="true"`.
- Regra do projeto: todo texto novo precisa de `data-t` (ou `translate="no"`), e o deploy é barrado se faltar tradução. Ver o `README.md`.

### Movimento reduzido

Com `prefers-reduced-motion: reduce` (CSS seção 9 e JS):

- Rolagem suave desligada; animações e transições praticamente zeradas.
- `.revela` já aparece pronto.
- A cena 3D desenha um quadro parado e não anima.
- O texto não digita; fica a primeira frase.
- Os títulos não planam no hover.

---

## 10. Checklist para mudanças visuais

- Cor nova? Crie ou ajuste a variável nos dois temas (`:root` e `html[data-tema="claro"]`).
- Âmbar (`--estado`) só para estado. Ação é sempre `--acento`.
- Título novo: `--f-titulo` com `font-stretch` entre 104% e 116%. Texto: `--f-texto`. Mono só para dado técnico.
- Use os raios `--raio-p`, `--raio-m` e `--raio-g` e a curva `--ease`.
- Prefira linhas finas (`--linha`) a caixas e cards novos.
- Elemento que deve aparecer ao rolar: classe `.revela`.
- Animação nova: confira se ela some com `prefers-reduced-motion`.
- Texto novo: `data-t` com a chave em `js/i18n.js`, ou `translate="no"`. Sem travessões.
- Mudou o CSS? Aumente o `?v=` do `estilo.css` no `index.html` para o navegador não usar a versão antiga.
