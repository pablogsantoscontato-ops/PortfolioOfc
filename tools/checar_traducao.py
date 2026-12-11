"""Confere se TODO texto do site tem versão em inglês e se não há travessões.

Regra: cada texto visível do index.html precisa estar
  - dentro de um elemento com data-t="chave" (e a chave existir em js/i18n.js), ou
  - dentro de um elemento com translate="no" (texto igual nos dois idiomas:
    nomes, marcas, termos técnicos como VLAN, Cisco, Linux...).
Atributos lidos por leitores de tela (aria-label, title, alt, placeholder)
precisam de data-t-aria / data-t-title / data-t-alt / data-t-placeholder,
ou estar num elemento translate="no".

Roda sozinho a cada push (GitHub Actions). Para rodar no computador:
    python tools/checar_traducao.py
Sai com erro (código 1) e lista o que falta, se algo ficou sem tradução.
"""
import re
import io
import sys
from html.parser import HTMLParser
from pathlib import Path

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
RAIZ = Path(__file__).resolve().parent.parent
HTML = (RAIZ / 'index.html').read_text(encoding='utf-8')
JS = (RAIZ / 'js' / 'i18n.js').read_text(encoding='utf-8')

bloco_en = re.search(r'var EN = \{(.*?)\n  \};', JS, re.S)
if not bloco_en:
    sys.exit('Não achei o dicionário EN em js/i18n.js')
CHAVES_EN = set(re.findall(r"'([\w.-]+)'\s*:", bloco_en.group(1)))

VAZIOS = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
IGNORAR = {'script', 'style', 'svg', 'noscript', 'template'}
ATRIBUTOS = ('aria-label', 'title', 'alt', 'placeholder')
TEM_LETRA = re.compile(r'[A-Za-zÀ-ÿ]')

problemas = []
usadas = set()


class Leitor(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.pilha = []  # (tag, coberto, ignorado)

    def _estado(self):
        if not self.pilha:
            return False, False
        return self.pilha[-1][1], self.pilha[-1][2]

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        coberto, ignorado = self._estado()
        linha = self.getpos()[0]
        if 'data-t' in a:
            usadas.add(a['data-t'])
            if a['data-t'] not in CHAVES_EN:
                problemas.append(f'linha {linha}: chave "{a["data-t"]}" não existe no dicionário EN (js/i18n.js)')
        sem_traduzir = a.get('translate') == 'no'
        novo_coberto = coberto or 'data-t' in a or sem_traduzir
        novo_ignorado = ignorado or tag in IGNORAR
        # atributos de acessibilidade
        if not novo_ignorado or tag == 'svg':
            for at in ATRIBUTOS:
                valor = a.get(at)
                if not valor or not TEM_LETRA.search(valor):
                    continue
                chave = a.get('data-t-' + at.replace('aria-label', 'aria'))
                if chave:
                    usadas.add(chave)
                    if chave not in CHAVES_EN:
                        problemas.append(f'linha {linha}: chave "{chave}" ({at}) não existe no dicionário EN')
                elif not (sem_traduzir or coberto):
                    problemas.append(f'linha {linha}: {at}="{valor}" em <{tag}> sem tradução (use data-t-{at.replace("aria-label", "aria")}="chave" ou translate="no")')
        if tag in VAZIOS:
            return
        self.pilha.append((tag, novo_coberto, novo_ignorado))

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)

    def handle_endtag(self, tag):
        for i in range(len(self.pilha) - 1, -1, -1):
            if self.pilha[i][0] == tag:
                del self.pilha[i:]
                break

    def handle_data(self, data):
        texto = ' '.join(data.split())
        if not texto or not TEM_LETRA.search(texto):
            return
        coberto, ignorado = self._estado()
        if ignorado or coberto:
            return
        dentro_head = any(t in ('head', 'title') for t, _, _ in self.pilha)
        if dentro_head:
            return  # título e descrição são trocados pelo js/i18n.js
        problemas.append(f'linha {self.getpos()[0]}: texto sem tradução: "{texto[:70]}"')


Leitor().feed(HTML)

# o título da aba e a descrição ficam no próprio i18n.js
for item in ('titulo', 'descricao'):
    if JS.count(item + ':') < 2:
        problemas.append(f'js/i18n.js: falta "{item}" em português ou em inglês')

# travessões (— e –) deixam o texto com cara de gerado por IA: não entram no site
for nome, conteudo in (('index.html', HTML), ('js/i18n.js', JS)):
    for n, linha in enumerate(conteudo.splitlines(), 1):
        if '\u2014' in linha or '\u2013' in linha:
            problemas.append(f'{nome} linha {n}: tem travessão (— ou –); reescreva a frase sem ele')

sobrando = sorted(CHAVES_EN - usadas)
if sobrando:
    print('Aviso: chaves no dicionário EN que o HTML não usa mais:', ', '.join(sobrando))

if problemas:
    print(f'\n{len(problemas)} problema(s) encontrado(s):\n')
    for p in problemas:
        print('  -', p)
    print('\nAdicione a tradução em js/i18n.js (var EN) e marque o elemento com data-t="chave".')
    print('Se o texto é igual nos dois idiomas (nome, marca, termo técnico), marque com translate="no".')
    sys.exit(1)

print(f'OK: todo o texto do site tem versão em inglês ({len(usadas)} chaves).')
