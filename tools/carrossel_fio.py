#!/usr/bin/env python3
"""
Carrossel "Fio" — um fio verde de conexão atravessa todos os slides sem interrupção
(sai pela direita de um slide e entra pela esquerda do próximo, na mesma altura).
Na capa o fio começa num plugue solto; em cada elo ele faz um nó brilhante numerado;
no último slide o plugue entra na tomada e acende. Fundo marinho, Montserrat.
Criado para o post "Conexão não é carisma. É método." (os 5 elos do atendimento).

Uso:  python3 tools/carrossel_fio.py <slug>
Lê:   instagram/<slug>/slides.json  ("estilo": "fio")
Gera: instagram/<slug>/01.png ... (1080x1350), legenda.txt e, se houver "capa_blog",
      a capa 16:9 do post em blog/assets/<capa_blog>.

Tipos: capa, frase, elo, virada, cta
Campo opcional por slide: "y" = altura em que o fio sai pela direita (o próximo entra nela).
Marcações: ==verde==, --magenta--, //fino itálico//, **negrito**, ~~riscado~~
"""
import json, os, re, sys
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(__file__))
from carrossel_pressao import tx, fonte, RAIZ, W, H
from carrossel import foto
from marca import LOGO

ARROBA = "@soucarlosribeiro"
VERDE, MAG, NAVY = "#00e676", "#e0055e", "#2b3384"

CSS = """
@font-face{font-family:M;src:url("%(f1)s");font-weight:100 900}
@font-face{font-family:M;src:url("%(f2)s");font-weight:100 900;font-style:italic}
*{margin:0;padding:0;box-sizing:border-box}
body{width:%(w)dpx;height:%(h)dpx;overflow:hidden;font-family:M,sans-serif;color:#fff;background:#161b4a;position:relative}
.bg{position:absolute;inset:0;background:radial-gradient(900px 700px at 85%% -10%%,rgba(224,5,94,.22),transparent 60%%),radial-gradient(800px 700px at -10%% 110%%,rgba(0,230,118,.14),transparent 60%%),#161b4a}
.bg::after{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:54px 54px}
svg.fio{position:absolute;left:0;top:0;z-index:2;overflow:visible}
.c{position:absolute;left:84px;right:84px;top:118px;z-index:3}
.k{display:inline-flex;align-items:center;gap:12px;font-size:21px;font-weight:800;letter-spacing:.22em;text-transform:uppercase;color:%(v)s}
.k::before{content:"";width:34px;height:4px;border-radius:4px;background:%(v)s;box-shadow:0 0 14px %(v)s}
h1{font-size:126px;line-height:.94;letter-spacing:-.055em;font-weight:900;margin-top:34px}
h2{font-size:88px;line-height:1;letter-spacing:-.045em;font-weight:900;margin-top:28px}
h1 i,h2 i{font-weight:200}
.vd{color:%(v)s;text-shadow:0 0 30px rgba(0,230,118,.45)}
.mg{color:#ff3d8b}
s{text-decoration-color:%(m)s;text-decoration-thickness:8px;color:rgba(255,255,255,.55)}
p.t{font-size:39px;line-height:1.38;font-weight:500;color:rgba(255,255,255,.82);margin-top:30px;max-width:880px}
.num{position:absolute;right:56px;top:520px;font-size:400px;font-weight:900;letter-spacing:-.06em;line-height:1;color:transparent;-webkit-text-stroke:3px rgba(255,255,255,.16);z-index:1}
.fala{margin-top:34px;display:inline-block;max-width:860px;padding:26px 32px;border-radius:30px 30px 30px 8px;background:rgba(0,230,118,.12);border:2px solid rgba(0,230,118,.6);font-size:36px;line-height:1.35;font-weight:600}
.fala b{color:%(v)s}
.no{position:absolute;z-index:4;width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:50%%;background:#161b4a;border:6px solid %(v)s;box-shadow:0 0 0 10px rgba(0,230,118,.12),0 0 50px rgba(0,230,118,.7);display:flex;align-items:center;justify-content:center;font-size:44px;font-weight:900;color:%(v)s}
.rot{position:absolute;z-index:4;font-size:22px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.7)}
.pe{position:absolute;left:84px;right:84px;bottom:46px;z-index:5;display:flex;justify-content:space-between;align-items:center;font-size:22px;font-weight:700;color:rgba(255,255,255,.75)}
.pe .lg svg{height:26px;width:auto;color:#fff;display:block}
.pe .ar{color:%(v)s}
.foto{position:absolute;z-index:4;width:200px;height:200px;border-radius:50%%;background-size:cover;background-position:center 20%%;border:6px solid %(v)s;box-shadow:0 0 50px rgba(0,230,118,.5)}
"""


