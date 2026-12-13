# Portfólio | Pablo Gonçalves Santos

Site pessoal de apresentação: estudante de Sistemas de Informação com foco em Redes de Computadores e Cibersegurança (Blue Team / SOC).

**Acesse:** https://pablogsantoscontato-ops.github.io/PortfolioOfc/

- Página única com menu por seções (Sobre, Foco, Formação, Projeto, Contato)
- Identidade azul-tinta com títulos em Archivo expandida, layout de ficha técnica (título da seção à esquerda, conteúdo à direita) e animação 3D em canvas no topo
- Responsivo para computador, tablet e celular
- Disponível em português e inglês (botão PT / EN)
- Modo escuro (padrão) e modo claro, no botão ao lado do idioma; o site lembra a escolha
- HTML, CSS e JavaScript puros, sem dependências externas (fontes Archivo, Inter e JetBrains Mono incluídas no repositório)
- Desenvolvido com auxílio de Inteligência Artificial

## Traduções (PT / EN)

Todo texto novo do `index.html` precisa de versão em inglês:

- texto que muda de idioma: marque com `data-t="chave"` e coloque a chave em inglês no `var EN` de `js/i18n.js`;
- texto igual nos dois idiomas (nomes, marcas, termos como VLAN ou Cisco): marque com `translate="no"`.

Travessões (o traço longo) também não são aceitos nos textos.

A cada push, o GitHub roda `tools/checar_traducao.py`. **Se faltar alguma tradução, o site não é publicado** e continua na versão anterior; a aba *Actions* mostra a linha exata do que falta. Para conferir antes de enviar:

```
python tools/checar_traducao.py
```

## Estrutura

```
index.html          página única (todo texto marcado para tradução)
css/estilo.css      variáveis de tema, componentes e seções, em ordem
js/i18n.js          dicionário EN e troca de idioma
js/cena.js          animação 3D do topo (canvas)
js/main.js          menu, tema, seção ativa, revelações, texto digitando, copiar e-mail
assets/fonts/       fontes locais
tools/              conferência de traduções usada no deploy
```
