// Robô das iscas do Instagram (substitui o ManyChat).
// Alguém comenta ou manda no direct uma palavra-chave da planilha "Iscas · Palavras-chave do Instagram"
// e recebe: resposta pública no comentário + direct com botão para a página da isca (cadastro em /api/material).
//
// App da Meta: "Unique Iscas" (1158093800159860), produto Instagram com login do Instagram.
// Variáveis no Vercel:
//   IG_TOKEN         token da conta do Instagram (gerado no painel do app, em "Configuração da API com login do Instagram")
//   IG_VERIFY_TOKEN  texto combinado com a Meta na assinatura do webhook
//   IG_APP_SECRET    (opcional) chave secreta do app do Instagram, para conferir a assinatura de cada aviso
//
// Rotas:
//   GET  /api/instagram?hub.mode=subscribe...   verificação do webhook pela Meta
//   GET  /api/instagram?a=assinar&k=<IG_VERIFY_TOKEN>  liga a conta do Instagram ao app (comments e messages)
//   POST /api/instagram                          avisos da Meta (comentários e mensagens)
//
// Iscas: lidas da planilha publicada (CSV), com cópia de segurança do PRESSÃO abaixo.
// Redis: ig:feito:<id> (não responder duas vezes), ig:log (últimos 200 disparos).

