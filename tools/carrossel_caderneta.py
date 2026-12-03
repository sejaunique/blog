#!/usr/bin/env python3
"""
Carrossel "Caderneta" — cada slide é uma página da caderneta do vendedor das antigas
(capa marinho, espiral no topo, papel pautado com margem magenta), com texto datilografado
em Montserrat e anotações à mão (Caveat), marca-texto verde, post-it verde e print colado com fita.
Criado para o post "Venda é relação" (todo mundo nasce vendedor; a IA não aprende a se importar;
por isso o CRM: a caderneta que não cabe mais no bolso).

Uso:  python3 tools/carrossel_caderneta.py <slug>
Lê:   instagram/<slug>/slides.json  com "estilo": "caderneta"
Gera: instagram/<slug>/01.png ... (1080x1350) e legenda.txt

Tipos de slide:
  capa    pergunta datilografada + resposta à mão circulada + linha de apoio
  lista   título + linhas à mão (campo "linhas") + fecho com marca-texto
  versus  "Venda não é" + riscado + resposta grande com marca-texto
  postit  texto datilografado + post-it verde com a frase
  ficha   ficha de cliente (rótulo: anotação à mão) + rodapé
  frase   pergunta datilografada + resposta à mão + texto de apoio
  metodo  sigla grande (C R M) + contraste
  print   imagem colada com fita + legenda à mão + frase
  cta     tarefa (checklist à mão) + palavra-chave grande + o que recebe

Marcações: ==marca-texto verde==, --magenta--, //fino itálico//, **negrito**, ~~riscado~~,
           {{à mão}} (troca para a letra manuscrita dentro de um texto datilografado)
"""
import base64, io, json, os, re, sys
from PIL import Image
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(__file__))
from carrossel_pressao import tx as _tx, fonte, RAIZ, W, H
from marca import LOGO

ARROBA = "@soucarlosribeiro"
VERDE, MAG, MAR, TINTA = "#00e676", "#e0055e", "#1e2357", "#1e2a78"


def tx(t):
    t = _tx(t)
    return re.sub(r"\{\{(.+?)\}\}", r'<span class="mao">\1</span>', t, flags=re.S)


def foto(p, larg=1100):
    im = Image.open(p if os.path.isabs(p) else os.path.join(RAIZ, p)).convert("RGB")
    if im.width > larg:
        im = im.resize((larg, round(im.height * larg / im.width)))
    b = io.BytesIO(); im.save(b, "JPEG", quality=90)
    return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()


