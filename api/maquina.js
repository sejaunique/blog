// Acesso à Máquina de Indicação (/maquinadeindicacao/acesso/), vendido na Kiwify.
// POST ?signature=...  -> webhook da Kiwify. HMAC-SHA1 do corpo cru, com KIWIFY_TOKEN_MAQUINA.
//        order_approved + paid libera o e-mail do comprador; order_refunded e chargeback retiram.
// POST ?a=entrar {email} -> se o e-mail comprou, abre a sessão (cookie mi_sess, 1 ano, até 2 aparelhos).
// Produto: KIWIFY_PRODUTO_MAQUINA (id do produto) ou, sem ela, qualquer produto com "Máquina de Indicação" (ou Indicações) no nome.
// Token do webhook da Máquina de Indicação na Kiwify: KIWIFY_TOKEN_MAQUINA. Sem ele a compra não é registrada e o curso fica fechado (só o admin entra).
// Dados (Redis): mi:pedidos:<email> (pedidos pagos), mi:estorno:<pedido>, mi:sess:<token>, mi:aparelhos:<email>, mi:vendas, rl:mi:<ip>
const crypto = require('crypto');
const URL_DB = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const ANO = 31536000, APARELHOS = 2;
const EMAIL = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/;

async function redis(cmds) {
  const r = await fetch(URL_DB.replace(/\/$/, '') + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
  if (!r.ok) throw new Error('db ' + r.status);
  return (await r.json()).map(x => { if (x.error) throw new Error('db'); return x.result; });
}
function bruto(req) {
  return new Promise((ok, erro) => { const p = []; let n = 0; req.on('data', c => { n += c.length; if (n > 262144) { erro(new Error('grande')); req.destroy(); } else p.push(Buffer.from(c)); }); req.on('end', () => ok(Buffer.concat(p))); req.on('error', erro); });
}
const mail = s => String(s == null ? '' : s).trim().toLowerCase().slice(0, 160);

async function webhook(req, res, raw) {
  const seg = process.env.KIWIFY_TOKEN_MAQUINA;
  if (!seg) return res.status(503).json({ ok: false });
  const ass = Buffer.from(String((req.query || {}).signature || '')), esp = Buffer.from(crypto.createHmac('sha1', seg).update(raw).digest('hex'));
  if (ass.length !== esp.length || !crypto.timingSafeEqual(ass, esp)) { console.log('[maquina] assinatura não confere'); return res.status(401).json({ ok: false }); }
  let b; try { b = JSON.parse(raw.toString('utf8')); } catch (e) { return res.status(400).json({ ok: false }); }
  const o = b && b.order && typeof b.order === 'object' ? b.order : b || {};
  const ev = o.webhook_event_type || b.webhook_event_type, id = String(o.order_id || '').slice(0, 80);
  const pr = o.Product || o.product || {}, cl = o.Customer || o.customer || {};
  const pid = String(pr.product_id || pr.id || ''), nome = String(pr.product_name || pr.name || '');
  console.log('[maquina] aviso com assinatura certa:', String(ev).slice(0, 40), '|', nome.slice(0, 60), '|', id);
  const fixo = process.env.KIWIFY_PRODUTO_MAQUINA;
  if (!(fixo ? pid === fixo : /maquina de indica/i.test(nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '')))) return res.json({ ok: true, ignorado: 'produto' });
  if (!id) return res.status(422).json({ ok: false });
  if (ev === 'order_refunded' || ev === 'chargeback') {
    // o estorno fica marcado para um reenvio atrasado da compra não liberar de novo
    const [, dono] = await redis([['SET', 'mi:estorno:' + id, '1'], ['HGET', 'mi:vendas', id]]);
    const e = dono || mail(cl.email);
    if (e) await redis([['SREM', 'mi:pedidos:' + e, id]]);
    return res.json({ ok: true });
  }
  if (ev !== 'order_approved' || o.order_status !== 'paid') return res.json({ ok: true, ignorado: 'evento' });
  const e = mail(cl.email);
  if (!EMAIL.test(e)) { console.log('[maquina] compra sem e-mail', id); return res.status(422).json({ ok: false }); }
  const [est] = await redis([['EXISTS', 'mi:estorno:' + id]]);
  if (est) return res.json({ ok: true, ignorado: 'estornado' });
  await redis([['SADD', 'mi:pedidos:' + e, id], ['HSET', 'mi:vendas', id, e]]);
  return res.json({ ok: true });
}

async function entrar(req, res, raw) {
  let b = {}; try { b = JSON.parse(raw.toString('utf8') || '{}') || {}; } catch (e) {}
  if (b.site) return res.json({ ok: false }); // campo isca: robô
  const e = mail(b.email);
  if (!EMAIL.test(e)) return res.status(400).json({ ok: false, erro: 'Confira o e-mail. Parece que falta alguma parte.' });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || '-';
  const [n, , tem] = await redis([['INCR', 'rl:mi:' + ip], ['EXPIRE', 'rl:mi:' + ip, 3600], ['SCARD', 'mi:pedidos:' + e]]);
  if (n > 20) return res.status(429).json({ ok: false, erro: 'Muitas tentativas. Tente de novo em 1 hora.' });
  if (!tem) return res.status(404).json({ ok: false, erro: 'Não achei compra com este e-mail. Use o mesmo que você digitou na hora de pagar. Se comprou agora no Pix ou boleto, espere o pagamento ser aprovado.' });
  const t = crypto.randomBytes(24).toString('hex'), k = 'mi:aparelhos:' + e;
  const r = await redis([['SET', 'mi:sess:' + t, e, 'EX', ANO], ['LPUSH', k, t], ['LRANGE', k, APARELHOS, -1], ['LTRIM', k, 0, APARELHOS - 1]]);
  if ((r[2] || []).length) await redis([['DEL', ...r[2].map(x => 'mi:sess:' + x)]]); // o aparelho mais antigo sai
  res.setHeader('Set-Cookie', 'mi_sess=' + t + '; Path=/; Max-Age=' + ANO + '; HttpOnly; Secure; SameSite=Lax');
  return res.json({ ok: true });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  if (!URL_DB || !TOKEN) return res.status(500).json({ ok: false, erro: 'Não consegui entrar agora. Tente de novo em alguns minutos.' });
  try {
    const raw = await bruto(req);
    return (req.query || {}).a === 'entrar' ? await entrar(req, res, raw) : await webhook(req, res, raw);
  } catch (e) { console.log('[maquina]', e.message); return res.status(500).json({ ok: false, erro: 'Não consegui entrar agora. Tente de novo em alguns minutos.' }); }
};
module.exports.config = { api: { bodyParser: false } };