const crypto = require('crypto');
const URL_DB = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN_DB = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const TK = () => String(process.env.IG_TOKEN || '').trim().replace(/^["']|["']$/g, '');
// token do login do Instagram (IGAA...) usa graph.instagram.com; token do login do Facebook/usuário do sistema (EAA...) usa graph.facebook.com
const IG = () => (/^IG/.test(TK()) ? 'https://graph.instagram.com' : 'https://graph.facebook.com') + '/v24.0';
const CONTA = () => process.env.IG_ID || '17841400491820160'; // @soucarlosribeiro
const PLANILHA = 'https://docs.google.com/spreadsheets/d/1CIt8HtjW8oTE1cxJTTsbDilYH3Zj5StF4uYSBc419Hs/gviz/tq?tqx=out:csv&sheet=Iscas';

// cópia das 10 iscas da planilha: vale quando a planilha não pode ser lida (ex.: não está pública)
const RESERVA = [
{ palavras: ["pressão", "pressao"], link: "https://sejaunique.com/pressao/", direct: "Aqui estão as 13 mecânicas para nunca mais deixar venda frouxa 👇 Mensagens prontas, gerador de follow-up com data e a cadência até o prazo.", botao: "Quero as 13 mecânicas", publica: 'Te mandei no direct! 📩', tag: "Pressão" },
{ palavras: ["orçamento", "orcamento"], link: "https://sejaunique.com/orcamentos-parados/", direct: "O manual para fechar os orçamentos parados do mês 👇", botao: "Quero o manual", publica: 'Te mandei no direct! 📩', tag: "Orçamentos parados" },
{ palavras: ["rota"], link: "https://sejaunique.com/rota-do-atendimento/", direct: "O kit do vendedor com a rota do atendimento 👇", botao: "Quero o kit", publica: 'Te mandei no direct! 📩', tag: "Rota do Atendimento" },
{ palavras: ["estoque"], link: "https://sejaunique.com/estoque-parado/", direct: "As estratégias para girar o estoque parado 👇", botao: "Quero as estratégias", publica: 'Te mandei no direct! 📩', tag: "Estoque parado" },
{ palavras: ["ote", "comissão", "comissao"], link: "https://sejaunique.com/comissao-ote/", direct: "A calculadora de OTE e bônus de comportamento 👇", botao: "Quero a calculadora", publica: 'Te mandei no direct! 📩', tag: "Comissão OTE" },
{ palavras: ["icp"], link: "https://sejaunique.com/icp/", direct: "A tarefa para definir o seu ICP (e o ICP do lixo) 👇", botao: "Quero a tarefa", publica: 'Te mandei no direct! 📩', tag: "ICP" },
{ palavras: ["atleta"], link: "https://sejaunique.com/comercial-atleta/", direct: "O material de apoio do Comercial Atleta 👇", botao: "Quero o material", publica: 'Te mandei no direct! 📩', tag: "Comercial Atleta" },
{ palavras: ["black", "black friday"], link: "https://sejaunique.com/black-zona/", direct: "As ações de Black Friday por segmento 👇", botao: "Quero as ações", publica: 'Te mandei no direct! 📩', tag: "Black Zona" },
{ palavras: ["conexão", "conexao"], link: "https://sejaunique.com/kit-conexao/", direct: "Aqui está o Kit de Conexão 👇 7 ferramentas para você e o seu time se conectarem com o lead e o cliente: termômetro, roteiro dos primeiros 30 segundos, gerador de elogio, espelho da escuta, agradecimentos e antecipador. R$ 27,90, acesso na hora.", botao: "Ver o Kit de Conexão", publica: 'Te mandei no direct! 📩', tag: "Kit de Conexão" },
{ palavras: ["mesa"], link: "https://sejaunique.com/mesa-aberta/", direct: "Aqui está o Kit de Network para transformar contato em indicação 👇 Raio-x da sua rede, quanto vale uma indicação, mapa das 30 pessoas-chave e o gerador de pedido.", botao: "Quero o kit de network", publica: 'Te mandei no direct! 📩', tag: "Network" },
{ palavras: ["material de apoio", "materialdeapoio"], link: "https://sejaunique.com/material-de-apoio/", direct: "Aqui está a ferramenta Material de apoio que vende 👇 Os 18 materiais que fazem o cliente entender, confiar e comprar, com o roteiro de cada vídeo.", botao: "Quero a ferramenta", publica: 'Te mandei no direct! 📩', tag: "Material de apoio" },
{ palavras: ["ia catálogo", "ia catalogo", "catálogo ia", "catalogo ia"], link: "https://sejaunique.com/catalogo-com-ia/", direct: "Aqui está o manual Catálogo com IA 👇 Qual IA usar, a foto base no celular e prompts prontos de foto e vídeo para o Gemini, o ChatGPT e a Meta AI.", botao: "Quero o manual", publica: 'Te mandei no direct! 📩', tag: "Catálogo com IA" },
{ palavras: ["catálogo", "catalogo"], link: "https://sejaunique.com/catalogo-que-vende/", direct: "Aqui está a ferramenta Catálogo que vende 👇 O que fotografar e gravar, a lista de fotos do seu mix, a estrutura página a página, a ficha do produto e o case que fecha venda.", botao: "Quero a ferramenta", publica: 'Te mandei no direct! 📩', tag: "Catálogo" },
{ palavras: ["prospectar", "prospecção", "prospeccao"], link: "https://sejaunique.com/quatro-rodas/", direct: "Aqui está o treinamento As 4 Rodas do Comercial 👇 Prospecção multicanal, carteira G1 a G4, nutrição, recuperação, raio-x das rodas e o plano de 30 dias.", botao: "Quero o treinamento", publica: 'Te mandei no direct! 📩', tag: "4 Rodas do Comercial" },
{ palavras: ["vitrine"], link: "https://sejaunique.com/diagnostico/", direct: "Aqui está o diagnóstico comercial 👇 Leva de 10 a 15 minutos e no final você recebe um relatório com o score do seu comercial, os gargalos e o plano de ação.", botao: "Fazer o diagnóstico", publica: 'Te mandei no direct! 📩', tag: "Diagnóstico" },
{ palavras: ["feliz natal", "feliznatal"], soComentario: true, link: "https://sejaunique.com/doa-a-quem-doer/", direct: "Feliz Natal! 🎄 Aqui está o e-book Doa a Quem Doer, em quadrinhos, com um autodiagnóstico no final 👇", botao: "Quero o e-book", publica: 'Te mandei no direct! 📩', tag: "Doa a Quem Doer" },
{ palavras: ["claude"], link: "https://sejaunique.com/claude-na-empresa/", direct: "Aqui está o tutorial Claude na Empresa 👇 Criar a conta, instalar no Chrome, ensinar a IA sobre a sua empresa, gerador de proposta e 14 prompts prontos para o comercial.", botao: "Quero o tutorial", publica: 'Te mandei no direct! 📩', tag: "Inteligência Artificial" }
];

// iscas de produto pago: valem sempre, com ou sem a planilha, e não passam pelo portão "precisa me seguir"
const FIXAS = [
{ palavras: ["calcula", "calcular", "calculadora"], soComentario: true, semPortao: true, link: "https://sejaunique.com/oprecodovendedor/?utm_source=instagram&utm_medium=direct&utm_campaign=calcula", direct: "Seu vendedor custa quanto pra você? Se pensou só no salário, a conta está errada. 👇\n\nO Preço do Vendedor mostra o custo real de cada um e quanto ele precisa vender para se pagar. R$ 97, com 7 dias de garantia.", botao: "Fazer a minha conta", publica: 'Te mandei no direct! 📩', tag: "O Preço do Vendedor" }
];

async function redis(cmds) {
  if (!URL_DB || !TOKEN_DB) return [];
  const r = await fetch(URL_DB.replace(/\/$/, '') + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN_DB, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
  if (!r.ok) throw new Error('db ' + r.status);
  return (await r.json()).map(x => x.result);
}

// tira acento e caixa: "Pressão!" -> "pressao!"
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

function csv(txt) {
  const linhas = []; let lin = [], cel = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) { if (c === '"') { if (txt[i + 1] === '"') { cel += '"'; i++; } else q = false; } else cel += c; }
    else if (c === '"') q = true;
    else if (c === ',') { lin.push(cel); cel = ''; }
    else if (c === '\n') { lin.push(cel); linhas.push(lin); lin = []; cel = ''; }
    else if (c !== '\r') cel += c;
  }
  if (cel || lin.length) { lin.push(cel); linhas.push(lin); }
  return linhas;
}

let cache = { em: 0, iscas: null };
async function iscas() {
  if (cache.iscas && Date.now() - cache.em < 120000) return cache.iscas;
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 4000);
    const r = await fetch(PLANILHA, { signal: ctl.signal }); clearTimeout(t);
    const txt = r.ok ? await r.text() : '';
    const [cab, ...linhas] = csv(txt);
    if (!cab || !/ativa/i.test(cab[0] || '')) throw new Error('planilha fechada');
    const col = n => cab.findIndex(h => norm(h).startsWith(norm(n)));
    const C = { ativa: col('Ativa'), chave: col('Palavra-chave'), var: col('Varia'), link: col('Link'), direct: col('Mensagem'), botao: col('Texto do bot'), publica: col('Resposta p'), tag: col('Etiqueta') };
    const lista = linhas.filter(l => norm(l[C.ativa]) === 'sim' && l[C.link]).map(l => ({
      palavras: [...new Set([l[C.chave], ...String(l[C.var] || '').split(',')].map(norm).filter(Boolean))],
      link: l[C.link].trim(), direct: (l[C.direct] || '').trim(), botao: (l[C.botao] || 'Quero').trim().slice(0, 20),
      publica: (l[C.publica] || '').trim(), tag: (l[C.tag] || '').trim()
    }));
    cache = { em: Date.now(), iscas: [...FIXAS, ...(lista.length ? lista : RESERVA)] };
  } catch (e) { cache = { em: Date.now(), iscas: cache.iscas || [...FIXAS, ...RESERVA] }; }
  return cache.iscas;
}