CSS = """
@font-face{font-family:M;src:url("%(f1)s");font-weight:100 900}
@font-face{font-family:M;src:url("%(f2)s");font-weight:100 900;font-style:italic}
@font-face{font-family:C;src:url("%(f3)s");font-weight:400 700}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;font-family:M,sans-serif;color:#15151a}
.mesa{position:absolute;inset:0;background:#141842;
  background-image:radial-gradient(circle at 20%% 10%%,rgba(224,5,94,.16),transparent 40%%),radial-gradient(circle at 90%% 95%%,rgba(0,230,118,.13),transparent 42%%),
  repeating-linear-gradient(115deg,rgba(255,255,255,.018) 0 2px,transparent 2px 9px)}
/* caderneta: capa atrás, folha na frente */
.capa-c{position:absolute;left:62px;right:50px;top:96px;bottom:128px;background:#262c6e;border-radius:18px 26px 26px 18px;box-shadow:0 40px 90px rgba(0,0,0,.55);transform:rotate(-.6deg)}
.folha{position:absolute;left:70px;right:62px;top:104px;bottom:140px;border-radius:6px 14px 14px 6px;overflow:hidden;transform:rotate(-.6deg);
  background:#f7f4ea;
  background-image:linear-gradient(90deg,transparent 108px,rgba(224,5,94,.55) 108px,rgba(224,5,94,.55) 111px,transparent 111px),
    repeating-linear-gradient(180deg,transparent 0 63px,rgba(30,42,120,.16) 63px 65px);
  background-position:0 0,0 46px;box-shadow:inset 0 0 60px rgba(120,100,60,.12)}
.espiral{position:absolute;left:96px;right:96px;top:70px;height:70px;display:flex;justify-content:space-between;z-index:5;transform:rotate(-.6deg)}
.espiral i{display:block;width:22px;height:70px;border-radius:12px;border:6px solid #c7cad6;border-bottom-color:#8d92a8;background:transparent;box-shadow:2px 3px 0 rgba(0,0,0,.25)}
.furo{position:absolute;top:40px;width:20px;height:20px;border-radius:50%%;background:#141842}
.cont{position:absolute;left:150px;right:70px;top:120px;bottom:60px;display:flex;flex-direction:column}
.pgn{position:absolute;right:56px;top:52px;font-family:C;font-size:38px;color:%(t)s;opacity:.75;transform:rotate(-3deg)}
.k{font-size:20px;font-weight:800;letter-spacing:.22em;text-transform:uppercase;color:%(m)s;margin-bottom:26px}
h1{font-size:88px;line-height:.98;letter-spacing:-.05em;font-weight:900;color:#15151a}
h2{font-size:64px;line-height:1.04;letter-spacing:-.04em;font-weight:900;color:#15151a}
h1 i,h2 i{font-weight:200}
p.sub{font-size:34px;line-height:1.38;font-weight:500;color:#33343f;margin-top:26px}
.mao,.m{font-family:C;font-weight:700;color:%(t)s;letter-spacing:0}
.m{display:block;font-size:66px;line-height:1.05}
.vd{background:linear-gradient(100deg,rgba(0,230,118,0) 0,rgba(0,230,118,.55) 2%%,rgba(0,230,118,.5) 97%%,rgba(0,230,118,0) 100%%);padding:0 .12em;border-radius:6px;
  -webkit-box-decoration-break:clone;box-decoration-break:clone}
.mg{color:%(m)s}
s{text-decoration:line-through;text-decoration-color:%(m)s;text-decoration-thickness:8px}
.circ{position:relative;display:inline-block;padding:0 26px}
.circ svg{position:absolute;left:-14px;top:-24px;width:calc(100%% + 28px);height:calc(100%% + 44px);overflow:visible}
.pe{position:absolute;left:70px;right:70px;bottom:44px;display:flex;justify-content:space-between;align-items:center;color:#fff}
.pe .lg svg{height:26px;width:auto;color:#fff;display:block}
.pe .ar{font-size:22px;font-weight:700;opacity:.8}
.pe .vira{font-family:C;font-size:44px;font-weight:700;color:%(v)s}
.postit{position:relative;align-self:flex-start;background:%(v)s;color:#10301f;padding:46px 46px 54px;width:640px;transform:rotate(2.5deg);
  box-shadow:0 18px 34px rgba(0,0,0,.22);font-family:C;font-weight:700;font-size:64px;line-height:1.05}
.postit::before{content:"";position:absolute;left:50%%;top:-22px;width:170px;height:46px;margin-left:-85px;background:rgba(255,255,255,.55);transform:rotate(-3deg)}
.fita{position:absolute;width:190px;height:52px;background:rgba(247,244,234,.7);box-shadow:0 2px 6px rgba(0,0,0,.12);z-index:3}
.ficha .lin{display:flex;align-items:baseline;gap:20px;border-bottom:2px dashed rgba(30,42,120,.25);padding:12px 0 8px}
.ficha .rot{flex:none;width:230px;font-size:22px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#6b6c78}
.ficha .val{font-family:C;font-weight:700;font-size:52px;line-height:1;color:%(t)s}
.chk{display:flex;align-items:center;gap:22px;font-family:C;font-weight:700;font-size:56px;color:%(t)s;line-height:1.1;margin:6px 0}
.chk b{flex:none;width:46px;height:46px;border:4px solid %(t)s;border-radius:8px;display:inline-block;transform:rotate(-4deg)}
.seta{font-family:C;color:%(m)s}
"""