def fio_svg(w, pts, lig=None):
    """pts: lista de (x,y) por onde o fio passa, com curvas suaves (Catmull-Rom)."""
    d = "M%d %d" % pts[0]
    for i in range(len(pts) - 1):
        p0 = pts[max(i - 1, 0)]; p1 = pts[i]; p2 = pts[i + 1]; p3 = pts[min(i + 2, len(pts) - 1)]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += " C%.0f %.0f %.0f %.0f %d %d" % (c1 + c2 + p2)
    extra = lig or ""
    return ('<svg class="fio" width="%d" height="%d" viewBox="0 0 %d %d">'
            '<path d="%s" fill="none" stroke="rgba(0,230,118,.25)" stroke-width="34" stroke-linecap="round" filter="url(#bl)"/>'
            '<path d="%s" fill="none" stroke="%s" stroke-width="14" stroke-linecap="round"/>'
            '<path d="%s" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3" stroke-linecap="round" transform="translate(0,-3)"/>'
            '<defs><filter id="bl" x="-20%%" y="-20%%" width="140%%" height="140%%"><feGaussianBlur stdDeviation="10"/></filter></defs>%s</svg>'
            % (w, H, w, H, d, d, VERDE, d, extra))


def plugue(x, y, ang=0):
    """plugue com dois pinos apontando para a direita (ang em graus)."""
    return ('<g transform="translate(%d %d) rotate(%d)">'
            '<rect x="-20" y="-10" width="30" height="20" rx="4" fill="#0e6b3a"/>'
            '<rect x="6" y="-42" width="86" height="84" rx="20" fill="#f2f4ff"/>'
            '<rect x="6" y="-42" width="22" height="84" rx="10" fill="#c9cde6"/>'
            '<rect x="92" y="-26" width="44" height="12" rx="4" fill="#c9cde6"/>'
            '<rect x="92" y="14" width="44" height="12" rx="4" fill="#c9cde6"/></g>' % (x, y, ang))


def tomada(x, y, acesa=True):
    brilho = '<circle cx="0" cy="0" r="150" fill="rgba(0,230,118,.22)" filter="url(#bl)"/>' if acesa else ''
    return ('<g transform="translate(%d %d)">%s'
            '<rect x="-96" y="-96" width="192" height="192" rx="44" fill="#f2f4ff"/>'
            '<rect x="-70" y="-70" width="140" height="140" rx="70" fill="#dfe2f4"/>'
            '<circle cx="0" cy="-26" r="9" fill="#161b4a"/><circle cx="0" cy="26" r="9" fill="#161b4a"/></g>' % (x, y, brilho))


def moldura(i, n):
    return ('<div class="pe"><span class="lg">%s</span><span>%s</span><span class="ar">%s</span></div>'
            % (LOGO, ARROBA, "Arraste →" if i < n else "%02d / %02d" % (i, n)))


def s_capa(d, yin, yout):
    pts = [(170, 1060), (420, 1000), (700, 1110), (1090, yout)]
    svg = fio_svg(W, pts, plugue(170, 1060, 180))
    return svg + ('<div class="c"><div class="k">%s</div><h1>%s</h1><p class="t">%s</p></div>'
                  '<div class="rot" style="left:84px;top:1150px">%s</div>'
                  % (tx(d["kicker"]), tx(d["titulo"]), tx(d["texto"]), tx(d.get("rotulo", "desconectado"))))


def s_frase(d, yin, yout):
    pts = [(-10, yin), (300, yin + 60), (650, 1150), (1090, yout)]
    return fio_svg(W, pts) + ('<div class="c"><div class="k">%s</div><h2 style="font-size:96px">%s</h2><p class="t">%s</p></div>'
                              % (tx(d["kicker"]), tx(d["titulo"]), tx(d["texto"])))


def s_elo(d, yin, yout):
    nx, ny = d.get("no", [560, 1090])
    pts = [(-10, yin), (nx - 300, ny + 40), (nx, ny), (nx + 300, ny - 40), (1090, yout)]
    fala = '<div class="fala">%s</div>' % tx(d["fala"]) if d.get("fala") else ""
    return (fio_svg(W, pts) + '<div class="num">%s</div>' % d["n"] +
            '<div class="no" style="left:%dpx;top:%dpx">%s</div>' % (nx, ny, d["n"]) +
            '<div class="rot" style="left:%dpx;top:%dpx">%s</div>' % (nx + 80, ny + 46, tx(d["rotulo"])) +
            '<div class="c"><div class="k">%s</div><h2>%s</h2><p class="t" style="font-size:37px">%s</p>%s</div>'
            % (tx(d["kicker"]), tx(d["titulo"]), tx(d["texto"]), fala))