// a palavra-chave precisa aparecer como palavra inteira no texto
function acha(lista, texto) {
  const t = ' ' + norm(texto).replace(/[^a-z0-9]+/g, ' ') + ' ';
  return lista.find(i => i.palavras.some(p => t.includes(' ' + p.replace(/[^a-z0-9]+/g, ' ').trim() + ' ')));
}

async function ig(caminho, corpo) {
  const r = await fetch(IG() + caminho, { method: 'POST', headers: { Authorization: 'Bearer ' + TK(), 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  const j = await r.json().catch(() => ({}));
  return r.ok ? { ok: true, j } : { ok: false, erro: (j.error && j.error.message) || ('http ' + r.status) };
}

// direct com botão; se a Meta recusar o botão, manda texto com o link
async function manda(conta, recipient, isca) {
  const AVISO = '📱 Abra pelo celular: o botão com o link só aparece no app do Instagram.';
  let texto = (isca.direct || 'Aqui está 👇').slice(0, 520);
  if (!/celular/i.test(texto)) texto += '\n\n' + AVISO;
  const b = await ig('/' + conta + '/messages', { recipient, message: { attachment: { type: 'template', payload: { template_type: 'button', text: texto, buttons: [{ type: 'web_url', url: isca.link, title: isca.botao }] } } } });
  if (b.ok) return b;
  const t = await ig('/' + conta + '/messages', { recipient, message: { text: texto + '\n\n' + isca.link } });
  return t.ok ? { ok: true, aviso: 'sem botão: ' + b.erro } : { ok: false, erro: b.erro + ' | ' + t.erro };
}

// ---------- portão "precisa me seguir" ----------
const PERFIL = () => process.env.IG_PERFIL || 'soucarlosribeiro';
async function segue(igsid) {
  if (!igsid) return null;
  try {
    const r = await fetch(IG() + '/' + igsid + '?fields=is_user_follow_business&access_token=' + encodeURIComponent(TK())).then(x => x.json());
    return typeof r.is_user_follow_business === 'boolean' ? r.is_user_follow_business : null;
  } catch (e) { return null; }
}
async function portao(conta, recipient, isca, deNovo) {
  const texto = deNovo
    ? 'Ainda não apareceu que você me segue 🤔\n\nSegue o @' + PERFIL() + ' e toca de novo em "Já sigo" que o link chega na hora.'
    : 'Esse material é exclusivo para quem me segue 🔒\n\n1. Segue o @' + PERFIL() + '\n2. Toca em "Já sigo" aqui embaixo\n\nE o link de "' + (isca.tag || 'material') + '" chega na hora 👇';
  const qr = [{ content_type: 'text', title: 'Já sigo ✅', payload: 'SEGUE|' + isca.tag }];
  const r = await ig('/' + conta + '/messages', { recipient, message: { text: texto, quick_replies: qr } });
  if (r.ok) return r;
  return ig('/' + conta + '/messages', { recipient, message: { text: texto + '\n\n(Responda "SIGO" depois de seguir.)' } });
}
// ---------- boas-vindas para quem acabou de seguir + oferta do diagnóstico ----------
const DIAG = { tag: 'Diagnóstico', link: 'https://sejaunique.com/diagnostico/', botao: 'Fazer o diagnóstico',
  direct: 'Show! O diagnóstico leva de 10 a 15 minutos e no final você recebe um relatório com o score do seu comercial, os gargalos e o plano de ação 👇' };
async function boasVindas(conta, igsid) {
  try { const [r] = await redis([['SET', 'ig:bv:' + igsid, '1', 'NX', 'EX', 60 * 60 * 24 * 365]]); if (r !== undefined && r !== 'OK') return; } catch (e) {}
  const texto = 'Obrigado por me seguir! 🙌 Espero que meus quadradinhos possam somar na sua empresa e na sua carreira.\n\nE quero aproveitar para entender como está o seu comercial. Podemos fazer um diagnóstico do seu negócio?';
  await ig('/' + conta + '/messages', { recipient: { id: igsid }, message: { text: texto, quick_replies: [
    { content_type: 'text', title: 'Quero o diagnóstico', payload: 'DIAG|SIM' },
    { content_type: 'text', title: 'Agora não', payload: 'DIAG|NAO' }] } });
  try { await redis([['SET', 'ig:diagpend:' + igsid, '1', 'EX', 60 * 60 * 24 * 7]]); } catch (e) {}
  await registra({ tipo: 'boas-vindas' });
}
async function respostaDiag(conta, igsid, msg) {
  const pl = String((msg.quick_reply && msg.quick_reply.payload) || '');
  let pend = null; try { [pend] = await redis([['GET', 'ig:diagpend:' + igsid]]); } catch (e) {}
  if (!pl.startsWith('DIAG|') && !pend) return false;
  const t = norm(msg.text);
  const sim = pl === 'DIAG|SIM' || (!pl && /^(sim|s|quero|pode|bora|claro|vamos|ok|podemos|com certeza)\b/.test(t));
  const nao = pl === 'DIAG|NAO' || (!pl && /^(nao|agora nao|depois)\b/.test(t));
  if (!sim && !nao) return false;
  try { await redis([['DEL', 'ig:diagpend:' + igsid]]); } catch (e) {}
  if (sim) await manda(conta, { id: igsid }, DIAG);
  else await ig('/' + conta + '/messages', { recipient: { id: igsid }, message: { text: 'Tranquilo! Quando quiser, é só mandar DIAGNÓSTICO aqui que eu te envio o link 😉' } });
  await registra({ tipo: 'diagnostico', resposta: sim ? 'sim' : 'nao' });
  return true;
}

async function guardaPendente(igsid, tag) {
  if (igsid) try { await redis([['SET', 'ig:pend:' + igsid, tag, 'EX', 60 * 60 * 24 * 7]]); } catch (e) {}
}

async function registra(x) {
  console.log('[ig]', JSON.stringify(x));
  try { await redis([['LPUSH', 'ig:log', JSON.stringify({ ...x, em: new Date().toISOString() })], ['LTRIM', 'ig:log', 0, 199], ['EXPIRE', 'ig:log', 60 * 60 * 24 * 30]]); } catch (e) {}
}

async function primeiraVez(id) {
  if (!URL_DB || !TOKEN_DB) return true;
  try { const [r] = await redis([['SET', 'ig:feito:' + id, '1', 'NX', 'EX', 60 * 60 * 24 * 30]]); return r === 'OK'; }
  catch (e) { return true; }
}

async function comentario(contaId, v) {
  if (!v || !v.id || !v.text) return;
  if (v.from && String(v.from.id) === String(contaId)) return; // a própria conta
  if (v.parent_id) return; // resposta dentro de outro comentário
  const isca = acha(await iscas(), v.text);
  if (!isca) return;
  if (!(await primeiraVez('c:' + v.id))) return;
  const quem = v.from && v.from.id;
  const ok = isca.semPortao ? true : await segue(quem);
  let d;
  if (ok) d = await manda(contaId || CONTA(), { comment_id: v.id }, isca);
  else { d = await portao(contaId || CONTA(), { comment_id: v.id }, isca, false); await guardaPendente(quem, isca.tag); d.aviso = 'portão (segue=' + ok + ')'; }
  let p = { ok: false, erro: 'sem resposta pública' };
  if (isca.publica) p = await ig('/' + v.id + '/replies', { message: isca.publica });
  await registra({ tipo: 'comentario', usuario: v.from && v.from.username, post: v.media && v.media.id, isca: isca.tag, direct: d.ok ? (d.aviso || 'ok') : d.erro, publica: p.ok ? 'ok' : p.erro });
}

async function mensagem(contaId, m) {
  const msg = m && m.message;
  if (!msg || msg.is_echo || !msg.text || !m.sender) return;
  if (String(m.sender.id) === String(contaId)) return;
  const conta = contaId || CONTA(), quem = m.sender.id, lista = await iscas();
  if (await respostaDiag(conta, quem, msg)) return;
  if (/^\s*diagnostico\b/.test(norm(msg.text))) { await manda(conta, { id: quem }, DIAG); await registra({ tipo: 'diagnostico', resposta: 'palavra' }); return; }
  const pl = String((msg.quick_reply && msg.quick_reply.payload) || '');
  const confirma = pl.startsWith('SEGUE|') || /^\s*(ja\s+)?sigo\b/.test(norm(msg.text));
  let isca = null;
  if (confirma) {
    let tag = pl.startsWith('SEGUE|') ? pl.slice(6) : '';
    if (!tag) try { [tag] = await redis([['GET', 'ig:pend:' + quem]]); } catch (e) {}
    isca = lista.find(i => i.tag === tag) || null;
    if (!isca) return;
  } else {
    // saudação não conta no direct: iscas "soComentario" só valem em comentário
    isca = acha(lista.filter(i => !i.soComentario), msg.text);
    if (!isca) return;
  }
  if (!(await primeiraVez('m:' + (msg.mid || m.timestamp)))) return;
  const ok = await segue(quem);
  let d;
  if (ok || (ok === null && confirma)) { d = await manda(conta, { id: quem }, isca); try { await redis([['DEL', 'ig:pend:' + quem]]); } catch (e) {} if (confirma && isca.tag !== DIAG.tag) await boasVindas(conta, quem); }
  else { d = await portao(conta, { id: quem }, isca, confirma); await guardaPendente(quem, isca.tag); d.aviso = 'portão (segue=' + ok + ')'; }
  await registra({ tipo: confirma ? 'confirmou' : 'direct', isca: isca.tag, direct: d.ok ? (d.aviso || 'ok') : d.erro });
}

// ---------- cópia de cada direct para a caixa de mensagens no n8n (Claude lê de lá) ----------
// N8N_IG_URL no Vercel: endereço do fluxo "Caixa de mensagens do Instagram". Sem ela, nada é repassado.
async function nomesDe(b) {
  const ids = new Set();
  for (const e of b.entry || []) for (const m of e.messaging || []) {
    const outro = m.message && m.message.is_echo ? m.recipient : m.sender;
    if (outro && outro.id && String(outro.id) !== String(e.id)) ids.add(String(outro.id));
  }
  const nomes = {};
  await Promise.all([...ids].slice(0, 10).map(async id => {
    try {
      const r = await fetch(IG() + '/' + id + '?fields=username,name&access_token=' + encodeURIComponent(TK()), { signal: AbortSignal.timeout(1500) }).then(x => x.json());
      if (r && (r.username || r.name)) nomes[id] = r.username || r.name;
    } catch (e) {}
  }));
  return nomes;
}
async function encaminha(b) {
  const url = String(process.env.N8N_IG_URL || '').trim();
  if (!url || !(b.entry || []).some(e => (e.messaging || []).length)) return;
  try {
    const nomes = await nomesDe(b);
    await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...b, nomes }), signal: AbortSignal.timeout(3000) });
  } catch (e) { console.log('[ig] n8n', e && e.message); }
}

