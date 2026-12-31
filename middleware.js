// Fecha as páginas de cliente (/clientes/<empresa>/<pagina>/) para quem não está logado na área do cliente.
// Passam: quem é da empresa, o Carlos (admin) e qualquer pessoa se a página foi marcada como pública.
// Robôs de prévia de link (WhatsApp, Instagram, LinkedIn...) recebem só título, descrição e capa,
// para o link compartilhado mostrar a thumbnail mesmo com a página fechada.
// A sessão é o cookie ua_sess, criado por /api/area e guardado no Redis (area:sess:<token>).

// /aulas/<aula>/: videoaulas da Unique para vários clientes. Abre para qualquer pessoa logada na área (de qualquer empresa) e para o admin.
export const config = { matcher: ['/clientes/:path*', '/aulas/:path*', '/calculadora-da-cadeira/:path*', '/calculadorabatemeta/acesso/:path*', '/maquinadeindicacao/acesso/:path*', '/pilarescomerciais/acesso/:path*'] };

const URL_DB = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const ROBO = /whatsapp|facebookexternalhit|facebot|meta-externalagent|instagram|linkedinbot|twitterbot|slackbot|telegrambot|discordbot|skypeuripreview|pinterest|embedly|google-pagerenderer|applebot|iframely|vkshare|redditbot/i;

// Páginas de cliente públicas por padrão (marcadas com publico: true em api/_area/catalogo.js). Formato: '<empresa>/<pagina>'.
const PUBLICAS_FIXAS = new Set(['alfaiatariadeuniformes/analise-atendimento']);

const segue = () => new Response(null, { headers: { 'x-middleware-next': '1' } });
const vai = (url, destino) => new Response(null, { status: 302, headers: { Location: new URL(destino, url).toString(), 'Cache-Control': 'no-store' } });
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function cookie(req, nome) {
  const c = req.headers.get('cookie') || '';
  const m = c.match(new RegExp('(?:^|;\\s*)' + nome + '=([^;]+)'));
  return m ? decodeURIComponent(m[1]) : '';
}

async function redis(cmds) {
  const r = await fetch(URL_DB.replace(/\/$/, '') + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds)
  });
  return (await r.json()).map(x => x.result);
}

async function previa(req, slug, pasta, volta) {
  const u = new URL(req.url);
  let m = null;
  try {
    const r = await fetch(u.origin + '/api/area?a=og&e=' + slug + '&p=' + encodeURIComponent(pasta));
    if (r.ok) m = await r.json();
  } catch (e) { m = null; }
  const titulo = m ? m.titulo + ' · ' + m.empresa : 'Área do cliente · Unique';
  const desc = m ? (m.descricao || 'Conteúdo exclusivo da consultoria Unique.') : 'Conteúdo exclusivo da consultoria Unique.';
  const capa = m ? m.capa : u.origin + '/assets/og-site.jpg';
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<title>${esc(titulo)}</title><meta name="description" content="${esc(desc)}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Unique Consultoria">
<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(u.origin + u.pathname)}"><meta property="og:image" content="${esc(capa)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(titulo)}">
<meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(capa)}">
<meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${esc(volta)}">
</head><body></body></html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
}

async function aula(req, url) {
  const volta = '/area/?volta=' + encodeURIComponent(url.pathname);
  if (ROBO.test(req.headers.get('user-agent') || '')) return segue(); // prévia do link: a página já tem título, descrição e capa
  if (!URL_DB || !TOKEN) return vai(req.url, volta);
  const t = cookie(req, 'ua_sess');
  if (!/^[a-f0-9]{48}$/.test(t)) return vai(req.url, volta);
  try {
    const [sv] = await redis([['GET', 'area:sess:' + t]]);
    if (sv) return segue();
  } catch (e) {}
  return vai(req.url, volta);
}

// /calculadora-da-cadeira/: produto vendido na Kiwify. Abre para quem comprou (cookie cad_sess, criado por /api/cadeira) e para o admin.
// Enquanto KIWIFY_WEBHOOK_TOKEN não estiver configurada, a página fica aberta.
async function cadeira(req, url) {
  const entrar = '/calculadora-da-cadeira/entrar/';
  if (!process.env.KIWIFY_WEBHOOK_TOKEN || url.pathname.startsWith('/calculadora-da-cadeira/entrar')) return segue();
  const c = cookie(req, 'cad_sess'), t = cookie(req, 'ua_sess'), ok = x => /^[a-f0-9]{48}$/.test(x);
  if (!URL_DB || !TOKEN || (!ok(c) && !ok(t))) return vai(req.url, entrar);
  try {
    const [email, sv] = await redis([['GET', 'cad:sess:' + (ok(c) ? c : '-')], ['GET', 'area:sess:' + (ok(t) ? t : '-')]]);
    if (sv && JSON.parse(sv).admin) return segue();
    if (email) { const [n] = await redis([['SCARD', 'cad:pedidos:' + email]]); if (n > 0) return segue(); }
  } catch (e) {}
  return vai(req.url, entrar);
}

