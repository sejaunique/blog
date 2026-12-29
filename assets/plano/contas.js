/* Plano comercial · contas da entrega 1 (Calculadoras). Só matemática, sem tela: dá para testar no Node.
   Mesmas regras de O Preço do Vendedor (custo da cadeira) e do Bate Meta (comissão, bônus e CLT). */
(function (raiz) {
  'use strict';
  var CARGOS = [
    { id: 'jr', n: 'Vendedor júnior', vende: 1 }, { id: 'pl', n: 'Vendedor pleno', vende: 1 }, { id: 'sr', n: 'Vendedor sênior', vende: 1 },
    { id: 'sdr', n: 'SDR' }, { id: 'soc', n: 'Social selling' }, { id: 'sup', n: 'Supervisor' }, { id: 'ger', n: 'Gerente' }, { id: 'out', n: 'Outro cargo' }
  ];
  var MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  var PILARES = { pros: 'Prospecção', nutr: 'Nutrição', fide: 'Fidelização', recu: 'Recuperação' };
  /* t: a = atividade, c = prova de venda */
  var IND = [
    { id: 'p1', p: 'pros', t: 'a', n: 'Abordagens ativas novas', u: '' }, { id: 'p2', p: 'pros', t: 'a', n: 'Reuniões ou visitas realizadas', u: '' }, { id: 'p3', p: 'pros', t: 'c', n: 'Clientes novos com 1º pedido', u: '' },
    { id: 'n1', p: 'nutr', t: 'a', n: 'Leads respondidos em até 5 min', u: '%' }, { id: 'n2', p: 'nutr', t: 'a', n: 'Orçamentos com os 3 retornos feitos', u: '%' }, { id: 'n3', p: 'nutr', t: 'c', n: 'Leads que viraram venda', u: '%' },
    { id: 'f1', p: 'fide', t: 'a', n: 'Clientes da carteira contatados', u: '' }, { id: 'f2', p: 'fide', t: 'a', n: 'Pós-venda feito 7 dias depois', u: '%' }, { id: 'f3', p: 'fide', t: 'c', n: 'Clientes que recompraram', u: '' },
    { id: 'r1', p: 'recu', t: 'a', n: 'Clientes parados contatados', u: '' }, { id: 'r2', p: 'recu', t: 'a', n: 'Orçamentos parados retomados', u: '' }, { id: 'r3', p: 'recu', t: 'c', n: 'Clientes parados que voltaram', u: '' }
  ];
  var REGIME = { simples: 0, presumido: 27.8, anexo4: 22 };

  function padrao() {
    return {
      time: { jr: { q: 1, s: 2000 }, pl: { q: 2, s: 2200 }, sr: { q: 1, s: 2500 }, sdr: { q: 0, s: 2500 }, soc: { q: 0, s: 2100 }, sup: { q: 1, s: 4000 }, ger: { q: 0, s: 7000 }, out: { q: 0, s: 2000 } },
      custo: { enc: 40, ben: 600, gente: 25, alug: 6000, contas: 1800, crm: 900, tel: 400, equip: 4500, vida: 36, ext: 500, mg: 30, pc: 5 },
      meta: { hist: [180000, 190000, 220000, 215000, 240000, 235000, 210000, 230000, 245000, 260000, 310000, 225000], cresc: 15, outros: 28000, lucro: 12000, orc: 45, conv: 30, ticket: 5000, orcCont: 25, dias: 22, base: 'hist', manual: 250000, peso: { jr: 0.5, pl: 1, sr: 2 } },
      com: { modo: 'ote', apoio: 0, at: 90, gat: 70, acel: 1.5, teto: 0, comp: 25,
        jr: { ote: 2800, pct: 2, bonus: 200 }, pl: { ote: 3800, pct: 2, bonus: 400 }, sr: { ote: 5700, pct: 2, bonus: 800 },
        w: { pros: 25, nutr: 25, fide: 25, recu: 25 },
        m: { p1: 200, p2: 12, p3: 3, n1: 90, n2: 100, n3: 20, f1: 60, f2: 90, f3: 15, r1: 40, r2: 20, r3: 3 },
        v: { p1: 180, p2: 13, p3: 2, n1: 85, n2: 90, n3: 22, f1: 64, f2: 80, f3: 16, r1: 34, r2: 22, r3: 4 } },
      clt: { regime: 'presumido', enc: 27.8, du: 25, df: 5, premio: 0, multa: 0 },
      reg: { emp: '', cid: '' }
    };
  }

  function custo(S) {
    var c = S.custo, pes = 0, ven = 0, sal = 0;
    CARGOS.forEach(function (g) { var t = S.time[g.id]; pes += t.q; if (g.vende) ven += t.q; sal += t.q * t.s; });
    var enc = sal * c.enc / 100, ben = c.ben * pes, pessoas = sal + enc + ben;
    var emp = Math.max(c.gente, pes), parte = emp ? pes / emp : 0, espaco = (c.alug + c.contas) * parte;
    var equip = c.vida > 0 ? c.equip * pes / c.vida : 0, ferr = c.crm + c.tel + equip + c.ext;
    var total = pessoas + espaco + ferr, cadeira = ven ? total / ven : 0, mgLiq = Math.max(0, (c.mg - c.pc) / 100);
    return { pes: pes, ven: ven, sal: sal, enc: enc, ben: ben, pessoas: pessoas, emp: emp, parte: parte, espaco: espaco, equip: equip, ferr: ferr, total: total, cadeira: cadeira, mgLiq: mgLiq, paga: mgLiq > 0 ? cadeira / mgLiq : 0 };
  }

  function meta(S, x) {
    x = x || custo(S);
    var m = S.meta, soma = m.hist.reduce(function (a, b) { return a + b; }, 0);
    var hist = soma * (1 + m.cresc / 100) / 12;
    var nec = x.mgLiq > 0 ? (m.outros + x.total + m.lucro) / x.mgLiq : 0;
    var cap = x.ven * m.orc * m.conv / 100 * m.ticket;
    var mes = m.base === 'nec' ? nec : m.base === 'manual' ? m.manual : hist, ano = mes * 12;
    var dist = m.hist.map(function (h) { return soma > 0 ? ano * h / soma : mes; });
    var pontos = 0; ['jr', 'pl', 'sr'].forEach(function (k) { pontos += S.time[k].q * m.peso[k]; });
    var por = {}; ['jr', 'pl', 'sr'].forEach(function (k) { por[k] = pontos > 0 ? mes * m.peso[k] / pontos : 0; });
    var ped = m.ticket > 0 ? mes / m.ticket : 0, orc = m.conv > 0 ? ped / (m.conv / 100) : 0, cont = m.orcCont > 0 ? orc / (m.orcCont / 100) : 0;
    return { soma: soma, hist: hist, nec: nec, cap: cap, mes: mes, ano: ano, dist: dist, pontos: pontos, por: por, ped: ped, orc: orc, cont: cont, orcVend: x.ven ? orc / x.ven : 0, contDia: x.ven && m.dias > 0 ? cont / x.ven / m.dias : 0 };
  }

  /* bônus dos 4 pilares: nota de 0 a 1,5 */
  function nota(S) {
    var c = S.com, soma = 0, out = { pil: {}, total: 0 };
    Object.keys(PILARES).forEach(function (k) { soma += c.w[k]; });
    Object.keys(PILARES).forEach(function (k) {
      var at = [], conv = 1;
      IND.forEach(function (i) { if (i.p !== k) return; var r = c.m[i.id] > 0 ? c.v[i.id] / c.m[i.id] : 0; if (i.t === 'c') conv = r; else at.push(Math.min(r, 1.2)); });
      var a = at.reduce(function (p, q) { return p + q; }, 0) / (at.length || 1), fc = conv >= 1 ? 1.2 : conv >= 0.7 ? 1 : 0.5, peso = soma > 0 ? c.w[k] / soma : 0;
      var f = a < 0.8 ? 0 : Math.min(a * fc, 1.5);
      out.pil[k] = { atv: a, conv: conv, fc: fc, fator: f, peso: peso }; out.total += peso * f;
    });
    out.soma = soma; out.total = Math.min(out.total, 1.5);
    return out;
  }

  /* quanto o cargo ganha com um atingimento (1 = 100% da meta). bonusNota: 1 = bônus no alvo */
  function ganho(S, cargo, metaMes, at, modo, bonusNota) {
    var c = S.com, p = c[cargo], fixo = S.time[cargo].s, com = 0, bon = 0, alvoVar, cAlvo, bAlvo;
    if (modo === 'conv') {
      com = metaMes * at * p.pct / 100; bon = at >= 1 ? p.bonus : 0; cAlvo = metaMes * p.pct / 100; bAlvo = p.bonus;
    } else {
      alvoVar = Math.max(0, p.ote - fixo); bAlvo = alvoVar * c.comp / 100; cAlvo = alvoVar - bAlvo;
      if (at >= c.gat / 100) { com = at <= 1 ? cAlvo * at : cAlvo + cAlvo * (at - 1) * c.acel; if (c.teto > 0) com = Math.min(com, cAlvo * c.teto); }
      bon = bAlvo * (bonusNota == null ? 1 : bonusNota);
    }
    return { fixo: fixo, com: com, bon: bon, total: fixo + com + bon, cAlvo: cAlvo, bAlvo: bAlvo, alvo: fixo + cAlvo + bAlvo };
  }

  /* custo do vendedor para a empresa na CLT */
  function clt(S, fixo, com, bon) {
    var k = S.clt, enc = k.enc / 100, dsr = com / Math.max(1, k.du) * k.df, premio = !!k.premio;
    var rem = fixo + com + dsr + (premio ? 0 : bon), inss = rem * enc, fgts = rem * 0.08, p13 = rem / 12, fer = rem / 12 * 4 / 3, encP = (p13 + fer) * (enc + 0.08);
    var multa = k.multa ? (fgts + (p13 + fer) * 0.08) * 0.4 : 0;
    return { dsr: dsr, rem: rem, inss: inss, fgts: fgts, p13: p13, fer: fer, encP: encP, multa: multa, premio: premio ? bon : 0, total: rem + inss + fgts + p13 + fer + encP + multa + (premio ? bon : 0) };
  }
  /* só a parte variável, já com DSR, encargos e provisões */
  function variavel(S, g) { return clt(S, g.fixo, g.com, g.bon).total - clt(S, g.fixo, 0, 0).total; }

  /* a empresa inteira, com o time todo no mesmo atingimento */
  function fecha(S, at, modo) {
    var x = custo(S), m = meta(S, x), v = 0;
    ['jr', 'pl', 'sr'].forEach(function (k) { if (S.time[k].q) v += S.time[k].q * variavel(S, ganho(S, k, m.por[k], at, modo || S.com.modo, 1)); });
    v += S.com.apoio;
    var venda = m.mes * at, comercial = x.total + v, bruta = venda * S.custo.mg / 100, contrib = bruta - comercial;
    return { venda: venda, fixo: x.total, varia: v, taxa: venda > 0 ? v / venda : 0, comercial: comercial, peso: venda > 0 ? comercial / venda : 0, bruta: bruta, contrib: contrib, lucro: contrib - S.meta.outros };
  }
  raiz.PlanoContas = { CARGOS: CARGOS, MESES: MESES, PILARES: PILARES, IND: IND, REGIME: REGIME, padrao: padrao, custo: custo, meta: meta, nota: nota, ganho: ganho, clt: clt, variavel: variavel, fecha: fecha };
  if (typeof module !== 'undefined') module.exports = raiz.PlanoContas;
})(typeof window !== 'undefined' ? window : globalThis);