function bruto(req) {
  return new Promise(ok => { let s = ''; req.on('data', c => { s += c; }); req.on('end', () => ok(s)); req.on('error', () => ok(s)); });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const q = req.query || {};
  const verify = process.env.IG_VERIFY_TOKEN || '';

  if (req.method === 'GET') {
    if (q['hub.mode'] === 'subscribe') {
      if (verify && q['hub.verify_token'] === verify) return res.status(200).send(q['hub.challenge']);
      return res.status(403).send('no');
    }
    if (q.a === 'assinar') {
      if (!verify || q.k !== verify) return res.status(403).json({ ok: false });
      if (!TK()) return res.status(400).json({ ok: false, erro: 'Falta IG_TOKEN no Vercel.' });
      const t = TK();
      const me = await fetch(IG() + '/' + CONTA() + '?fields=username,name&access_token=' + encodeURIComponent(t)).then(r => r.json()).catch(e => ({ error: { message: String(e) } }));
      const s = await fetch(IG() + '/' + CONTA() + '/subscribed_apps?subscribed_fields=comments,messages&access_token=' + encodeURIComponent(t), { method: 'POST' }).then(r => r.json()).catch(e => ({ error: { message: String(e) } }));
      const lista = await iscas();
      return res.status(200).json({ ok: !!me.username, tipo: t.slice(0, 3) + '…(' + t.length + ')', api: IG(), conta: me.username || null, erroConta: me.error && me.error.message, assinatura: s, iscas: lista.map(i => i.palavras.join('/') + ' -> ' + i.link) });
    }
    if (q.a === 'diag') {
      if (!verify || q.k !== verify) return res.status(403).json({ ok: false });
      const t = TK(); const g = u => fetch(IG() + u + (u.includes('?') ? '&' : '?') + 'access_token=' + encodeURIComponent(t)).then(r => r.json()).catch(e => ({ error: { message: String(e) } }));
      const [me, contas, assin] = await Promise.all([g('/me?fields=id,name'), g('/me/accounts?fields=id,name,instagram_business_account'), g('/' + CONTA() + '/subscribed_apps')]);
      let pagina = null;
      if (q.pagina) pagina = await fetch(IG() + '/' + q.pagina + '/subscribed_apps?subscribed_fields=messages,messaging_postbacks,feed&access_token=' + encodeURIComponent(t), { method: 'POST' }).then(r => r.json()).catch(e => ({ error: { message: String(e) } }));
      return res.status(200).json({ me, contas, assinaturaIG: assin, pagina });
    }
    return res.status(200).json({ ok: true });
  }

  if (req.method !== 'POST') return res.status(405).end();
  let raw = await Promise.race([bruto(req), new Promise(ok => setTimeout(() => ok(''), 3000))]);
  if (!raw) { const x = req.body; raw = typeof x === 'string' ? x : Buffer.isBuffer(x) ? x.toString() : JSON.stringify(x || {}); }
  const seg = process.env.IG_APP_SECRET;
  if (seg) {
    const ass = String(req.headers['x-hub-signature-256'] || '');
    const esp = 'sha256=' + crypto.createHmac('sha256', seg).update(raw).digest('hex');
    if (ass.length !== esp.length || !crypto.timingSafeEqual(Buffer.from(ass), Buffer.from(esp))) { console.log('[ig] assinatura inválida'); return res.status(401).end(); }
  }
  let b = {}; try { b = JSON.parse(raw || '{}'); } catch (e) {}
  const copia = encaminha(b);
  try { console.log('[ig] aviso', JSON.stringify((b.entry || []).map(e => ({ id: e.id, campos: (e.changes || []).map(c => c.field), msgs: (e.messaging || []).map(m => Object.keys(m).filter(k => k !== 'sender' && k !== 'recipient' && k !== 'timestamp')) })))); } catch (e) {}
  try {
    for (const e of b.entry || []) {
      for (const c of e.changes || []) { if (c.field === 'comments') await comentario(e.id, c.value); else if (c.field === 'messages') await mensagem(e.id, c.value); }
      for (const m of e.messaging || []) await mensagem(e.id, m);
    }
  } catch (err) { console.log('[ig] erro', err && err.message); }
  await copia;
  return res.status(200).send('EVENT_RECEIVED');
};

module.exports.config = { api: { bodyParser: false } };