def s_virada(d, yin, yout):
    pts = [(-10, yin), (260, 1180), (540, 1020), (820, 1180), (1090, yout)]
    return fio_svg(W, pts) + ('<div class="c" style="top:220px"><div class="k">%s</div><h1 style="font-size:112px">%s</h1><p class="t">%s</p></div>'
                              % (tx(d["kicker"]), tx(d["titulo"]), tx(d["texto"])))


def s_cta(d, yin, yout):
    tx_, ty = 900, 1040
    pts = [(-10, yin), (250, yin + 30), (520, ty + 10), (tx_ - 230, ty)]
    svg = fio_svg(W, pts, tomada(tx_, ty) + plugue(tx_ - 230, ty, 0))
    ft = ('<div class="foto" style="left:84px;top:960px;background-image:url(%s)"></div>' % foto(d["foto"])) if d.get("foto") else ""
    return svg + ft + ('<div class="c"><div class="k">%s</div>'
                       '<div style="font-size:44px;font-weight:800;margin-top:40px">Comenta</div>'
                       '<div style="font-size:150px;font-weight:900;letter-spacing:-.06em;line-height:.95" class="vd">%s</div>'
                       '<p class="t" style="margin-top:26px">%s</p>'
                       '<p class="t" style="font-size:28px;margin-top:20px;color:rgba(255,255,255,.6)">%s</p></div>'
                       '<div class="rot" style="left:%dpx;top:%dpx;color:%s">conectado</div>'
                       % (tx(d["kicker"]), tx(d["palavra"]), tx(d["texto"]), tx(d.get("nota", "")), tx_ - 80, ty + 120, VERDE))


TIPOS = {"capa": s_capa, "frase": s_frase, "elo": s_elo, "virada": s_virada, "cta": s_cta}

CAPA_BLOG = """<div class="bg"></div>%s
<div class="c" style="left:96px;top:120px;right:auto;width:900px"><div class="k">%s</div><h1 style="font-size:104px">%s</h1><p class="t" style="font-size:32px">%s</p></div>
<div class="pe" style="left:96px;right:96px"><span class="lg">%s</span><span>sejaunique.com/blog</span></div>"""


def gerar(slug):
    global ARROBA
    pasta = os.path.join(RAIZ, "instagram", slug)
    dados = json.load(open(os.path.join(pasta, "slides.json"), encoding="utf-8"))
    ARROBA = dados.get("arroba", ARROBA)
    slides = dados["slides"]; n = len(slides)
    padrao = [1130, 1060, 1120, 1050, 1140, 1070, 1120, 1080, 1100, 1060]
    ys = [sl.get("y", padrao[k % len(padrao)]) for k, sl in enumerate(slides)]
    for f in os.listdir(pasta):
        if re.fullmatch(r"\d\d\.png", f):
            os.remove(os.path.join(pasta, f))
    doc = '<!doctype html><html><head><meta charset="utf-8"><style>%s</style></head><body>%s</body></html>'
    fs = {"f1": fonte("Montserrat[wght].ttf"), "f2": fonte("Montserrat-Italic[wght].ttf"), "v": VERDE, "m": MAG}
    with sync_playwright() as p:
        nav = p.chromium.launch()
        pg = nav.new_page(viewport={"width": W, "height": H})
        css = CSS % dict(fs, w=W, h=H)
        for i, sl in enumerate(slides, 1):
            yin = ys[i - 2] if i > 1 else 1060
            corpo = '<div class="bg"></div>' + TIPOS[sl["tipo"]](sl, yin, ys[i - 1]) + moldura(i, n)
            pg.set_content(doc % (css, corpo))
            pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(250)
            pg.screenshot(path=os.path.join(pasta, "%02d.png" % i))
        cb = dados.get("capa_blog")
        if cb:
            pg.set_viewport_size({"width": 1600, "height": 900})
            c0 = slides[0]
            fio = fio_svg(1600, [(-10, 760), (400, 820), (800, 700), (1160, 640)], tomada(1440, 640) + plugue(1160, 640, 0)).replace(
                'height="%d" viewBox="0 0 1600 %d"' % (H, H), 'height="900" viewBox="0 0 1600 900"')
            pg.set_content(doc % (CSS % dict(fs, w=1600, h=900), CAPA_BLOG % (fio, tx(c0["kicker"]), tx(c0["titulo"]), tx(c0["texto"]), LOGO)))
            pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(250)
            pg.screenshot(path=os.path.join(RAIZ, "blog", cb), type="jpeg", quality=88)
        nav.close()
    if dados.get("legenda"):
        open(os.path.join(pasta, "legenda.txt"), "w", encoding="utf-8").write(dados["legenda"])
    print(slug, n, "slides")


if __name__ == "__main__":
    gerar(sys.argv[1])
