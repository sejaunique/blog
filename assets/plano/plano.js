/* Plano comercial · tela. Contas em contas.js, textos das 12 entregas em conteudo.js.
   Endereço: #inicio, #<entrega> ou #<entrega>-<sub>. Dados por empresa em /api/area (a=plano) e cópia no aparelho. */
(function () {
  'use strict';
  var C = window.PlanoContas, T = window.PlanoConteudo, IT = T.itens, $ = function (i) { return document.getElementById(i); };
  var VEND = C.CARGOS.filter(function (c) { return c.vende; });
  var SITU = [['roda', 'Já roda'], ['ajustar', 'Ajustar'], ['criar', 'Criar']];
  var SUB1 = [['guia', 'Comece aqui'], ['custo', '1. Custo do time'], ['meta', '2. Meta'], ['comissao', '3. Comissão'], ['bonus', '4. Bônus de rotina'], ['clt', '5. Custo na CLT'], ['fecha', '6. A conta fecha?'], ['regulamento', '7. Regulamento']];
  var R = function (v) { return 'R$\u00a0' + Math.round(isFinite(v) ? v : 0).toLocaleString('pt-BR'); };
  var N = function (v, d) { return (isFinite(v) ? v : 0).toLocaleString('pt-BR', { maximumFractionDigits: d == null ? 2 : d }); };
  var P = function (v, d) { return N(v * 100, d == null ? 1 : d) + '%'; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function num(t) { t = String(t).replace(/[^\d.,]/g, ''); if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.'); else if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ''); return Math.min(1e10, Math.max(0, parseFloat(t) || 0)); }

  /* ---------- dados ---------- */
  var SECOES = ['time', 'custo', 'meta', 'com', 'clt', 'reg', 'situ', 'feito', 'extra', 'exec'];
  var slug = (location.pathname.match(/^\/clientes\/([a-z0-9]+)\/plano/i) || [])[1] || '', CHAVE = 'ua_plano_' + (slug || 'modelo');
  function base() { return Object.assign(C.padrao(), { situ: {}, feito: {}, extra: {}, exec: {} }); }
  function mescla(def, v) { /* só entra o que tem o mesmo formato do padrão */
    if (typeof def === 'number') { v = Number(v); return isFinite(v) && v >= 0 ? v : def; }
    if (typeof def === 'string') return typeof v === 'string' ? v.slice(0, 200) : def;
    if (Array.isArray(def)) return def.map(function (d, i) { return mescla(d, (v || [])[i]); });
    var o = {}; Object.keys(def).forEach(function (k) { o[k] = v && v[k] != null ? mescla(def[k], v[k]) : def[k]; }); return o;
  }
  function acao(x) { return { t: String(x.t || '').slice(0, 300), r: String(x.r || '').slice(0, 80), p: /^\d{4}-\d\d-\d\d$/.test(x.p || '') ? x.p : '', s: ['fazer', 'fazendo', 'feito'].indexOf(x.s) >= 0 ? x.s : 'fazer' }; }
  function junta(S, novo) {
    if (!novo || typeof novo !== 'object') return S; var d = base();
    SECOES.forEach(function (k) {
      if (novo[k] == null || typeof novo[k] !== 'object') return;
      if (k === 'situ') { S.situ = {}; IT.forEach(function (i) { if (['roda', 'ajustar', 'criar'].indexOf(novo.situ[i.id]) >= 0) S.situ[i.id] = novo.situ[i.id]; }); }
      else if (k === 'feito') { S.feito = {}; Object.keys(novo.feito).forEach(function (c) { if (novo.feito[c]) S.feito[c] = 1; }); }
      else if (k === 'extra') { S.extra = {}; Object.keys(novo.extra).forEach(function (c) { if (Array.isArray(novo.extra[c])) S.extra[c] = novo.extra[c].filter(function (x) { return x && typeof x === 'object'; }).slice(0, 60).map(function (x) { return { t: String(x.t || '').slice(0, 1000), l: String(x.l || '').slice(0, 600), por: String(x.por || '').slice(0, 80), em: String(x.em || '').slice(0, 10) }; }); }); }
      else if (k === 'exec') { S.exec = {}; Object.keys(novo.exec).forEach(function (c) { if (Array.isArray(novo.exec[c])) S.exec[c] = novo.exec[c].filter(function (x) { return x && typeof x === 'object'; }).slice(0, 60).map(acao); }); }
      else S[k] = mescla(d[k], novo[k]);
    }); return S;
  }
  var S = base(), servidor = false, sujo = {}, hora = 0, empresa = '', eu = '';
  try { junta(S, JSON.parse(localStorage.getItem(CHAVE) || 'null')); } catch (e) {}
  function ehExemplo() { var d = C.padrao(); return JSON.stringify([S.time, S.custo, S.meta.hist]) === JSON.stringify([d.time, d.custo, d.meta.hist]); }
  function aviso(t) { $('salvo').textContent = t; }
  function salva(sec) {
    try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) {}
    if (!servidor) { aviso('Salvo neste aparelho'); return; }
    sujo[sec] = 1; aviso('Salvando…'); clearTimeout(hora); hora = setTimeout(envia, 900);
  }
  function envia() {
    var ks = Object.keys(sujo), d = {}; if (!ks.length) return; sujo = {}; ks.forEach(function (k) { var q = k.split('.'); d[k] = q[1] ? S[q[0]][q[1]] || [] : S[k]; });
    fetch('/api/area', { method: 'POST', credentials: 'same-origin', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ a: 'plano-salvar', slug: slug, dados: d }) })
      .then(function (r) { return r.json(); }).then(function (r) { if (!r || !r.ok) throw 0; if (!Object.keys(sujo).length) aviso('Salvo para a empresa'); })
      .catch(function () { ks.forEach(function (k) { sujo[k] = 1; }); aviso('Sem conexão. Ficou salvo neste aparelho'); clearTimeout(hora); hora = setTimeout(envia, 15000); });
  }
  addEventListener('pagehide', function () { if (servidor) envia(); });

  /* ---------- peças ---------- */
  function campo(k, nome, apoio, un) { return '<div class="cp"><label for="i-' + k + '">' + nome + (apoio ? '<small' + (apoio.charAt(0) === '#' ? ' id="' + apoio.slice(1) + '">' : '>' + apoio) + '</small>' : '') + '</label>' + ent(k, un) + '</div>'; }
  function ent(k, un, rot) { return '<span class="in">' + (un === 'R$' ? '<span>R$</span>' : '') + '<input id="i-' + k + '" data-k="' + k + '" inputmode="decimal" autocomplete="off"' + (rot ? ' aria-label="' + esc(rot) + '"' : '') + '>' + (un && un !== 'R$' ? '<span>' + un + '</span>' : '') + '</span>'; }
  function lin(a, b, c) { return '<div class="lin' + (c ? ' ' + c : '') + '"><span>' + a + '</span><b>' + b + '</b></div>'; }
  function seg(nome, ops, val, rot) { return '<span class="seg" role="group" aria-label="' + esc(rot) + '">' + ops.map(function (o) { return '<button type="button" class="' + o[0] + '" data-seg="' + nome + '" data-v="' + o[0] + '" aria-pressed="' + (String(val) === String(o[0])) + '">' + o[1] + '</button>'; }).join('') + '</span>'; }
  function ck(id, t) { return '<label class="ck"><input type="checkbox" data-ck="' + id + '"' + (S.feito[id] ? ' checked' : '') + '><span>' + t + '</span></label>'; }
  function tt(a, cx, b, p) { return '<div class="tt"><h2>' + a + ' <span class="cx1 g">' + cx + '</span>' + (b ? ' ' + b : '') + '</h2><p>' + p + '</p></div>'; }
  function prox(sub, t) { return '<div class="bts nao"><a class="bt p" href="#calculadoras-' + sub + '">' + t + '</a></div>'; }
  function exemplo() { return '<div class="ex" id="ex"><span id="ex-t"></span><button type="button" class="bt" data-a="zera" id="ex-b">Zerar para preencher</button></div>'; }
  function escolhe(k, ops) { return '<select id="i-' + k + '" data-s="' + k + '">' + ops.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('') + '</select>'; }
  function sel(k, nome, apoio, ops) { return '<div class="cp"><label for="i-' + k + '">' + nome + (apoio ? '<small>' + apoio + '</small>' : '') + '</label>' + escolhe(k, ops) + '</div>'; }
  function extras(k) {
    return '<section class="c nao"><h3>Anotações e links</h3><p>Combinados, arquivos do Drive, exemplos. Fica guardado para a sua empresa, e todo gestor com acesso vê.</p><div id="nts" data-e="' + k + '"></div><form class="nf" id="nf"><textarea id="nf-t" maxlength="1000" rows="2" placeholder="Escreva a anotação" aria-label="Anotação" required></textarea><input class="tx" id="nf-l" maxlength="600" placeholder="Link, se tiver" aria-label="Link"><button class="bt p">Adicionar</button></form><p class="m" id="nf-m" role="status"></p></section>';
  }
  function pintaExtras() { var e = $('nts'); if (!e) return; e.innerHTML = (S.extra[e.dataset.e] || []).map(function (x, i) { var ok = /^(https?:\/\/|\/(?!\/))/i.test(x.l); return '<div class="nt"><span>' + (ok ? '<a href="' + esc(x.l) + '" target="_blank" rel="noopener">' + esc(x.t) + '</a>' : esc(x.t)) + (x.em ? '<small class="m" style="display:block">' + (x.por ? esc(x.por) + ', ' : '') + dia(x.em) + '</small>' : '') + '</span><button type="button" data-a="tira" data-i="' + i + '" aria-label="Apagar: ' + esc(x.t) + '">Apagar</button></div>'; }).join(''); }

  function hoje() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dia(s) { return String(s).split('-').reverse().join('/'); }
  var ANDA = [['fazer', 'A fazer'], ['fazendo', 'Fazendo'], ['feito', 'Feito']];
  /* ações de uma entrega: começam com os passos do método; ao mexer, viram as da empresa */
  function acoes(i) { return S.exec[i.id] || i.passos.map(function (t) { return { t: t, r: '', p: '', s: 'fazer' }; }); }
  function quadro(i) { return '<section class="c nao"><h3>Execução</h3><p>Quem faz e em que pé está. O prazo é opcional.</p><div id="exe" data-i="' + i.id + '"></div><form class="nf um" id="ef"><input class="tx" id="ef-t" maxlength="300" placeholder="Nova ação" aria-label="Nova ação" required><button class="bt p">Adicionar</button></form></section>'; }
  function pintaExe() { var e = $('exe'); if (!e) return; var i = IT.filter(function (z) { return z.id === e.dataset.i; })[0], L = acoes(i), f = L.filter(function (a) { return a.s === 'feito'; }).length;
    e.innerHTML = '<div class="pr"><div class="tr"><i class="g" style="width:' + (L.length ? f / L.length * 100 : 0) + '%"></i></div><span>' + f + ' de ' + L.length + ' feitas</span></div>' + L.map(function (a, n) { return '<div class="ea ' + a.s + '"><p>' + esc(a.t) + '</p><select data-e="s" data-i="' + n + '" aria-label="Andamento: ' + esc(a.t) + '">' + ANDA.map(function (o) { return '<option value="' + o[0] + '"' + (a.s === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select><input class="tx" data-e="r" data-i="' + n + '" maxlength="80" placeholder="Responsável" aria-label="Responsável: ' + esc(a.t) + '" value="' + esc(a.r) + '"><input class="tx" type="date" data-e="p" data-i="' + n + '" aria-label="Prazo: ' + esc(a.t) + '" value="' + a.p + '"><button type="button" data-a="tira-ac" data-i="' + n + '" aria-label="Apagar: ' + esc(a.t) + '">×</button></div>'; }).join(''); }
  function mexe(id, f) { var i = IT.filter(function (z) { return z.id === id; })[0]; if (!S.exec[id]) S.exec[id] = acoes(i); f(S.exec[id]); salva('exec.' + id); }
  function agora() {
    var L = []; IT.forEach(function (i) { (S.exec[i.id] || []).forEach(function (a) { if (a.s === 'fazendo' || (a.s === 'fazer' && (a.p || a.r))) L.push({ a: a, i: i }); }); });
    L.sort(function (x, y) { return (x.a.p || '9') < (y.a.p || '9') ? -1 : 1; }); var h = hoje();
    var x = C.custo(S), m = C.meta(S, x), f = C.fecha(S, 1);
    return '<section class="c"><h3>Em execução</h3>' + (L.length ? '<p>O que tem responsável, prazo ou já começou.</p><div style="margin-top:12px">' + L.slice(0, 12).map(function (z) { var at = z.a.p && z.a.p < h; return '<a class="ag" href="#' + z.i.id + '"><span><b>' + esc(z.a.t) + '</b><small>' + z.i.n + (z.a.r ? ', com ' + esc(z.a.r) : '') + '</small></span><span class="' + (at ? 'at' : '') + '">' + (z.a.p ? (at ? 'Atrasada, ' : 'Até ') + dia(z.a.p).slice(0, 5) : 'Fazendo') + '</span></a>'; }).join('') + '</div>' + (L.length > 12 ? '<p class="m" style="margin-top:12px">E mais ' + (L.length - 12) + ' dentro das entregas.</p>' : '') : '<p>Nada começou ainda. Abra uma entrega, coloque o responsável em cada ação e ela aparece aqui.</p>') + '</section>' +
      (ehExemplo() ? '' : '<div class="n4">' + [[R(m.mes), 'meta por mês'], [R(x.cadeira), 'custo de cada vendedor'], [P(f.peso), 'da venda vai para o comercial'], [(f.lucro < 0 ? '−' : '') + R(Math.abs(f.lucro)), 'resultado na meta']].map(function (a) { return '<div><b>' + a[0] + '</b><span>' + a[1] + '</span></div>'; }).join('') + '</div>');
  }

  /* ---------- telas da entrega 1 ---------- */
  var TELA = {
    guia: function () {
      return tt('Três perguntas, uma', 'conta só.', '', 'Quanto custa o meu comercial? Quanto ele precisa vender? Quanto eu pago por isso? Cada resposta alimenta a próxima, então preencha na ordem.') +
        '<div class="ps"><a href="#calculadoras-custo"><b>1</b><h3>Custo do time</h3><p>Salários, espaço e ferramentas. Mostra quanto cada vendedor precisa vender para se pagar.</p></a><a href="#calculadoras-meta"><b>2</b><h3>Meta</h3><p>Sai do histórico, da necessidade da empresa e do que o time consegue atender.</p></a><a href="#calculadoras-comissao"><b>3</b><h3>Comissão</h3><p>OTE ou convencional, com o ganho do vendedor em cada cenário.</p></a><a href="#calculadoras-bonus"><b>4</b><h3>Bônus de rotina</h3><p>Paga pelos hábitos dos 4 pilares, que geram a venda do mês que vem.</p></a><a href="#calculadoras-clt"><b>5</b><h3>Custo na CLT</h3><p>Encargos, 13º, férias e descanso semanal sobre a comissão.</p></a><a href="#calculadoras-fecha"><b>6</b><h3>A conta fecha?</h3><p>Junta tudo e mostra o que sobra para a empresa em cada cenário.</p></a></div>' +
        '<div class="dois" style="margin-top:18px"><section class="c"><h3>Separe antes de começar</h3><p>Com isso na mão, o preenchimento anda de uma vez.</p>' +
        [['c1-hist', 'Venda de cada mês, dos últimos 12 meses'], ['c1-sal', 'Salário fixo e cargo de cada pessoa do comercial'], ['c1-enc', 'Percentual de encargos e regime tributário, com o contador'], ['c1-cont', 'Aluguel, contas da empresa e assinaturas do time'], ['c1-mg', 'Margem média: o que sobra depois de mercadoria, imposto e frete'], ['c1-conv', 'Quantos orçamentos saem por mês e quantos viram pedido']].map(function (x) { return ck(x[0], x[1]); }).join('') + '</section>' +
        '<section class="c bv"><h3>Quando esta entrega está pronta</h3><p>Marque com a Unique na reunião de aceite.</p>' + [['a1-meta', 'O dono sabe explicar de onde saiu a meta'], ['a1-custo', 'O custo do comercial cabe na margem'], ['a1-com', 'O vendedor sabe quanto ganha batendo a meta'], ['a1-cont', 'O contador conferiu encargos e rubricas'], ['a1-ass', 'O regulamento foi assinado por cada vendedor']].map(function (x) { return ck(x[0], x[1]); }).join('') + '</section></div><div class="pilha" style="margin-top:18px">' + quadro(IT[0]) + extras('calculadoras') + '</div>';
    },
    custo: function () {
      var l = function (c) { return '<div class="cg" id="g-' + c.id + '"><b>' + c.n + '</b><span class="qt"><button type="button" data-q="' + c.id + '" data-n="-1" aria-label="Tirar um: ' + c.n + '">−</button><output id="q-' + c.id + '"></output><button type="button" data-q="' + c.id + '" data-n="1" aria-label="Mais um: ' + c.n + '">+</button></span>' + ent('time.' + c.id + '.s', 'R$', 'Salário fixo: ' + c.n) + '</div>'; };
      return tt('Quanto custa', 'o seu time?', '', 'Tudo por mês, com ou sem venda. Comissão e bônus ficam de fora aqui, porque só existem quando a venda acontece. Eles entram na aba 3.') + exemplo() + '<div class="dois"><div class="pilha">' +
        '<section class="c"><h3>Pessoas</h3><p>Quantidade e salário fixo bruto de cada cargo.</p><h4 class="gt">Quem fecha venda</h4>' + VEND.map(l).join('') + '<h4 class="gt">Quem apoia a venda</h4>' + C.CARGOS.filter(function (c) { return !c.vende; }).map(l).join('') +
        campo('custo.enc', 'Encargos e provisões', 'FGTS, INSS da empresa, férias e 13º sobre o fixo. Peça o percentual ao contador. Sem registro, coloque 0.', '%') + campo('custo.ben', 'Benefícios por pessoa', 'Vale-transporte, refeição, plano de saúde. Valores diferentes? Use a média.', 'R$') + '</section>' +
        '<section class="c"><h3>Espaço</h3><p id="t-esp"></p>' + campo('custo.gente', 'Pessoas na empresa inteira', 'Todo mundo que divide o mesmo espaço, com você.', '') + campo('custo.alug', 'Aluguel e IPTU', 'Valor cheio. Imóvel próprio: coloque o aluguel que ele renderia.', 'R$') + campo('custo.contas', 'Luz, água, internet, limpeza', 'Valor cheio, na média dos últimos 3 meses.', 'R$') + '</section>' +
        '<section class="c"><h3>Ferramentas e equipamento</h3><p>O que o time usa para trabalhar.</p>' + campo('custo.crm', 'CRM e sistemas', 'Todas as assinaturas do comercial, por mês.', 'R$') + campo('custo.tel', 'Telefone e WhatsApp', 'Planos e chips do time, por mês.', 'R$') + campo('custo.equip', 'Equipar uma pessoa', 'Computador, celular, mesa e cadeira. Valor da compra.', 'R$') + campo('custo.vida', 'Quanto tempo o equipamento dura', '#t-eq', 'meses') + campo('custo.ext', 'Outros gastos fixos', 'Treinamento, viagem, amostra, uniforme. Gasto anual? Divida por 12.', 'R$') + '</section>' +
        '<section class="c"><h3>Margem da venda</h3><p>É ela que paga o time.</p>' + campo('custo.mg', 'Margem antes da comissão', 'De R$ 100 vendidos, quanto sobra depois de mercadoria, imposto e frete.', '%') + campo('custo.pc', 'Comissão com encargos, sobre a venda', '#t-pc', '%') + '</section></div>' +
        '<section class="c fx" aria-label="Resultado"><h3>Cada vendedor custa</h3><div class="big" id="r-cad"></div><p class="m" id="r-cads"></p><div id="r-cl" style="margin-top:14px"></div><div id="r-cv"></div>' + prox('meta', 'Ir para a meta') + '</section></div>';
    },
    meta: function () {
      return tt('Meta com', 'conta por trás', '', 'Três contas respondem perguntas diferentes: quanto a empresa vem vendendo, quanto precisa vender e quanto o time dá conta de atender.') + exemplo() + '<div class="pilha"><div class="dois"><div class="pilha">' +
        '<section class="c"><h3>O histórico</h3><p>Venda de cada mês nos últimos 12 meses. Também define os meses fortes e fracos da meta.</p><div class="meses">' + C.MESES.map(function (m, i) { return '<label>' + m + ent('meta.hist.' + i, '') + '</label>'; }).join('') + '</div>' + campo('meta.cresc', 'Crescimento que você quer', '#t-soma', '%') + '</section>' +
        '<section class="c"><h3>A necessidade</h3><p>O mínimo para pagar a empresa e sobrar o lucro que você quer.</p>' + campo('meta.outros', 'Outros custos fixos da empresa', 'Por mês, sem o comercial, que já foi calculado na aba 1.', 'R$') + campo('meta.lucro', 'Lucro que você quer por mês', 'O que precisa sobrar no fim.', 'R$') + '</section>' +
        '<section class="c"><h3>A capacidade</h3><p>O que o time consegue vender no ritmo de hoje.</p>' + campo('meta.orc', 'Orçamentos por vendedor, por mês', 'Quantos cada um envia, em média.', '') + campo('meta.conv', 'Orçamentos que viram pedido', 'De cada 100 enviados, quantos fecham.', '%') + campo('meta.ticket', 'Valor médio do pedido', '', 'R$') + campo('meta.orcCont', 'Conversas que viram orçamento', 'De cada 100 conversas, quantas pedem preço.', '%') + campo('meta.dias', 'Dias de trabalho no mês', '', 'dias') + '</section></div>' +
        '<div class="pilha fx"><section class="c"><h3>Qual meta você vai usar?</h3><p>Média por mês.</p><div id="m-op"></div><div class="cp" id="m-man"><label for="i-meta.manual">Meta combinada, por mês</label>' + ent('meta.manual', 'R$') + '</div><div id="m-av"></div></section></div></div>' +
        '<div class="n4" id="m-n"></div>' +
        '<div class="dois"><section class="c"><h3>Meta de cada mês</h3><p>Segue o peso de cada mês no seu histórico.</p><div class="bs" id="m-mes"></div></section>' +
        '<section class="c"><h3>Meta de cada vendedor</h3><p>O peso diz quanto cada nível carrega. Peso 1 é o pleno.</p>' + VEND.map(function (c) { return campo('meta.peso.' + c.id, c.n, '#mp-' + c.id, 'peso'); }).join('') + '<div id="m-pv"></div></section></div>' +
        '<section class="c"><h3>O que fazer por dia para chegar lá</h3><p>A meta traduzida em trabalho, por vendedor.</p><div id="m-fun"></div>' + prox('comissao', 'Ir para a comissão') + '</section></div>';
    },
    comissao: function () {
      return tt('Quanto ele ganha', 'batendo a meta', '', 'O fixo vem da aba 1 e a meta vem da aba 2. Escolha o modelo e ajuste o ganho de cada nível.') + exemplo() + '<div class="pilha"><section class="c dk"><h3>Modelo de pagamento</h3><p id="k-exp"></p><div style="margin-top:14px">' + seg('com.modo', [['ote', 'OTE'], ['conv', 'Convencional']], S.com.modo, 'Modelo de pagamento') + '</div></section>' +
        '<div class="dois"><div class="pilha">' + VEND.map(function (c) { return '<section class="c" id="k-' + c.id + '"><h3>' + c.n + '</h3><p id="kd-' + c.id + '"></p><div class="s-ote">' + campo('com.' + c.id + '.ote', 'Ganho total na meta (OTE)', '#ko-' + c.id, 'R$') + '</div><div class="s-conv">' + campo('com.' + c.id + '.pct', 'Comissão sobre a venda', '', '%') + campo('com.' + c.id + '.bonus', 'Bônus se bater a meta', '', 'R$') + '</div><div class="bs" id="kb-' + c.id + '"></div></section>'; }).join('') + '</div>' +
        '<div class="pilha fx"><section class="c s-ote"><h3>Regras do OTE</h3><p>Valem para todos os níveis.</p>' + campo('com.comp', 'Parte da variável para o bônus de rotina', 'O resto é comissão pela venda.', '%') + campo('com.gat', 'Gatilho', 'Abaixo disso, não paga comissão no mês.', '%') + sel('com.acel', 'Acelerador', 'Acima de 100% da meta, cada ponto paga mais.', [['1', '1x'], ['1.5', '1,5x'], ['2', '2x']]) + sel('com.teto', 'Teto da comissão', 'Com teto, ele segura pedido para o mês seguinte.', [['0', 'Sem teto'], ['1.5', '150%'], ['2', '200%']]) + '</section>' +
        '<section class="c"><h3>OTE x convencional</h3><p>Ganho do mesmo vendedor nos dois modelos.</p><div class="tb"><table id="k-cmp"></table></div><div class="lg"><span><i class="f"></i>Fixo</span><span><i class="k"></i>Comissão</span><span><i class="g"></i>Bônus no alvo</span></div></section>' +
        '<section class="c"><h3>Quem apoia também ganha</h3><p>Some a variável de SDR, social selling, supervisor e gerente, já com encargos.</p>' + campo('com.apoio', 'Variável de quem apoia, por mês', '', 'R$') + '<div class="mt"><a href="/cargos-comerciais/" target="_blank" rel="noopener">Calcular por cargo</a></div></section><div id="k-av"></div></div></div>' + prox('bonus', 'Ir para o bônus de rotina') + '</div>';
    },
    bonus: function () {
      return tt('Pague pelo hábito que', 'gera a venda', '', 'A comissão premia o que já aconteceu. O bônus premia a rotina dos 4 pilares: Comportamento Repetido Muda. Aqui você combina as metas e testa o resultado de um mês.') + '<div class="pilha"><div id="b-av"></div><div class="dois"><div class="pilha">' +
        Object.keys(C.PILARES).map(function (p) { return '<section class="c"><h3>' + C.PILARES[p] + '</h3><p id="bp-' + p + '"></p>' + campo('com.w.' + p, 'Peso deste pilar', 'Os quatro pesos somam 100%.', '%') + '<div class="tb"><table><thead><tr><th>Indicador, por vendedor</th><th class="r">Meta</th><th class="r">Feito</th></tr></thead><tbody>' + C.IND.filter(function (i) { return i.p === p; }).map(function (i) { return '<tr><td>' + i.n + '<br><small class="m">' + (i.t === 'c' ? 'Prova de venda' : 'Atividade') + (i.u ? ', em %' : ', no mês') + '</small></td><td style="width:104px">' + ent('com.m.' + i.id, i.u, 'Meta: ' + i.n) + '</td><td style="width:104px">' + ent('com.v.' + i.id, i.u, 'Feito: ' + i.n) + '</td></tr>'; }).join('') + '</tbody></table></div></section>'; }).join('') + '</div>' +
        '<div class="pilha fx"><section class="c"><h3>Nota da rotina neste mês</h3><div class="big" id="b-nota"></div><p class="m">100% paga o bônus inteiro. O máximo é 150%.</p><div id="b-lin" style="margin-top:12px"></div></section><section class="c br"><h3>As 4 regras do bônus</h3><p style="margin-top:12px"><b>1.</b> Só vale o que está no CRM.</p><p style="margin-top:8px"><b>2.</b> Abaixo de 80% das atividades, o pilar não paga.</p><p style="margin-top:8px"><b>3.</b> A prova de venda ajusta o valor: abaixo de 70% da meta paga metade; na meta ou acima, 20% a mais.</p><p style="margin-top:8px"><b>4.</b> O total para em 150% do bônus combinado.</p></section></div></div>' + prox('clt', 'Ir para o custo na CLT') + '</div>';
    },
    clt: function () {
      return tt('O que ele recebe não é', 'o que você paga', '', 'Comissão é salário: entra no FGTS, no 13º, nas férias e gera descanso semanal remunerado. Veja o custo de cada nível com esses reflexos.') + '<div class="dois"><section class="c"><h3>Regras da sua empresa</h3><p>Confirme estes dados com o contador.</p>' +
        sel('clt.regime', 'Regime tributário', '', [['simples', 'Simples, anexos I, II, III ou V'], ['presumido', 'Lucro Presumido ou Real'], ['anexo4', 'Simples, anexo IV'], ['outro', 'Outro percentual']]) + campo('clt.enc', 'INSS da empresa, RAT e terceiros', '#l-enc', '%') + campo('clt.du', 'Dias úteis no mês', 'Segunda a sábado, sem feriado.', 'dias') + campo('clt.df', 'Domingos e feriados', '', 'dias') +
        sel('clt.premio', 'Bônus de rotina pago como', 'Prêmio não paga encargo, mas só vale para desempenho acima do esperado.', [['0', 'Salário (mais seguro)'], ['1', 'Prêmio']]) + sel('clt.multa', 'Guardar a multa de 40% do FGTS', '', [['0', 'Não'], ['1', 'Sim']]) + campo('com.at', 'Atingimento para simular', 'Quanto da meta o vendedor bateu.', '%') + '</section>' +
        '<div class="pilha fx"><section class="c"><h3>Custo de cada nível no mês</h3><div class="tb"><table id="l-tab"></table></div></section><section class="c"><h3 id="l-nt">Por dentro da conta</h3><div id="l-det" style="margin-top:10px"></div></section></div></div>' +
        '<div class="av ne">A provisão usa este mês como média do ano. No pagamento real, 13º e férias usam a média das comissões. Valide com o contador e o jurídico trabalhista antes de aplicar.</div>' + prox('fecha', 'Ver se a conta fecha');
    },
    fecha: function () {
      return tt('No fim do mês,', 'sobra?', '', 'Custo, meta e comissão juntos. É esta tela que vai para a reunião com o dono.') + exemplo() + '<div class="pilha"><div class="n4" id="f-n"></div><div class="dois"><section class="c"><h3>A empresa em cada cenário</h3><p id="f-sub"></p><div class="tb"><table id="f-tab"></table></div><div class="av ne">Resultado é o que fica depois de mercadoria, imposto, frete, comercial e os outros custos fixos.</div></section><section class="c fx"><h3>Na meta, sobra por mês</h3><div class="big" id="f-big"></div><p class="m" id="f-m"></p><div id="f-lin" style="margin-top:12px"></div><div id="f-av"></div><div class="bts nao"><button type="button" class="bt p" data-a="copia-fecha">Copiar resumo</button><button type="button" class="bt imp" data-a="imprime">Imprimir</button></div><p class="m" id="cp-m" role="status" style="margin-top:10px"></p></section></div><section class="c nao"><h3>Combinado com o dono</h3><p>Marque o que ficou decidido na reunião.</p>' + [['f1-meta', 'Meta mensal aprovada'], ['f1-pes', 'Tamanho do time aprovado'], ['f1-com', 'Modelo de comissão aprovado'], ['f1-rev', 'Dia da revisão combinado, a cada 6 meses']].map(function (x) { return ck(x[0], x[1]); }).join('') + prox('regulamento', 'Gerar o regulamento') + '</section></div>';
    },
    regulamento: function () {
      return tt('Escreva antes, para não', 'brigar depois', '', 'O texto sai com os números das abas anteriores. Um para cada nível de vendedor.') + '<div class="pilha"><section class="c nao"><h3>Dados do documento</h3><div class="cp"><label for="i-reg.emp">Nome da empresa</label><input class="tx" id="i-reg.emp" data-t="reg.emp" maxlength="120"></div><div class="cp"><label for="g-niv">Nível</label><select id="g-niv">' + VEND.map(function (c) { return '<option value="' + c.id + '"' + (c.id === nivel ? ' selected' : '') + '>' + c.n + '</option>'; }).join('') + '</select></div><div class="bts"><button type="button" class="bt p" data-a="copia-reg">Copiar o regulamento</button><button type="button" class="bt imp" data-a="imprime">Imprimir</button></div><p class="m" id="cp-m" role="status" style="margin-top:10px"></p></section><section class="c br"><pre class="reg" id="g-txt"></pre></section><section class="c nao"><h3>Antes de assinar</h3>' + [['g1-cont', 'O contador conferiu encargos, rubricas e descanso semanal'], ['g1-jur', 'O jurídico trabalhista conferiu o texto e o aditivo'], ['g1-sim', 'Simulei com os últimos 6 meses de cada vendedor'], ['g1-reu', 'Apresentei ao time e tirei as dúvidas'], ['g1-ass', 'Cada vendedor assinou o aditivo']].map(function (x) { return ck(x[0], x[1]); }).join('') + '</section></div>';
    }
  };
  var nivel = 'pl';

  /* ---------- números na tela ---------- */
  var F = {
    ex: function () { if (!$('ex')) return; var e = ehExemplo(); $('ex-t').textContent = e ? 'Os números que abrem são de exemplo. Troque pelos seus.' : 'Estes são os números da sua empresa.'; $('ex-b').textContent = e ? 'Zerar para preencher' : 'Voltar ao exemplo'; $('ex-b').dataset.a = e ? 'zera' : 'volta'; },
    guia: function () {},
    custo: function (x) {
      C.CARGOS.forEach(function (c) { $('q-' + c.id).textContent = S.time[c.id].q; $('g-' + c.id).classList.toggle('z', !S.time[c.id].q); });
      $('t-esp').textContent = 'O comercial paga só a parte dele: ' + x.pes + ' de ' + N(x.emp, 0) + ' pessoas, ou ' + P(x.parte, 0) + '.';
      $('t-eq').textContent = 'Dá ' + R(x.equip) + ' por mês para o time todo. Não sabe? Deixe 36.';
      var f = C.fecha(S, 1); $('t-pc').innerHTML = f.venda && f.varia ? 'Pelo seu plano da aba 3, dá ' + P(f.taxa) + '. <a href="#" data-a="usa-pc">Usar este número</a>' : 'Quanto da venda vai para comissão e bônus.';
      $('r-cad').textContent = x.ven ? R(x.cadeira) : '–';
      $('r-cads').textContent = x.ven ? 'por mês, vendendo ou não. São ' + R(x.cadeira * 12) + ' por ano.' : 'Coloque pelo menos 1 vendedor.';
      $('r-cl').innerHTML = lin('Pessoas', R(x.pessoas)) + lin('Espaço', R(x.espaco)) + lin('Ferramentas e equipamento', R(x.ferr)) + lin('Custo fixo do comercial', R(x.total)) + lin('Dividido por quem vende', '÷ ' + x.ven);
      $('r-cv').innerHTML = !x.ven ? '' : x.mgLiq <= 0 ? '<div class="av no">A comissão come toda a margem. Reveja um dos dois números.</div>' : '<div class="av">Para se pagar, cada vendedor precisa vender <b>' + R(x.paga) + ' por mês</b>.</div>';
    },
    meta: function (x, m) {
      $('t-soma').textContent = 'Últimos 12 meses: ' + R(m.soma) + ', média de ' + R(m.soma / 12) + ' por mês.';
      var foco = document.activeElement && document.activeElement.name === 'mb';
      $('m-op').innerHTML = [['hist', 'Histórico + crescimento', 'Os últimos 12 meses mais ' + N(S.meta.cresc) + '%', m.hist], ['nec', 'Necessidade', 'Paga a empresa e sobra o lucro', m.nec], ['manual', 'Outro valor', 'Combinado com o dono', S.meta.manual]].map(function (o) { return '<label class="op"><input type="radio" name="mb" value="' + o[0] + '"' + (S.meta.base === o[0] ? ' checked' : '') + '><span><b>' + o[1] + '</b><small>' + o[2] + '</small></span><strong>' + R(o[3]) + '</strong></label>'; }).join('');
      if (foco) document.querySelector('[name=mb]:checked').focus();
      $('m-man').hidden = S.meta.base !== 'manual';
      var av = '';
      av += x.mgLiq <= 0 ? '<div class="av no">Sem margem na aba 1, não dá para calcular a necessidade.</div>' : m.mes + 1 < m.nec ? '<div class="av no"><b>Esta meta não paga a empresa com o lucro que você quer.</b> Faltam ' + R(m.nec - m.mes) + ' por mês.</div>' : '<div class="av">A meta cobre os custos e o lucro que você quer.</div>';
      if (m.mes > m.cap * 1.005) { var pr = x.ven && S.meta.orc && S.meta.ticket ? m.mes / (x.ven * S.meta.orc * S.meta.ticket) : 0; av += '<div class="av no"><b>O time não dá conta no ritmo de hoje.</b> A capacidade é de ' + R(m.cap) + ' por mês. ' + (pr && pr <= 1 ? 'Para chegar, a conversão precisa ir de ' + N(S.meta.conv) + '% para ' + N(pr * 100, 0) + '%, ou cada um envia ' + N(Math.ceil(m.orcVend), 0) + ' orçamentos.' : 'Falta gente, orçamento ou valor de pedido.') + '</div>'; }
      else av += '<div class="av">O time dá conta: a capacidade de hoje é de ' + R(m.cap) + ' por mês.</div>';
      $('m-av').innerHTML = av;
      $('m-n').innerHTML = [[R(m.ano), 'meta do ano'], [R(m.mes), 'média por mês'], [N(Math.ceil(m.ped), 0), 'pedidos por mês'], [N(Math.ceil(m.orc), 0), 'orçamentos por mês']].map(function (a) { return '<div><b>' + a[0] + '</b><span>' + a[1] + '</span></div>'; }).join('');
      var mx = Math.max.apply(0, m.dist) || 1; $('m-mes').innerHTML = m.dist.map(function (v, i) { return '<div' + (v === mx ? ' class="on"' : '') + '><span>' + C.MESES[i] + '</span><span class="tr"><i class="g" style="width:' + v / mx * 100 + '%"></i></span><b>' + R(v) + '</b></div>'; }).join('');
      VEND.forEach(function (c) { var q = S.time[c.id].q; $('mp-' + c.id).textContent = q ? q + (q > 1 ? ' pessoas, ' : ' pessoa, ') + R(m.por[c.id]) + ' por mês cada' : 'Ninguém neste nível'; });
      var baixo = VEND.filter(function (c) { return S.time[c.id].q && m.por[c.id] < x.paga; });
      $('m-pv').innerHTML = m.pontos <= 0 ? '<div class="av no">Coloque vendedores na aba 1 e um peso maior que zero.</div>' : baixo.length ? '<div class="av no">Com esta meta, ' + baixo.map(function (c) { return c.n.toLowerCase(); }).join(' e ') + ' não se paga: precisa de ' + R(x.paga) + ' por mês. Pode ser um investimento, desde que tenha prazo para crescer.</div>' : '<div class="av">Todos os níveis se pagam com esta meta.</div>';
      $('m-fun').innerHTML = lin('Conversas com cliente, por dia', N(Math.ceil(m.contDia), 0)) + lin('Orçamentos enviados, por mês', N(Math.ceil(m.orcVend), 0)) + lin('Pedidos fechados, por mês', x.ven ? N(Math.ceil(m.ped / x.ven), 0) : '–') + lin('Valor médio de cada pedido', R(S.meta.ticket));
    },
    comissao: function (x, m) {
      var ote = S.com.modo === 'ote', MD = S.com.modo, at = [0.6, 0.8, 1, 1.2, 1.5];
      document.querySelectorAll('.s-ote').forEach(function (e) { e.hidden = !ote; }); document.querySelectorAll('.s-conv').forEach(function (e) { e.hidden = ote; });
      $('k-exp').textContent = ote ? 'Você combina primeiro o ganho total de quem bate a meta. O que passa do fixo é variável.' : 'Fixo, mais um percentual da venda, mais um bônus para quem bate a meta.';
      VEND.forEach(function (c) {
        var q = S.time[c.id].q, mt = m.por[c.id] || 0, g = C.ganho(S, c.id, mt, 1, MD, 1); $('k-' + c.id).hidden = !q; if (!q) return;
        $('kd-' + c.id).textContent = 'Meta de ' + R(mt) + ' e fixo de ' + R(g.fixo) + '. Na meta, ganha ' + R(g.total) + '.';
        var o = S.com[c.id].ote; $('ko-' + c.id).textContent = o <= g.fixo ? 'Precisa ser maior que o fixo.' : 'Fixo ' + P(g.fixo / o, 0) + ' e variável ' + P(1 - g.fixo / o, 0) + '. Comissão de ' + P(mt ? g.cAlvo / mt : 0, 2) + ' da venda.';
        var mx = C.ganho(S, c.id, mt, 1.5, MD, 1).total || 1; $('kb-' + c.id).innerHTML = at.map(function (a) { var v = C.ganho(S, c.id, mt, a, MD, 1); return '<div' + (a === 1 ? ' class="on"' : '') + '><span>' + P(a, 0) + '</span><span class="tr"><i class="f" style="width:' + v.fixo / mx * 100 + '%"></i><i class="k" style="width:' + v.com / mx * 100 + '%"></i><i class="g" style="width:' + v.bon / mx * 100 + '%"></i></span><b>' + R(v.total) + '</b></div>'; }).join('');
      });
      var ref = S.time[nivel].q ? nivel : (VEND.filter(function (c) { return S.time[c.id].q; })[0] || VEND[1]).id, nm = VEND.filter(function (c) { return c.id === ref; })[0].n;
      $('k-cmp').innerHTML = '<thead><tr><th>' + nm + '</th><th class="r">OTE</th><th class="r">Convencional</th></tr></thead><tbody>' + at.map(function (a) { return '<tr' + (a === 1 ? ' class="on"' : '') + '><td>' + P(a, 0) + '</td><td class="r">' + R(C.ganho(S, ref, m.por[ref], a, 'ote', 1).total) + '</td><td class="r">' + R(C.ganho(S, ref, m.por[ref], a, 'conv', 1).total) + '</td></tr>'; }).join('') + '</tbody>';
      var f = C.fecha(S, 1), al = ''; if (Math.abs(f.taxa * 100 - S.custo.pc) > 0.5) al += '<div class="av no">Na aba 1 você usou ' + N(S.custo.pc) + '% de comissão. Por este plano, ela custa ' + P(f.taxa) + ' da venda. <a href="#" data-a="usa-pc">Atualizar a aba 1</a></div>';
      if (ote && S.com.gat > 85) al += '<div class="av no">Gatilho acima de 85% desanima quem ainda pode recuperar o mês.</div>'; $('k-av').innerHTML = al;
    },
    bonus: function (x, m) {
      var n = C.nota(S), ote = S.com.modo === 'ote'; $('b-nota').textContent = P(n.total, 0);
      $('b-av').innerHTML = (ote ? '' : '<div class="av ne">Você escolheu o modelo convencional, que não usa este bônus na conta. Para pagar pela rotina, troque para OTE na aba 3.</div>') + (n.soma === 100 ? '' : '<div class="av no">Os pesos somam ' + N(n.soma) + '%. Ajuste para 100%.</div>');
      Object.keys(C.PILARES).forEach(function (p) { var k = n.pil[p]; $('bp-' + p).textContent = !k.peso ? 'Peso zero: este pilar não conta.' : k.atv < 0.8 ? 'Não paga: atividades em ' + P(k.atv, 0) + ', abaixo de 80%.' : 'Paga ' + P(k.fator, 0) + ' do pilar. ' + (k.fc === 1.2 ? 'A prova de venda passou da meta.' : k.fc === 1 ? 'A prova de venda está perto da meta.' : 'A prova de venda ficou fraca, paga metade.'); });
      $('b-lin').innerHTML = VEND.filter(function (c) { return S.time[c.id].q; }).map(function (c) { var g = C.ganho(S, c.id, m.por[c.id], 1, 'ote', n.total); return lin(c.n, R(g.bon) + ' de ' + R(g.bAlvo)); }).join('');
    },
    clt: function (x, m) {
      var txt = { simples: 'No Simples, o INSS da empresa já está no DAS. Na folha fica o FGTS.', presumido: '20% de INSS, 2% de RAT e 5,8% de terceiros. Pode mudar por setor.', anexo4: 'No anexo IV, a empresa paga 20% de INSS e o RAT fora do DAS.', outro: 'Use o percentual do seu contador.' }, a = S.com.at / 100;
      $('l-enc').textContent = txt[S.clt.regime] || txt.outro;
      var L = VEND.filter(function (c) { return S.time[c.id].q; });
      $('l-tab').innerHTML = '<thead><tr><th>Com ' + N(S.com.at) + '% da meta</th><th class="r">Recebe</th><th class="r">Custa</th></tr></thead><tbody>' + L.map(function (c) { var g = C.ganho(S, c.id, m.por[c.id], a, null || S.com.modo, 1), k = C.clt(S, g.fixo, g.com, g.bon); return '<tr><td>' + c.n + '</td><td class="r">' + R(g.total + k.dsr) + '</td><td class="r">' + R(k.total) + '</td></tr>'; }).join('') + '</tbody>';
      if (!L.length) { $('l-det').innerHTML = '<p class="m">Coloque vendedores na aba 1.</p>'; return; }
      var c = L.filter(function (z) { return z.id === nivel; })[0] || L[0], g = C.ganho(S, c.id, m.por[c.id], a, S.com.modo, 1), k = C.clt(S, g.fixo, g.com, g.bon);
      $('l-nt').textContent = 'Por dentro da conta: ' + c.n.toLowerCase();
      $('l-det').innerHTML = lin('Fixo', R(g.fixo)) + lin('Comissão', R(g.com)) + lin('Descanso semanal sobre a comissão', R(k.dsr)) + lin(S.clt.premio ? 'Bônus, como prêmio' : 'Bônus', R(g.bon)) + lin('INSS da empresa, RAT e terceiros', R(k.inss)) + lin('FGTS, 8%', R(k.fgts)) + lin('13º, um doze avos', R(k.p13)) + lin('Férias com um terço', R(k.fer)) + lin('Encargos sobre 13º e férias', R(k.encP)) + (k.multa ? lin('Multa do FGTS, guardada', R(k.multa)) : '') + lin('Custo total no mês', R(k.total), 't');
    },
    fecha: function (x, m) {
      var f = C.fecha(S, 1), ok = f.lucro >= S.meta.lucro - 1;
      $('f-n').innerHTML = [[R(f.venda), 'meta por mês'], [R(f.comercial), 'custo do comercial na meta'], [P(f.peso), 'da venda vai para o comercial'], [x.ven ? R(f.comercial / x.ven) : '–', 'custo por vendedor, com variável']].map(function (a) { return '<div><b>' + a[0] + '</b><span>' + a[1] + '</span></div>'; }).join('');
      $('f-sub').textContent = 'Modelo ' + (S.com.modo === 'ote' ? 'OTE' : 'convencional') + ', com todo o time no mesmo atingimento.';
      $('f-tab').innerHTML = '<thead><tr><th>Meta</th><th class="r">Venda</th><th class="r oc">Comercial</th><th class="r">Resultado</th></tr></thead><tbody>' + [0.7, 0.85, 1, 1.2].map(function (a) { var c = C.fecha(S, a); return '<tr' + (a === 1 ? ' class="on"' : '') + '><td>' + P(a, 0) + '</td><td class="r">' + R(c.venda) + '</td><td class="r oc">' + R(c.comercial) + '</td><td class="r' + (c.lucro < 0 ? ' ng' : '') + '">' + (c.lucro < 0 ? '−' + R(-c.lucro) : R(c.lucro)) + '</td></tr>'; }).join('') + '</tbody>';
      $('f-big').textContent = (f.lucro < 0 ? '−' : '') + R(Math.abs(f.lucro)); $('f-m').textContent = 'Você quer ' + R(S.meta.lucro) + ' de lucro por mês.';
      $('f-lin').innerHTML = lin('Margem da venda, ' + N(S.custo.mg) + '%', R(f.bruta)) + lin('Custo fixo do comercial', '−' + R(f.fixo)) + lin('Comissão, bônus e encargos', '−' + R(f.varia)) + lin('Outros custos fixos', '−' + R(S.meta.outros));
      $('f-av').innerHTML = !x.ven ? '<div class="av no">Coloque vendedores na aba 1.</div>' : ok ? '<div class="av"><b>A conta fecha.</b> Batendo a meta, a empresa paga tudo e sobra o lucro que você quer.</div>' : f.lucro >= 0 ? '<div class="av no"><b>Fecha, mas falta lucro.</b> São ' + R(S.meta.lucro - f.lucro) + ' a menos do que você quer. Reveja meta, margem ou custo.</div>' : '<div class="av no"><b>A conta não fecha.</b> Mesmo batendo a meta, faltam ' + R(-f.lucro) + ' por mês. Reveja meta, margem ou custo antes de combinar comissão.</div>';
    },
    regulamento: function (x, m) { $('g-txt').textContent = regul(x, m); }
  };
  var pt = function (v) { return R(v).replace(/\u00a0/g, ' '); };
  function regul(x, m) {
    var c = VEND.filter(function (z) { return z.id === nivel; })[0], q = S.com, mt = m.por[nivel] || 0, g = C.ganho(S, nivel, mt, 1, q.modo, 1), emp = S.reg.emp || '[EMPRESA]', ote = q.modo === 'ote', n = C.nota(S);
    var t = 'REGULAMENTO DO PLANO DE REMUNERAÇÃO VARIÁVEL\n' + emp + '\nFunção: ' + c.n + '\nVigência: a partir de ____/____/______, com revisão a cada 6 meses.\n\n1. REMUNERAÇÃO\n' + (ote ? 'Ao atingir 100% da meta mensal e dos indicadores de rotina, a remuneração total prevista é de ' + pt(g.total) + ' por mês:\n• Salário fixo: ' + pt(g.fixo) + ';\n• Comissão na meta: ' + pt(g.cAlvo) + ';\n• Bônus de rotina na meta: ' + pt(g.bAlvo) + '.' : 'A remuneração é composta por:\n• Salário fixo: ' + pt(g.fixo) + ';\n• Comissão: ' + N(q[nivel].pct) + '% sobre a venda;\n• Bônus por meta batida: ' + pt(q[nivel].bonus) + '.') +
      '\n\n2. META\nA meta média é de ' + pt(mt) + ' por mês. A meta de cada mês é entregue por escrito até o primeiro dia útil. Conta como venda o pedido faturado, com nota fiscal emitida no mês. Nas vendas a prazo, a comissão é paga na proporção do valor recebido (Lei 3.207/57).\n\n3. CÁLCULO DA COMISSÃO\n';
    t += ote ? '• Abaixo de ' + N(q.gat) + '% da meta: não há comissão no mês.\n• De ' + N(q.gat) + '% a 100%: a comissão é proporcional ao atingimento.\n• Acima de 100%: cada ponto a mais é pago ' + (q.acel === 1 ? 'na mesma proporção' : 'multiplicado por ' + N(q.acel)) + '.\n• ' + (q.teto ? 'Limite: ' + N(q.teto * 100) + '% da comissão na meta.' : 'Não há teto.') : '• A comissão incide sobre toda a venda do mês, sem mínimo.\n• O bônus é pago somente no mês em que a meta for batida.';
    var i = 4;
    if (ote && g.bAlvo > 0) { t += '\n\n4. BÔNUS DE ROTINA\nRemunera as atividades dos 4 pilares comerciais:\n' + Object.keys(C.PILARES).filter(function (p) { return n.pil[p].peso > 0; }).map(function (p) { return '• ' + C.PILARES[p] + ' (' + P(n.pil[p].peso, 0) + '): ' + C.IND.filter(function (k) { return k.p === p; }).map(function (k) { return k.n.toLowerCase() + ' (meta ' + N(q.m[k.id]) + (k.u || '') + ')'; }).join('; ') + '.'; }).join('\n') + '\nRegras: (a) só contam atividades registradas no CRM; (b) o pilar só é pago com pelo menos 80% das atividades; (c) se a prova de venda ficar abaixo de 70% da meta, o pilar paga metade; ao atingir 100%, paga 20% a mais; (d) o bônus total é limitado a 150% do valor combinado.\nNatureza: ' + (S.clt.premio ? 'prêmio por desempenho superior ao ordinariamente esperado (art. 457, §§ 2º e 4º, da CLT).' : 'parcela salarial, com os reflexos legais.'); i = 5; }
    t += '\n\n' + i++ + '. APURAÇÃO E PAGAMENTO\nApuração até o 3º dia útil do mês seguinte, pelos relatórios do CRM e do faturamento. Pagamento junto com o salário, em rubricas separadas, com o descanso semanal remunerado sobre as comissões (Súmula 27 do TST). As parcelas salariais variáveis entram na média para 13º salário, férias e FGTS.';
    t += '\n\n' + i++ + '. ESTORNO E DESLIGAMENTO\nNão há estorno de comissão já paga, salvo na insolvência do comprador (art. 7º da Lei 3.207/57). Vendas concluídas até o desligamento geram comissão, paga conforme o recebimento.';
    t += '\n\n' + i++ + '. ALTERAÇÕES\nMudanças que reduzam a remuneração dependem da concordância do colaborador e não podem lhe causar prejuízo (art. 468 da CLT).';
    t += '\n\n' + i + '. TRANSPARÊNCIA\nO colaborador acompanha o atingimento e os indicadores no CRM durante o mês. Divergências devem ser apontadas até o 5º dia útil após a apuração.\n\n\n______________________________\n' + emp + '\n\n\n______________________________\nColaborador(a)\n\nLocal e data: ______________________________\n\nModelo de referência. Valide com o contador e o jurídico trabalhista antes de assinar.';
    return t;
  }
  function resumo() { var x = C.custo(S), m = C.meta(S, x), f = C.fecha(S, 1); return ['PLANO COMERCIAL · CALCULADORAS' + (S.reg.emp ? ' · ' + S.reg.emp : ''), '', 'Time: ' + x.pes + ' pessoas, ' + x.ven + ' vendem', 'Custo fixo do comercial: ' + pt(x.total) + ' por mês', 'Cada vendedor precisa vender ' + pt(x.paga) + ' para se pagar', '', 'Meta do ano: ' + pt(m.ano), 'Média por mês: ' + pt(m.mes)].concat(VEND.filter(function (c) { return S.time[c.id].q; }).map(function (c) { return '• ' + c.n + ': meta de ' + pt(m.por[c.id]) + ', ganha ' + pt(C.ganho(S, c.id, m.por[c.id], 1, S.com.modo, 1).total) + ' na meta'; }), ['', 'Comercial na meta: ' + pt(f.comercial) + ', ou ' + P(f.peso) + ' da venda', 'Resultado na meta: ' + (f.lucro < 0 ? '-' : '') + pt(Math.abs(f.lucro)) + ' por mês']).join('\n'); }

  /* ---------- rotas ---------- */
  var rota = { it: null, sub: '' };
  function le() { var h = location.hash.slice(1) || 'inicio', p = h.split('-'), it = IT.filter(function (i) { return i.id === p[0]; })[0]; var subs = it ? (it.id === 'calculadoras' ? SUB1 : [['visao', 'Visão geral']].concat(it.subs)) : []; var s = subs.filter(function (z) { return z[0] === p[1]; })[0] || subs[0]; return { it: it || null, sub: s ? s[0] : '', subs: subs, s: s }; }
  function pintaNav() {
    var cur = rota.it ? rota.it.id : 'inicio';
    $('nav').innerHTML = '<a href="#inicio"' + (cur === 'inicio' ? ' aria-current="page"' : '') + '><span>★</span><span>Visão do plano</span></a>' + T.fases.map(function (f, k) { return '<h2>' + f[0] + '</h2>' + IT.map(function (i, n) { if (i.f !== k) return ''; var st = S.situ[i.id] || '', nm = (SITU.filter(function (z) { return z[0] === st; })[0] || [])[1] || 'Sem situação'; return '<a href="#' + i.id + '"' + (cur === i.id ? ' aria-current="page"' : '') + '><span>' + (n + 1) + '</span><span>' + i.n + '</span><span class="sin ' + st + '" role="img" aria-label="' + nm + '" title="' + nm + '"></span></a>'; }).join(''); }).join('');
    $('abre').innerHTML = '<span>' + (rota.it ? (IT.indexOf(rota.it) + 1) + '. ' + rota.it.n : 'Visão do plano') + '</span><span aria-hidden="true">☰</span>';
  }
  function progresso() { var n = { roda: 0, ajustar: 0, criar: 0 }; IT.forEach(function (i) { if (S.situ[i.id]) n[S.situ[i.id]]++; }); var falta = 12 - n.roda - n.ajustar - n.criar; return '<div class="pg"><div class="tr" aria-hidden="true"><i style="width:' + n.roda / 12 * 100 + '%;background:#00c864"></i><i style="width:' + n.ajustar / 12 * 100 + '%;background:#0c0c0f"></i><i style="width:' + n.criar / 12 * 100 + '%;background:#dd045d"></i></div><span>' + n.roda + ' já rodam, ' + n.ajustar + ' para ajustar, ' + n.criar + ' para criar' + (falta ? ', ' + falta + ' sem situação' : '') + '</span></div>'; }
  function pintaCab() {
    var i = rota.it;
    if (!i) { $('cab').innerHTML = '<h1>Plano comercial <span class="cx1">2027</span></h1><p>' + (empresa ? esc(empresa) + '. ' : '') + 'Doze entregas para o comercial rodar com método, a partir de onde a empresa está.</p>' + progresso(); return; }
    $('cab').innerHTML = '<h1>' + (IT.indexOf(i) + 1) + '. <span class="cx1">' + i.n + '</span></h1><p>' + i.oq + ' ' + i.pq + '</p><div class="sit"><span>Como está hoje?</span>' + seg('situ.' + i.id, SITU, S.situ[i.id] || '', 'Situação de ' + i.n) + '</div>';
  }
  function inicio() {
    return tt('O raio-x', 'do comercial', '', 'Marque com o dono como está cada entrega. O que já roda só é revisado, e o plano foca no que falta.') + '<div class="pilha dk">' + agora() + T.fases.map(function (f, k) { return '<section class="c"><h3>' + f[0] + '</h3><p>' + f[1] + '</p><div style="margin-top:14px">' + IT.map(function (i, n) { return i.f !== k ? '' : '<div class="rx"><div><a href="#' + i.id + '">' + (n + 1) + '. ' + i.n + '</a><p>Já roda quando: ' + i.roda.charAt(0).toLowerCase() + i.roda.slice(1) + '.</p></div>' + seg('situ.' + i.id, SITU, S.situ[i.id] || '', 'Situação de ' + i.n) + '</div>'; }).join('') + '</div></section>'; }).join('') + extras('inicio') + '</div>';
  }
  function outra(i, r) {
    var k = i.id + (r.sub === 'visao' ? '' : '-' + r.sub), mats = i.mats.length ? '<section class="c mt"><h3>Para usar agora</h3><p>Materiais da Unique que já ajudam nesta entrega.</p>' + i.mats.map(function (m) { return '<a href="' + m[1] + '" target="_blank" rel="noopener">' + m[0] + '</a>'; }).join('') + '</section>' : '';
    if (r.sub !== 'visao') return '<div class="pilha"><section class="c br"><h3 style="font-size:1.6rem">' + r.s[1] + '</h3><p>' + r.s[2] + '</p><p style="margin-top:14px"><b>Esta parte ainda vai ser montada com a Unique.</b> Enquanto isso, guarde aqui embaixo o que a empresa já tem sobre o assunto.</p></section>' + extras(k) + mats + '</div>';
    return '<div class="w5"><div><b>Quem</b>' + i.quem + '</div><div><b>Quando</b>' + i.quando + '</div><div><b>Por quê</b>' + i.pq + '</div><div><b>Pronta quando</b>' + i.roda + '</div></div><div class="pilha"><div class="dois">' + quadro(i) + '<section class="c mt"><h3>Partes desta entrega</h3>' + i.subs.map(function (s) { return '<a href="#' + i.id + '-' + s[0] + '">' + s[1] + '</a>'; }).join('') + '</section></div>' + mats + extras(k) + '</div>';
  }
  function abre(sobe) {
    rota = le(); var i = rota.it; pintaNav(); pintaCab(); $('nav').classList.remove('ab'); $('abre').setAttribute('aria-expanded', 'false');
    $('corpo').innerHTML = !i ? inicio() : '<nav class="sub" aria-label="Partes de ' + i.n + '">' + rota.subs.map(function (s) { return '<a href="#' + i.id + '-' + s[0] + '"' + (s[0] === rota.sub ? ' aria-current="page"' : '') + '>' + s[1] + '</a>'; }).join('') + '</nav>' + (i.id === 'calculadoras' ? TELA[rota.sub]() : outra(i, rota));
    document.title = (i ? i.n + ' · ' : '') + 'Plano comercial · Unique'; valores(); calcula(); pintaExtras(); pintaExe();
    if (window.PLANO_PREVIA) document.querySelectorAll('.imp').forEach(function (b) { b.hidden = true; });
    var at = document.querySelector('.sub [aria-current]'); if (at) at.parentNode.scrollLeft = at.offsetLeft - at.parentNode.offsetLeft - 40;
    if (sobe) { var y = i && rota.antes === i.id ? $('corpo').getBoundingClientRect().top + scrollY - 20 : 0; scrollTo({ top: y, behavior: 'instant' }); }
  }
  function pega(k) { return k.split('.').reduce(function (o, p) { return o[p]; }, S); }
  function poe(k, v) { var p = k.split('.'), u = p.pop(), o = p.reduce(function (a, b) { return a[b]; }, S); o[u] = v; }
  function valores() { document.querySelectorAll('[data-k]').forEach(function (e) { if (e !== document.activeElement) e.value = N(pega(e.dataset.k)); }); document.querySelectorAll('[data-s],[data-t]').forEach(function (e) { e.value = pega(e.dataset.s || e.dataset.t); }); }
  function calcula() { if (!rota.it || rota.it.id !== 'calculadoras') return; var x = C.custo(S), m = C.meta(S, x); F[rota.sub](x, m); F.ex(); }

  /* ---------- eventos ---------- */
  var PCT = /(\.enc|\.mg|\.pc|\.conv|\.orcCont|\.comp|\.gat)$/;
  document.addEventListener('input', function (e) {
    var t = e.target, k = t.dataset.k; if (k) { var v = num(t.value); if (PCT.test(k)) v = Math.min(100, v); poe(k, v); if (k === 'clt.enc') { S.clt.regime = 'outro'; $('i-clt.regime').value = 'outro'; } calcula(); salva(k.split('.')[0]); }
    else if (t.dataset.t) { poe(t.dataset.t, t.value); calcula(); salva('reg'); }
  });
  document.addEventListener('change', function (e) {
    var t = e.target; if (t.dataset.k) t.value = N(pega(t.dataset.k));
    else if (t.dataset.s) { var k = t.dataset.s; poe(k, k === 'clt.regime' ? t.value : Number(t.value)); if (k === 'clt.regime' && C.REGIME[t.value] != null) S.clt.enc = C.REGIME[t.value]; valores(); calcula(); salva(k.split('.')[0]); }
    else if (t.dataset.e && t.dataset.i && $('exe')) { mexe($('exe').dataset.i, function (L) { L[+t.dataset.i][t.dataset.e] = t.value; }); if (t.dataset.e === 's') { var n = t.dataset.i; pintaExe(); document.querySelector('[data-e=s][data-i="' + n + '"]').focus(); } }
    else if (t.name === 'mb') { S.meta.base = t.value; calcula(); salva('meta'); }
    else if (t.dataset.ck) { if (t.checked) S.feito[t.dataset.ck] = 1; else delete S.feito[t.dataset.ck]; salva('feito'); }
    else if (t.id === 'g-niv') { nivel = t.value; calcula(); }
  });
  document.addEventListener('focusin', function (e) { if (e.target.dataset && e.target.dataset.k) setTimeout(function () { try { e.target.select(); } catch (x) {} }, 0); });
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'ef') { e.preventDefault(); var a = $('ef-t').value.trim(); if (a) { mexe($('exe').dataset.i, function (L) { if (L.length < 60) L.push(acao({ t: a })); }); e.target.reset(); pintaExe(); $('ef-t').focus(); } return; }
    if (e.target.id !== 'nf') return; e.preventDefault(); var t = $('nf-t').value.trim(), l = $('nf-l').value.trim(), k = $('nts').dataset.e; if (!t) return;
    if (l && !/^(https?:\/\/|\/)/i.test(l)) l = 'https://' + l; if ((S.extra[k] || []).length >= 60) { $('nf-m').textContent = 'Chegou a 60 anotações aqui. Apague alguma para continuar.'; return; }
    (S.extra[k] = S.extra[k] || []).push({ t: t, l: l, por: eu, em: hoje() }); e.target.reset(); $('nf-m').textContent = ''; pintaExtras(); salva('extra.' + k); $('nf-t').focus();
  });
  function copia(t) { var m = $('cp-m'); navigator.clipboard.writeText(t).then(function () { m.textContent = 'Copiado. É só colar no WhatsApp ou no e-mail.'; }, function () { m.textContent = 'O navegador não deixou copiar. Selecione o texto e copie.'; }); }
  var conf = 0;
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-q],[data-seg],[data-a],#abre'); if (!b) return;
    if (b.id === 'abre') { var o = $('nav').classList.toggle('ab'); b.setAttribute('aria-expanded', o); return; }
    if (b.dataset.q) { var q = S.time[b.dataset.q]; q.q = Math.min(99, Math.max(0, q.q + Number(b.dataset.n))); calcula(); salva('time'); return; }
    if (b.dataset.seg) { var p = b.dataset.seg.split('.'), v = b.dataset.v; if (p[0] === 'situ' && S.situ[p[1]] === v) delete S.situ[p[1]]; else S[p[0]][p[1]] = v; document.querySelectorAll('[data-seg="' + b.dataset.seg + '"]').forEach(function (z) { z.setAttribute('aria-pressed', S[p[0]][p[1]] === z.dataset.v); }); if (p[0] === 'situ') { pintaNav(); if (!rota.it) pintaCab(); } calcula(); salva(p[0]); return; }
    var a = b.dataset.a;
    if (a === 'usa-pc') { e.preventDefault(); S.custo.pc = Math.round(C.fecha(S, 1).taxa * 1000) / 10; valores(); calcula(); salva('custo'); }
    if (a === 'tira') { S.extra[$('nts').dataset.e].splice(Number(b.dataset.i), 1); pintaExtras(); salva('extra.' + $('nts').dataset.e); }
    if (a === 'tira-ac') { mexe($('exe').dataset.i, function (L) { L.splice(Number(b.dataset.i), 1); }); pintaExe(); }
    if (a === 'imprime') window.print();
    if (a === 'copia-reg') copia($('g-txt').textContent);
    if (a === 'copia-fecha') copia(resumo());
    if (a === 'zera' || a === 'volta') {
      if (a === 'volta' && conf !== 1) { conf = 1; b.textContent = 'Apagar os meus números?'; setTimeout(function () { conf = 0; F.ex(); }, 5000); return; } conf = 0; var d = C.padrao();
      if (a === 'zera') { Object.keys(d.time).forEach(function (k) { d.time[k].q = 0; d.time[k].s = 0; }); ['ben', 'gente', 'alug', 'contas', 'crm', 'tel', 'equip', 'ext', 'enc', 'mg'].forEach(function (k) { d.custo[k] = 0; }); d.meta.hist = d.meta.hist.map(function () { return 0; }); ['outros', 'lucro', 'orc', 'conv', 'ticket', 'orcCont', 'manual'].forEach(function (k) { d.meta[k] = 0; }); }
      ['time', 'custo', 'meta'].forEach(function (k) { S[k] = d[k]; salva(k); }); valores(); calcula();
    }
  });
  addEventListener('hashchange', function () { var antes = rota.it && rota.it.id; abre(false); rota.antes = antes; var y = rota.it && antes === rota.it.id ? $('corpo').getBoundingClientRect().top + scrollY - 16 : 0; scrollTo({ top: y, behavior: 'instant' }); });
  abre(false);

  /* ---------- dados da empresa no servidor ---------- */
  function monta(d) { var o = {}; Object.keys(d || {}).forEach(function (k) { var q = k.split('.'); if (q[1]) (o[q[0]] = o[q[0]] || {})[q[1]] = d[k]; else o[k] = d[k]; }); return o; }
  function busca(primeira) {
    fetch('/api/area?a=plano&e=' + encodeURIComponent(slug), { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.json().then(function (j) { j.st = r.status; return j; }); }).then(function (r) {
      if (r.st === 403) { S = base(); try { localStorage.removeItem(CHAVE); } catch (e) {} $('cab').innerHTML = '<h1>Só para <span class="cx1">gestores</span></h1><p>O plano tem salários e resultados da empresa. Peça acesso a um ADM da sua empresa.</p>'; $('nav').hidden = $('abre').hidden = true; $('corpo').innerHTML = ''; return; }
      if (!r.ok || (!primeira && (Object.keys(sujo).length || digitando()))) return;
      servidor = true; empresa = r.empresa || ''; eu = r.eu || ''; var tem = Object.keys(r.dados || {}).length; S = junta(base(), monta(r.dados));
      if (!S.reg.emp) S.reg.emp = empresa; try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) {}
      abre(false); aviso(tem ? 'Última mudança: ' + (r.por ? r.por + ', ' : '') + dia(String(r.em || '').slice(0, 10)).slice(0, 5) : 'Tudo fica salvo para a empresa');
    }).catch(function () { if (primeira) aviso('Sem conexão. Salvando neste aparelho'); });
  }
  function digitando() { var a = document.activeElement; return !!(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)); }
  if (slug && !window.PLANO_PREVIA) { busca(true); document.addEventListener('visibilitychange', function () { if (!document.hidden && servidor) busca(false); }); }
})();