def circulo(cor=MAG):
    return ('<svg viewBox="0 0 400 140" preserveAspectRatio="none"><path d="M30 78C20 30 130 8 220 12S396 34 386 78 290 136 186 132 18 120 34 66 150 18 260 20"'
            ' fill="none" stroke="%s" stroke-width="7" stroke-linecap="round"/></svg>' % cor)


def s_capa(d):
    return ('<div class="k">%s</div><h1>%s</h1>'
            '<div style="margin-top:44px"><span class="circ"><span class="m" style="font-size:190px;color:%s">%s</span>%s</span></div>'
            '<p class="sub" style="margin-top:auto;margin-bottom:40px;font-size:40px;font-weight:700;color:#15151a">%s</p>'
            % (tx(d["kicker"]), tx(d["titulo"]), MAG, tx(d["mao"]), circulo(), tx(d["texto"])))


def s_lista(d):
    linhas = "".join('<span class="m" style="font-size:%dpx;margin:8px 0">%s</span>' % (d.get("tam_mao", 60), tx(l)) for l in d["linhas"])
    return ('<div class="k">%s</div><h2>%s</h2><div style="margin-top:34px">%s</div>'
            '<h2 style="margin-top:auto;margin-bottom:30px;font-size:74px">%s</h2>'
            % (tx(d["kicker"]), tx(d["titulo"]), linhas, tx(d["fecho"])))


def s_versus(d):
    return ('<div class="k">%s</div><h2 style="font-size:70px">%s</h2>'
            '<div style="margin:40px 0 0"><span class="m" style="font-size:92px;color:#555"><s>%s</s></span></div>'
            '<h1 style="margin-top:70px;font-size:128px">%s</h1>'
            '<p class="sub" style="margin-top:auto;margin-bottom:40px">%s</p>'
            % (tx(d["kicker"]), tx(d["titulo"]), tx(d["riscado"]), tx(d["grande"]), tx(d["texto"])))


def s_postit(d):
    return ('<div class="k">%s</div><span class="m" style="font-size:96px;color:%s">%s</span>'
            '<h2 style="margin-top:30px">%s</h2>'
            '<div style="margin-top:auto;margin-bottom:50px" class="postit">%s</div>'
            % (tx(d["kicker"]), MAG, tx(d["mao"]), tx(d["titulo"]), tx(d["postit"])))


def s_ficha(d):
    linhas = "".join('<div class="lin"><span class="rot">%s</span><span class="val">%s</span></div>' % (tx(a), tx(b)) for a, b in d["campos"])
    return ('<div class="k">%s</div><h2 style="font-size:60px">%s</h2><div class="ficha" style="margin-top:30px">%s</div>'
            '<p class="sub" style="margin-top:auto;margin-bottom:34px;font-size:38px;font-weight:800;color:#15151a">%s</p>'
            % (tx(d["kicker"]), tx(d["titulo"]), linhas, tx(d["texto"])))


def s_frase(d):
    return ('<div class="k">%s</div><h2 style="font-size:72px">%s</h2>'
            '<span class="m" style="font-size:%dpx;margin-top:40px;color:%s">%s</span>'
            '<p class="sub" style="margin-top:auto;margin-bottom:40px;font-size:38px">%s</p>'
            % (tx(d["kicker"]), tx(d["titulo"]), d.get("tam_mao", 84), MAG, tx(d["mao"]), tx(d["texto"])))


def s_metodo(d):
    letras = "".join('<div style="display:flex;align-items:baseline;gap:22px;margin:-6px 0"><span style="font-size:190px;font-weight:900;letter-spacing:-.05em;line-height:1;color:%s">%s</span>'
                     '<span style="font-size:60px;font-weight:300;letter-spacing:-.03em">%s</span></div>' % (c, l, w)
                     for (l, w), c in zip(d["sigla"], [MAG, MAR, "#00b85c"]))
    return ('<div class="k">%s</div>%s<span class="m" style="font-size:58px;margin-top:auto;margin-bottom:12px">%s</span>'
            '<h2 style="font-size:56px;margin-bottom:34px">%s</h2>' % (tx(d["kicker"]), letras, tx(d["mao"]), tx(d["texto"])))