// /calculadorabatemeta/acesso/: Bate Meta, vendido na Kiwify. Abre para quem comprou (cookie bm_sess, criado por /api/batemeta,
// até 2 aparelhos por compra) e para o admin.
async function batemeta(req, url) {
  const entrar = '/calculadorabatemeta/entrar/';
  const c = cookie(req, 'bm_sess'), t = cookie(req, 'ua_sess'), ok = x => /^[a-f0-9]{48}$/.test(x);
  if (!URL_DB || !TOKEN || (!ok(c) && !ok(t))) return vai(req.url, entrar);
  try {
    const [email, sv] = await redis([['GET', 'bm:sess:' + (ok(c) ? c : '-')], ['GET', 'area:sess:' + (ok(t) ? t : '-')]]);
    if (sv && JSON.parse(sv).admin) return segue();
    if (email) { const [n] = await redis([['SCARD', 'bm:pedidos:' + email]]); if (n > 0) return segue(); }
  } catch (e) {}
  return vai(req.url, entrar);
}

// /maquinadeindicacao/acesso/: Máquina de Indicação, vendida na Kiwify. Abre para quem comprou (cookie mi_sess, criado por /api/maquina,
// até 2 aparelhos por compra) e para o admin.
async function maquina(req, url) {
  const entrar = '/maquinadeindicacao/entrar/';
  const c = cookie(req, 'mi_sess'), t = cookie(req, 'ua_sess'), ok = x => /^[a-f0-9]{48}$/.test(x);
  if (!URL_DB || !TOKEN || (!ok(c) && !ok(t))) return vai(req.url, entrar);
  try {
    const [email, sv] = await redis([['GET', 'mi:sess:' + (ok(c) ? c : '-')], ['GET', 'area:sess:' + (ok(t) ? t : '-')]]);
    if (sv && JSON.parse(sv).admin) return segue();
    if (email) { const [n] = await redis([['SCARD', 'mi:pedidos:' + email]]); if (n > 0) return segue(); }
  } catch (e) {}
  return vai(req.url, entrar);
}

// /pilarescomerciais/acesso/: Os 04 Pilares Comerciais, vendido na Kiwify. Abre para quem comprou (cookie pc_sess, criado por /api/pilares,
// até 2 aparelhos por compra) e para o admin.
async function pilares(req, url) {
  const entrar = '/pilarescomerciais/entrar/';
  const c = cookie(req, 'pc_sess'), t = cookie(req, 'ua_sess'), ok = x => /^[a-f0-9]{48}$/.test(x);
  if (!URL_DB || !TOKEN || (!ok(c) && !ok(t))) return vai(req.url, entrar);
  try {
    const [email, sv] = await redis([['GET', 'pc:sess:' + (ok(c) ? c : '-')], ['GET', 'area:sess:' + (ok(t) ? t : '-')]]);
    if (sv && JSON.parse(sv).admin) return segue();
    if (email) { const [n] = await redis([['SCARD', 'pc:pedidos:' + email]]); if (n > 0) return segue(); }
  } catch (e) {}
  return vai(req.url, entrar);
}

export default async function middleware(req) {
  const url = new URL(req.url);
  if (url.pathname.startsWith('/calculadora-da-cadeira')) return cadeira(req, url);
  if (url.pathname.startsWith('/calculadorabatemeta/acesso')) return batemeta(req, url);
  if (url.pathname.startsWith('/maquinadeindicacao/acesso')) return maquina(req, url);
  if (url.pathname.startsWith('/pilarescomerciais/acesso')) return pilares(req, url);
  if (url.pathname.startsWith('/aulas')) return aula(req, url);
  const partes = url.pathname.split('/');
  const slug = (partes[2] || '').toLowerCase();
  const pasta = (partes[3] || '').toLowerCase();
  const volta = '/area/?volta=' + encodeURIComponent(url.pathname);
  if (!slug) return vai(req.url, '/area/');
  if (pasta && PUBLICAS_FIXAS.has(slug + '/' + pasta)) return segue();
  if (!URL_DB || !TOKEN) return vai(req.url, volta);

  const t = cookie(req, 'ua_sess');
  const temSessao = /^[a-f0-9]{48}$/.test(t);
  let s = null, publico = false, restrito = '';
  try {
    const [sv, pv, rv] = await redis([
      ['GET', 'area:sess:' + (temSessao ? t : '-')],
      ['HGET', 'area:publico:' + slug, pasta || '-'],
      ['HGET', 'area:restrito:' + slug, pasta || '-']
    ]);
    s = sv ? JSON.parse(sv) : null;
    publico = pv === '1';
    restrito = rv || '';
    // página restrita a gestores ou ADMs da empresa: confere o papel da pessoa logada
    if (!publico && restrito && s && !s.admin && s.slug === slug) {
      const [uv] = await redis([['GET', 'area:user:' + slug + ':' + s.email]]);
      const u = uv ? JSON.parse(uv) : {};
      const papel = ['adm', 'gestor', 'usuario'].indexOf(u.papel) >= 0 ? u.papel : 'adm';
      const nivel = { usuario: 0, gestor: 1, adm: 2 }[papel], precisa = restrito === 'adm' ? 2 : 1;
      if (nivel < precisa) return vai(req.url, '/area/painel/?negado=1');
    }
  } catch (e) { s = null; }

  if (publico) return segue();
  if (s && (s.admin || s.slug === slug)) return segue();
  if (pasta && ROBO.test(req.headers.get('user-agent') || '')) return previa(req, slug, pasta, volta);
  if (s) return vai(req.url, '/area/painel/?negado=1');
  return vai(req.url, volta);
}