def s_print(d):
    return ('<div class="k">%s</div>'
            '<div style="position:relative;align-self:center;margin-top:10px;transform:rotate(-2.2deg)">'
            '<div class="fita" style="left:-40px;top:-18px;transform:rotate(-24deg)"></div><div class="fita" style="right:-40px;top:-14px;transform:rotate(20deg)"></div>'
            '<img src="%s" style="display:block;width:700px;border:14px solid #fff;box-shadow:0 22px 40px rgba(0,0,0,.25)"></div>'
            '<span class="m" style="font-size:72px;color:%s;margin-top:34px;transform:rotate(-2deg)">%s</span>'
            '<h2 style="margin-top:auto;margin-bottom:34px;font-size:54px">%s</h2>'
            % (tx(d["kicker"]), foto(d["img"]), MAG, tx(d["mao"]), tx(d["texto"])))


def s_cta(d):
    itens = "".join('<div class="chk"><b></b><span>%s</span></div>' % tx(i) for i in d["tarefa"])
    return ('<div class="k">%s</div>%s'
            '<div style="margin-top:auto;font-size:40px;font-weight:800">Comenta</div>'
            '<div style="font-size:128px;font-weight:900;letter-spacing:-.05em;line-height:.95"><span class="vd">%s</span></div>'
            '<p class="sub" style="margin-top:16px;font-size:32px">%s</p>'
            '<span class="m" style="font-size:48px;margin:18px 0 26px;color:%s">%s</span>'
            % (tx(d["kicker"]), itens, tx(d["palavra"]), tx(d["texto"]), MAG, tx(d["mao"])))


TIPOS = {"capa": s_capa, "lista": s_lista, "versus": s_versus, "postit": s_postit, "ficha": s_ficha,
         "frase": s_frase, "metodo": s_metodo, "print": s_print, "cta": s_cta}


def pagina(i, n, corpo):
    aneis = "".join("<i></i>" for _ in range(14))
    pe = ('<div class="pe"><span class="lg">%s</span><span class="ar">%s</span><span class="vira">%s</span></div>'
          % (LOGO, ARROBA, "vira a página →" if i < n else "pág. %02d de %02d" % (i, n)))
    return ('<div class="mesa"></div><div class="capa-c"></div><div class="folha">'
            '<div class="pgn">pág. %02d</div><div class="cont">%s</div></div><div class="espiral">%s</div>%s' % (i, corpo, aneis, pe))


def gerar(slug):
    global ARROBA
    pasta = os.path.join(RAIZ, "instagram", slug)
    dados = json.load(open(os.path.join(pasta, "slides.json"), encoding="utf-8"))
    ARROBA = dados.get("arroba", ARROBA)
    slides = dados["slides"]; n = len(slides)
    css = CSS % {"f1": fonte("Montserrat[wght].ttf"), "f2": fonte("Montserrat-Italic[wght].ttf"), "f3": fonte("Caveat[wght].ttf"),
                 "v": VERDE, "m": MAG, "t": TINTA}
    for f in os.listdir(pasta):
        if re.fullmatch(r"\d\d\.png", f):
            os.remove(os.path.join(pasta, f))
    doc = '<!doctype html><html><head><meta charset="utf-8"><style>%s</style></head><body>%s</body></html>'
    with sync_playwright() as p:
        nav = p.chromium.launch()
        pg = nav.new_page(viewport={"width": W, "height": H})
        for i, sl in enumerate(slides, 1):
            pg.set_content(doc % (css, pagina(i, n, TIPOS[sl["tipo"]](sl))))
            pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(250)
            pg.screenshot(path=os.path.join(pasta, "%02d.png" % i))
        nav.close()
    if dados.get("legenda"):
        open(os.path.join(pasta, "legenda.txt"), "w", encoding="utf-8").write(dados["legenda"])
    print(slug, n, "slides")


if __name__ == "__main__":
    gerar(sys.argv[1])
