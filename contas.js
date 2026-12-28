"use strict";
/* Contas do Meu Dinheiro: só números, datas e dados. Nada aqui mexe na tela.
   Dá para testar fora do celular com: node testes/contas.test.js */
(function (raiz) {
  /* ---------- tabelas ---------- */
  const ALIQUOTAS = [0.075, 0.09, 0.12, 0.14];
  const TABELA = { ano: 2026, inss: [1621, 2902.84, 4354.27, 8475.55] };
  // faixas: [até esta base, alíquota, parcela a deduzir]
  const IR = {
    ano: 2026,
    faixas: [[2428.8, 0, 0], [2826.65, 0.075, 182.16], [3751.05, 0.15, 394.16], [4664.68, 0.225, 675.49], [Infinity, 0.275, 908.73]],
    simplificado: 607.2,
    isentoAte: 5000,
    reduzAte: 7350,
    reducao: 978.62,
    fator: 0.133145
  };
  const BASICAS = ["Comida", "Transporte", "Contas", "Casa", "Saúde", "Compras", "Lazer", "Outros"], CATEGORIAS = [...BASICAS], MAXCATS = 4;
  /** As categorias que a pessoa criou entram antes de Outros. A lista é a mesma em todo o app, por isso muda no lugar. */
  function usaCats(cats) { CATEGORIAS.splice(0, CATEGORIAS.length, ...BASICAS.slice(0, -1), ...(cats || []).map(c => c.nome), "Outros"); }
  const NOME_CAT = /^[\p{L}\d][\p{L}\d -]*$/u;
  function lerCats(l) {
    const visto = new Set(BASICAS.map(simples));
    return (Array.isArray(l) ? l : []).filter(c => { const n = c && typeof c.nome === "string" ? c.nome.trim() : "", k = simples(n); if (!n || n.length > 12 || !NOME_CAT.test(n) || visto.has(k)) return false; visto.add(k); return true; }).slice(0, MAXCATS).map(c => ({ id: texto(c.id, "c-" + simples(c.nome)), nome: c.nome.trim(), ic: /^[a-zA-Z]{2,12}$/.test(c.ic) ? c.ic : "etiqueta", cor: Number.isInteger(c.cor) && c.cor >= 0 && c.cor < MAXCATS ? c.cor : 0 }));
  }
  const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

  /* ---------- números ---------- */
  const cent = v => Math.round((v + Number.EPSILON) * 100) / 100;
  const soma = (lista, f) => cent(lista.reduce((t, x) => t + f(x), 0));
  const fmt = v => Number(v).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmtHoras = h => Number(h).toLocaleString("pt-BR", { maximumFractionDigits: 2, useGrouping: false });
  /** Lê "1.234,56", "1.200" ou "25,9". Devolve null se não for um valor. */
  function valor(texto) {
    let t = String(texto == null ? "" : texto).replace(/[R$\s\u00a0]/g, "");
    if (!t) return null;
    if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
    const n = Number(t);
    return Number.isFinite(n) && n >= 0 ? cent(n) : null;
  }

  /* ---------- datas (sempre no formato 2027-01-05) ---------- */
  const p2 = n => String(n).padStart(2, "0");
  const iso = d => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
  const dataDe = s => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  const ehData = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && iso(dataDe(s)) === s;
  const somaDias = (s, n) => { const d = dataDe(s); d.setDate(d.getDate() + n); return iso(d); };
  const diasEntre = (a, b) => Math.round((dataDe(b) - dataDe(a)) / 864e5);
  const somaMes = (m, n) => iso(new Date(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)).slice(0, 7);
  const mesesEntre = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7));
  const ultimoDia = m => new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate();
  const noMes = (m, dia) => m + "-" + p2(Math.min(dia, ultimoDia(m)));
  const nomeMes = m => MESES[+m.slice(5, 7) - 1] + " de " + m.slice(0, 4);

  /** Faz a conta uma vez só para cada valor. */
  const guarda = f => { const feitos = {}; return x => feitos[x] || (feitos[x] = f(x)); };
  /** Feriados nacionais do ano: { "2027-01-01": "Ano-novo", ... } */
  const feriados = guarda(ano => {
    // data da Páscoa (algoritmo de Meeus)
    const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4;
    const g = Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const l = (32 + 2 * e + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const n = h + l - 7 * m + 114;
    const pascoa = ano + "-" + p2(Math.floor(n / 31)) + "-" + p2(n % 31 + 1);
    const f = {};
    [["01-01", "Ano-novo"], ["04-21", "Tiradentes"], ["05-01", "Dia do Trabalho"], ["09-07", "Independência"], ["10-12", "Nossa Senhora Aparecida"],
      ["11-02", "Finados"], ["11-15", "Proclamação da República"], ["11-20", "Consciência Negra"], ["12-25", "Natal"]]
      .forEach(([dia, nome]) => { f[ano + "-" + dia] = nome; });
    f[somaDias(pascoa, -2)] = "Sexta-feira Santa";
    return f;
  });
  /** Quantos dias úteis (segunda a sábado) e quantos domingos e feriados o mês tem. */
  const diasDoMes = guarda(m => {
    const f = feriados(+m.slice(0, 4));
    let uteis = 0, descanso = 0;
    for (let d = 1; d <= ultimoDia(m); d++) {
      const s = noMes(m, d);
      if (dataDe(s).getDay() === 0 || f[s]) descanso++; else uteis++;
    }
    return { uteis, descanso };
  });

  /* ---------- salário ---------- */
  function inss(bruto, limites) {
    let total = 0, antes = 0;
    limites.forEach((lim, i) => {
      if (bruto > antes) total += (Math.min(bruto, lim) - antes) * ALIQUOTAS[i];
      antes = lim;
    });
    return cent(total);
  }
  function irrf(bruto, descontoInss) {
    if (bruto <= IR.isentoAte) return 0;
    const base = bruto - Math.max(descontoInss, IR.simplificado);
    const faixa = IR.faixas.find(f => base <= f[0]);
    let v = cent(Math.max(0, base * faixa[1] - faixa[2]));
    if (bruto <= IR.reduzAte) v = Math.max(0, v - cent(IR.reducao - IR.fator * bruto));
    return cent(v);
  }
  /** Soma as horas do mês, pelos dias marcados ou pelo que foi digitado. */
  function horas(dados) {
    const r = { h100: 0, h70: 0, d100: 0, d70: 0 };
    if (dados.modo === "horas") { r.h100 = dados.h100; r.h70 = dados.h70; return r; }
    Object.values(dados.dias).forEach(d => {
      if (d.t === 100) { r.h100 += d.h; r.d100++; } else { r.h70 += d.h; r.d70++; }
    });
    r.h100 = cent(r.h100); r.h70 = cent(r.h70);
    return r;
  }
  /* A Emenda 141/2026 baixou a jornada para 42 horas em 16/12/2026 e para 40 em 16/12/2027. O Decreto 13.173/2026 diz por quantas
     horas o salário é dividido em cada fase, e que vale sempre o número menor. As horas de antes continuam na conta de antes. */
  const LEI = [["2027-12-16", 200], ["2026-12-16", 210]];
  let deAntes = false; // liga só dentro de regrasNovas(), para saber como a conta era
  const divisorEm = (cfg, d) => { const x = cfg.lei === false || deAntes ? null : LEI.find(([de]) => d >= de); return x ? Math.min(cfg.divisor, x[1]) : cfg.divisor; };
  const horaEm = (cfg, d) => cfg.bruto / divisorEm(cfg, d);
  /** O dia de verdade de um dia marcado ("05"), dentro da folha m. */
  const diaNaFolha = (cfg, m, d) => { const b = cfg.depois ? somaMes(m, -1) : m; return (cfg.fecha && +d > cfg.fecha ? somaMes(b, -1) : b) + "-" + d; };
  const comecoDaFolha = (cfg, m) => { const b = cfg.depois ? somaMes(m, -1) : m; return cfg.fecha ? somaDias(noMes(somaMes(b, -1), cfg.fecha), 1) : b + "-01"; };
  function salario(cfg, m, dados, tabela, periodo) {
    const h = horas(dados), por = {}, poe = (div, t, n) => { if (n) { const x = por[div] = por[div] || { div, h100: 0, h70: 0 }; x[t === 100 ? "h100" : "h70"] += n; } };
    if (dados.modo === "horas") { const div = divisorEm(cfg, comecoDaFolha(cfg, m)); poe(div, 100, h.h100); poe(div, 70, h.h70); } // só o total: vale a regra do começo da folha
    else Object.entries(dados.dias).forEach(([d, x]) => poe(divisorEm(cfg, diaNaFolha(cfg, m, d)), x.t, x.h));
    const partes = Object.values(por).sort((a, b) => b.div - a.div), hora = cfg.bruto / (partes.length ? partes[partes.length - 1].div : divisorEm(cfg, comecoDaFolha(cfg, m)));
    const e100 = cent(partes.reduce((s, x) => s + cfg.bruto / x.div * 2 * x.h100, 0)), e70 = cent(partes.reduce((s, x) => s + cfg.bruto / x.div * 1.7 * x.h70, 0));
    const cal = periodo || diasDoMes(m);
    const dsr = cfg.dsr ? cent((e100 + e70) / cal.uteis * cal.descanso) : 0;
    const total = cent(cfg.bruto + e100 + e70 + dsr);
    const vInss = dados.inssReal != null ? dados.inssReal : inss(total, tabela.inss);
    const vIr = dados.irReal != null ? dados.irReal : irrf(total, vInss);
    const vt = cfg.vt ? cent(cfg.bruto * 0.06) : 0;
    const liquido = cent(total - vInss - vIr - vt - cfg.outros);
    const adiant = cent(cfg.bruto * 0.4);
    return {
      ...h, hora, partes, tabela, e100, e70, dsr, total, inss: vInss, ir: vIr, vt, outros: cfg.outros, liquido, adiant, resto: cent(liquido - adiant),
      uteis: cal.uteis, descanso: cal.descanso,
      dataA: diaDoAdiant(cfg, m), dataR: diaDoResto(cfg, m),
      tabelaVelha: +m.slice(0, 4) > tabela.ano
    };
  }

  /* ---------- 13º, férias e FGTS ---------- */
  /** A tabela do INSS de um ano. A digitada pela pessoa vale mais; sem ela, o app calcula pela regra da lei:
      a primeira faixa é o salário mínimo e as outras sobem com o INPC do ano anterior. */
  function tabelaDe(D, ano) {
    const t = D.tabela, a = ano || +iso(new Date()).slice(0, 4);
    if (deAntes) return t || TABELA;
    if (t && t.ano === a) return t;
    if (a <= TABELA.ano) return TABELA;
    const auto = tabelaAuto(D, a);
    return auto && !(t && t.ano > auto.ano) ? auto : t && t.ano <= a ? t : TABELA;
  }
  const MINIMO = { "2027-01": 1743 }; // Decreto 13.219/2026
  /** Junta os índices mensais [["2026-11", 0.41], …]: quanto subiu em n meses até o mês "ate", ou até o último que saiu. */
  function subiu(serie, n, ate) {
    const l = (serie || []).filter(x => !ate || x[0] <= ate).slice(-n);
    return l.length < n ? null : { v: l.reduce((p, x) => p * (1 + x[1] / 100), 1) - 1, ate: l[l.length - 1][0] };
  }
  const precosDe = D => (D.mercado && D.mercado.precos) || BASE.precos;
  function tabelaAuto(D, ano) {
    const p = precosDe(D);
    let t = { ano: TABELA.ano, inss: TABELA.inss };
    for (let a = TABELA.ano + 1; a <= ano; a++) {
      const x = subiu(p.inpc, 12, a - 1 + "-12"), min = (p.minimo.find(y => y[0] === a + "-01") || [0, MINIMO[a + "-01"]])[1];
      if (!x || x.ate < a - 1 + "-10") return t.ano > TABELA.ano ? t : null; // ainda não dá para dizer
      const f = 1 + Math.round(x.v * 1e4) / 1e4, l = t.inss.map((v, i) => cent(i ? v * f : min || v * f));
      t = { ano: a, inss: l, auto: true, previa: x.ate !== a - 1 + "-12" };
    }
    return t;
  }
  /** Mês em que foram feitas as horas extras pagas na folha m. Em algumas empresas elas caem um mês depois. */
  const horasDe = (D, m) => (D.sal.depois ? somaMes(m, -1) : m);
  /** A folha de um mês: salário, horas extras e descontos. */
  const folha = (D, m) => salario(D.sal, m, dadosDaFolha(D, m), tabelaDe(D, +m.slice(0, 4)), diasDaFolha(D, m));
  /** Os dias que entram na folha m. Se ela fecha no dia 20, vão do dia 21 do mês anterior ao dia 20. */
  function periodo(D, m) {
    const b = horasDe(D, m), f = D.sal.fecha;
    return f ? { de: somaDias(noMes(somaMes(b, -1), f), 1), ate: noMes(b, f) } : { de: b + "-01", ate: noMes(b, 31) };
  }
  /** Em qual folha entra um dia trabalhado. */
  function folhaDoDia(D, d) {
    const m = D.sal.fecha && +d.slice(8) > D.sal.fecha ? somaMes(d.slice(0, 7), 1) : d.slice(0, 7);
    return D.sal.depois ? somaMes(m, 1) : m;
  }
  /** As horas de uma folha: os dias marcados dentro do período dela, ou o total que a pessoa digitou. */
  function dadosDaFolha(D, m) {
    const b = horasDe(D, m), x = D.sal.meses[b] || mesNovo(), f = D.sal.fecha, antes = D.sal.meses[somaMes(b, -1)];
    if (!f || x.modo === "horas") return x;
    const dias = Object.fromEntries([...Object.entries(x.dias).filter(([d]) => +d <= f), ...Object.entries(antes ? antes.dias : {}).filter(([d]) => +d > f)]);
    return { ...x, dias };
  }
  /** Dias úteis e de descanso entre duas datas, para o DSR. */
  const contaDias = guarda(k => {
    const ate = k.slice(10), r = { uteis: 0, descanso: 0 };
    for (let d = k.slice(0, 10); d <= ate; d = somaDias(d, 1)) if (dataDe(d).getDay() === 0 || feriados(+d.slice(0, 4))[d]) r.descanso++; else r.uteis++;
    return r;
  });
  const diasDaFolha = (D, m) => { if (!D.sal.fecha) return diasDoMes(m); const p = periodo(D, m); return contaDias(p.de + p.ate); };
  /** Muda quando as horas extras são pagas. O que já foi lançado e não caiu acompanha, e os descontos digitados ficam na folha deles. */
  function mudaDepois(D, depois) {
    mudaRegra(D, () => {
      const reais = Object.entries(D.sal.meses).filter(([, x]) => x.inssReal != null || x.irReal != null).map(([m, x]) => {
        const r = [D.sal.depois ? somaMes(m, 1) : m, { inssReal: x.inssReal, irReal: x.irReal }];
        x.inssReal = x.irReal = null;
        return r;
      });
      D.sal.depois = depois;
      reais.forEach(([f, x]) => { const m = horasDe(D, f); D.sal.meses[m] = Object.assign(D.sal.meses[m] || mesNovo(), x); });
    });
  }
  /** Muda o salário, os dias marcados ou uma regra da folha. O que já estava lançado, não caiu e não foi mexido à mão acompanha a conta nova. */
  function mudaRegra(D, muda) {
    const REF = /^(\d{4}-\d{2})-([ar])$/, de = (r, f) => (REF.exec(r.ref)[2] === "a" ? { data: f.dataA, prev: f.adiant } : { data: f.dataR, prev: f.resto });
    const abertos = D.receb.filter(r => r.real == null && REF.test(r.ref)).filter(r => { const x = de(r, folha(D, REF.exec(r.ref)[1])); return x.data === r.data && x.prev === r.prev; });
    muda();
    abertos.forEach(r => Object.assign(r, de(r, folha(D, REF.exec(r.ref)[1]))));
  }
  /** Roda uma vez em cada aparelho: o que já estava lançado com a conta antiga, e ninguém mexeu, passa para a nova. */
  function regrasNovas(D) {
    const REF = /^(\d{4}-\d{2})-([ar])$/, de = r => { const x = REF.exec(r.ref), f = folha(D, x[1]); return x[2] === "a" ? f.adiant : f.resto; }, l = D.receb.filter(r => r.real == null && REF.test(r.ref)), era = deAntes;
    deAntes = true;
    const iguais = l.filter(r => de(r) === r.prev);
    deAntes = era;
    return iguais.filter(r => { const v = de(r), mudou = v !== r.prev; r.prev = v; return mudou; }).length;
  }
  const extrasDe = f => cent(f.e100 + f.e70 + f.dsr);
  /** O prazo cai em fim de semana ou feriado? Vale o dia útil anterior. */
  const ateUtil = d => { while ([0, 6].includes(dataDe(d).getDay()) || feriados(+d.slice(0, 4))[d]) d = somaDias(d, -1); return d; };
  /** O quinto dia útil do mês, como manda a lei: sábado conta, domingo e feriado não. Se cair no sábado, o dinheiro entra na sexta. */
  const quintoUtil = guarda(m => {
    const f = feriados(+m.slice(0, 4));
    let d = 0;
    for (let n = 0; n < 5;) { d++; const s = noMes(m, d); if (dataDe(s).getDay() !== 0 && !f[s]) n++; }
    return ateUtil(noMes(m, d));
  });
  /** Dia em que o adiantamento e o restante da folha m caem. "antes": se for fim de semana ou feriado, vale o dia útil anterior. */
  const diaDoAdiant = (cfg, m) => { const d = noMes(m, cfg.diaA); return cfg.antes ? ateUtil(d) : d; };
  const diaDoResto = (cfg, m) => { const p = somaMes(m, 1), d = noMes(p, cfg.diaR); return cfg.uteis ? quintoUtil(p) : cfg.antes ? ateUtil(d) : d; };
  /** Meses do ano que contam para o 13º. No mês em que a pessoa entrou, precisa ter 15 dias ou mais de trabalho. */
  function mesesNoAno(D, ano) {
    const a = D.sal.admissao;
    if (!a || +a.slice(0, 4) < ano) return 12;
    if (+a.slice(0, 4) > ano) return 0;
    return 12 - +a.slice(5, 7) + (ultimoDia(a.slice(0, 7)) - +a.slice(8) + 1 >= 15 ? 1 : 0);
  }
  /** 13º do ano: salário mais a média das horas extras. A 1ª parte vem sem desconto e a 2ª paga o INSS e o IR de tudo. */
  function decimo(D, ano) {
    const tab = tabelaDe(D, ano), n = mesesNoAno(D, ano);
    const media = n ? cent(soma(Array.from({ length: 12 }, (_, i) => folha(D, ano + "-" + p2(i + 1))), extrasDe) / n) : 0;
    const bruto = cent((D.sal.bruto + media) * n / 12), parte1 = cent(bruto / 2), vInss = inss(bruto, tab.inss), vIr = irrf(bruto, vInss);
    return { ano, meses: n, media, bruto, inss: vInss, ir: vIr, parte1, parte2: cent(bruto - parte1 - vInss - vIr), liquido: cent(bruto - vInss - vIr), data1: ateUtil(ano + "-11-30"), data2: ateUtil(ano + "-12-20") };
  }
  /** O que as férias trazem a mais: o terço, com a média das extras dos 12 meses antes, já sem o que o INSS e o IR sobem. */
  function ferias(D, ini, dias) {
    const tab = tabelaDe(D, +ini.slice(0, 4)), m = ini.slice(0, 7), b = D.sal.bruto, media = cent(soma(Array.from({ length: 12 }, (_, i) => folha(D, somaMes(m, i - 12))), extrasDe) / 12);
    const paga = cent((b + media) * dias / 30), terco = cent(paga / 3), resto = cent(b * (30 - dias) / 30), aMais = cent(paga + terco + resto - b);
    const ir = v => irrf(v, inss(v, tab.inss)); // as férias pagam IR separado do salário
    const desc = cent(inss(cent(b + aMais), tab.inss) - inss(b, tab.inss) + ir(cent(paga + terco)) + ir(resto) - ir(b));
    return { dias, media, terco, aMais, desconto: desc, liquido: cent(aMais - desc), data: ateUtil(somaDias(ini, -2)), volta: somaDias(ini, dias) };
  }
  /** Depósitos do FGTS depois do saldo informado: 8% de cada folha e do 13º, até o dia 20 do mês seguinte. */
  function depositos(D, ate) {
    const f = D.sal.fgts, l = [];
    if (!f) return l;
    for (let m = somaMes(f.em.slice(0, 7), -1), i = 0; i < 240; i++, m = somaMes(m, 1)) {
      const data = noMes(somaMes(m, 1), 20);
      if (data > ate) break;
      if (data <= f.em) continue;
      const mm = m.slice(5), x = mm > "10" ? decimo(D, +m.slice(0, 4)) : null;
      l.push({ data, v: cent((folha(D, m).total + (mm === "11" ? x.parte1 : mm === "12" ? x.bruto - x.parte1 : 0)) * 0.08) });
    }
    return l;
  }
  /** Saldo previsto do FGTS em um dia. Não conta o rendimento, para não prometer demais. */
  const fgtsEm = (D, dia) => (D.sal.fgts ? cent(D.sal.fgts.saldo + soma(depositos(D, dia), x => x.v)) : 0);
  /** Quanto a meta precisa em dinheiro. Se ela conta o FGTS, ele diminui o que falta juntar. */
  const alvoEm = (D, m, dia) => (m.fgts ? Math.max(0, cent(m.alvo - fgtsEm(D, dia))) : m.alvo);

  /* ---------- partes de uma meta ---------- */
  /** Resumo das partes: quantas foram pagas, quanto já foi, quanto falta e o que ainda está sem destino. */
  function partesDe(m) {
    const l = m.itens || [], pagas = l.filter(i => i.pago != null), total = soma(l, i => (i.pago == null ? i.valor : i.pago));
    return { n: l.length, pagas: pagas.length, pago: soma(pagas, i => i.pago), falta: soma(l.filter(i => i.pago == null), i => i.valor), total, sobra: cent(m.alvo - total) };
  }
  /** Se as partes passam do total da meta, o total sobe junto. */
  function acertaAlvo(m) { const t = partesDe(m).total; if (t > m.alvo) m.alvo = t; }
  /** Paga uma parte: usa o que está separado na meta e, se faltar, tira do livre. Devolve quanto saiu do livre. */
  function pagarParte(m, i, v, dia) {
    const extra = cent(Math.max(0, v - resta(m)));
    Object.assign(i, { pago: v, quando: dia, extra });
    acertaAlvo(m);
    m.guardado = cent(m.guardado + extra);
    m.saiu = cent((m.saiu || 0) + v);
    if (extra) m.hist.push({ d: dia, v: extra });
    return extra;
  }
  function desfazParte(m, i, dia) {
    m.guardado = Math.max(0, cent(m.guardado - i.extra));
    m.saiu = Math.max(0, cent((m.saiu || 0) - i.pago));
    if (!m.saiu) delete m.saiu;
    if (i.extra) m.hist.push({ d: dia, v: -i.extra });
    Object.assign(i, { pago: null, quando: null, extra: 0 });
  }

  /* ---------- dados ---------- */
  const mesNovo = () => ({ modo: "dias", dias: {}, h100: 0, h70: 0, inssReal: null, irReal: null });
  // horas de trabalho de domingo a sábado
  const JORNADA = [8, 8.5, 8.5, 8.5, 8.5, 8, 8];

  /** O app começa vazio. Nenhum valor de ninguém vai dentro do instalador. */
  function inicial() {
    const agora = iso(new Date()).slice(0, 7);
    return {
      v: 2,
      receb: [], gastos: [], contas: [], metas: [], datas: [], deve: [], tetos: {}, troco: null, casa: null, cats: [], desejos: [],
      sal: { bruto: 0, divisor: 220, vt: false, outros: 0, dsr: false, diaA: 20, diaR: 5, jornada: [...JORNADA], depois: false, fecha: 20, uteis: true, antes: true, admissao: null, fgts: null, auto: true, autoAte: agora, auto13: 0, lei: true, meses: {} },
      tabela: null,
      banco: null,
      mercado: null,
      limite: 0,
      avisos: { receber: true, guardar: true, contas: true, banco: true, datas: true, mes: true, semana: true, deve: true, extra: true, dia: false, agentes: 1, horaD: "21:00", horaR: "09:00", horaG: "18:00" },
      ui: { tema: "auto", cor: "azul", oculto: false, viu: 0, todos: false, sozinho: true, curva: false, sobra: 0, semCopia: false, semNuvem: false, semConta: false, mesV: "", semV: "", nao: [], falar: true, naoExtra: [], copiaEm: "", calEm: "", regra27: false, leiVista: false, fora: {}, feitos: [] }
    };
  }

  const num = (v, padrao) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : padrao);
  const talvez = v => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null);
  const hora = (v, padrao) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : padrao);
  const texto = (v, padrao) => (typeof v === "string" && v.trim() ? v : padrao);
  /** O que o app guarda do banco: saldo, contas e a fila do que falta conferir. As chaves ficam só no Android. */
  function lerBanco(b) {
    if (!b || typeof b !== "object" || !ehData(b.desde)) return null;
    const n = v => (typeof v === "number" && Number.isFinite(v) ? v : 0);
    return {
      nome: texto(b.nome, "Banco"), desde: b.desde, ult: typeof b.ult === "string" ? b.ult : "", em: typeof b.em === "string" ? b.em : "", erro: typeof b.erro === "string" ? b.erro.slice(0, 12) : "", junto: b.junto === true,
      contas: (Array.isArray(b.contas) ? b.contas : []).filter(c => c && c.id).map(c => ({ id: String(c.id), nome: texto(c.nome, "Conta"), tipo: c.tipo === "CREDIT" ? "CREDIT" : "BANK", saldo: n(c.saldo) })),
      fila: (Array.isArray(b.fila) ? b.fila : []).filter(m => m && m.id && ehData(m.data) && num(m.v, 0) > 0).map(m => ({ id: String(m.id), data: m.data, v: m.v, sai: m.sai !== false, cartao: m.cartao === true, interno: m.interno === true, nome: texto(m.nome, "Movimento"), desc: String(m.desc || ""), cat: CATEGORIAS.includes(m.cat) ? m.cat : "Outros", ...(m.p && typeof m.p === "object" ? { p: m.p } : {}) })),
      vistos: Object.fromEntries(Object.entries(b.vistos || {}).filter(([, d]) => ehData(String(d).slice(0, 10))))
    };
  }

  /** Um carro ou uma moto da tabela FIPE: o caminho para ler o preço de novo, o mês da tabela e o preço de antes. */
  function lerFipe(f) {
    return f && CAMINHO_FIPE.test(f.id) ? { id: f.id, ref: texto(f.ref, ""), lido: ehData(f.lido) ? f.lido : "", ...(num(f.antes, 0) > 0 ? { antes: f.antes, refAntes: texto(f.refAntes, "") } : {}) } : null;
  }
  const CAMINHO_FIPE = /^(cars|motorcycles)\/brands\/\d{1,6}\/models\/\d{1,8}\/years\/\d{1,6}-\d{1,2}$/;
  /** "R$ 7.668,00" vira 7668 */
  const precoFipe = t => { const v = +String(t || "").replace(/[^\d,]/g, "").replace(",", "."); return v > 0 && v < 1e9 ? cent(v) : 0; };
  /** Os índices que saem uma vez por mês: preços (IPCA, por tipo de gasto), INPC, salário mínimo e os juros médios de cada dívida. */
  const MENSAIS = { ipca: 433, inpc: 188, minimo: 1619, comida: 1635, casa: 1636, roupa: 1638, transporte: 1639, saude: 1641, pessoal: 1642, credito: 25464, cheque: 25463, parcelado: 25478, rotativo: 25477 };
  function lerPrecos(p) {
    if (!p || typeof p !== "object") return null;
    const r = { em: ehData(p.em) ? p.em : "" };
    for (const k of Object.keys(MENSAIS)) r[k] = Array.isArray(p[k]) ? p[k].filter(x => Array.isArray(x) && /^\d{4}-\d\d$/.test(x[0]) && typeof x[1] === "number" && Number.isFinite(x[1])).map(x => [x[0], x[1]]).slice(-30) : BASE.precos[k];
    return r;
  }
  /** Taxas e cotações do Banco Central, com o dia de cada uma. */
  function lerMercado(m) {
    if (!m || typeof m !== "object" || !ehData(m.dia)) return null;
    const serie = l => (Array.isArray(l) ? l.filter(x => Array.isArray(x) && ehData(x[0]) && num(x[1], 0) > 0).map(x => [x[0], x[1]]) : []);
    return { dia: m.dia, selic: num(m.selic, 0) || BASE.selic, cdi: num(m.cdi, 0) || BASE.cdi, poup: num(m.poup, 0) || BASE.poup, dolar: serie(m.dolar), euro: serie(m.euro), precos: lerPrecos(m.precos) || BASE.precos };
  }

  /** O adiantamento e o restante que ainda não caíram acompanham a mudança no dia do pagamento. "antes" são as regras de antes. */
  function acertaDatas(D, antes) {
    D.receb.forEach(r => {
      const x = REFSAL.exec(r.ref || ""), dia = cfg => (x[2] === "a" ? diaDoAdiant(cfg, x[1]) : diaDoResto(cfg, x[1]));
      if (x && r.real == null && r.data === dia(antes)) r.data = dia(D.sal);
    });
  }
  /** Onde o dinheiro de uma meta pode ficar: nome, se dá para estimar quanto rende, e como se fala. */
  const ONDE = { cdb: ["CDB do C6", "cdi", "no CDB do C6"], selic: ["Tesouro Selic", "cdi", "no Tesouro Selic"], poup: ["Poupança", "poup", "na poupança"], ipca: ["Tesouro IPCA+", "", "no Tesouro IPCA+"], moeda: ["Dólar ou euro", "", "em dólar ou euro"], acoes: ["Ações", "", "em ações"], outro: ["Outro lugar", "", "em outro lugar"] };
  const REFSAL = /^(\d{4}-\d{2})-([ar])$/;
  /** Hábito de guardar: de qual pagamento (r, a ou os dois), quanto (em % ou em reais), até que mês, e o que já foi feito. */
  function lerHabito(h) {
    if (!h || typeof h !== "object" || !ehData(h.criado)) return null;
    const pct = Math.min(100, num(h.pct, 0) || 0), v = num(h.v, 0) || 0;
    if (!pct && !v) return null;
    return { dia: ["a", "ra"].includes(h.dia) ? h.dia : "r", pct: v ? null : pct, v: v || null, ate: /^\d{4}-(0[1-9]|1[0-2])$/.test(h.ate) ? h.ate : null, criado: h.criado, feitos: Object.fromEntries(Object.entries(h.feitos || {}).filter(([k, x]) => REFSAL.test(k) && num(x, null) != null)) };
  }

  /** Os valores que a pessoa copiou do holerite, para comparar com a conta do app. */
  const HOLERITE = ["h100", "h70", "dsr", "inss", "ir", "liq"];
  function lerHolerite(h) {
    const l = h && typeof h === "object" ? HOLERITE.filter(k => talvez(h[k]) != null) : [];
    return l.length ? Object.fromEntries(l.map(k => [k, h[k]])) : null;
  }
  /** Recebe dados da versão 1 ou 2 e devolve na versão 2. Devolve null se não for do app. */
  function migrar(d) {
    if (!d || typeof d !== "object" || (d.v !== 1 && d.v !== 2)) return null;
    if (!Array.isArray(d.receb) || !Array.isArray(d.gastos) || !Array.isArray(d.metas) || !d.sal || !d.avisos) return null;
    const s = d.sal, n = { v: 2, cats: lerCats(d.cats) };
    let seq = 0;
    const VALEM = [...BASICAS, ...n.cats.map(c => c.nome)];
    const id = x => texto(x.id, "x" + Date.now().toString(36) + seq++);

    n.receb = d.receb.filter(r => r && ehData(r.data)).map(r => {
      const x = { id: id(r), nome: texto(r.nome, "Recebimento"), data: r.data, prev: num(r.prev, 0), real: talvez(r.real) };
      if (/^(\d{4}-\d{2}-[ar]|13-\d{4}-[12]|fer-\d{4}-\d{2}-\d{2})$/.test(r.ref)) x.ref = r.ref;
      if (texto(r.mov, "")) x.mov = r.mov;
      return x;
    });
    const cat = c => (VALEM.includes(c) ? c : "Outros"), ehMes = m => /^\d{4}-(0[1-9]|1[0-2])$/.test(m);
    n.gastos = d.gastos.filter(g => g && ehData(g.data) && num(g.valor, null) != null).map(g => {
      const x = { id: id(g), nome: texto(g.nome, "Gasto"), valor: g.valor, data: g.data, cat: cat(g.cat) };
      if (texto(g.conta, "") && ehMes(g.cm)) { x.conta = g.conta; x.cm = g.cm; } // pagamento de uma conta fixa
      if (texto(g.mov, "")) x.mov = g.mov; // veio do banco
      if (g.imp === true) x.imp = true; // por impulso, e não planejado
      if (g.tr === true) x.tr = true; // o troco dele já foi para o cofrinho
      return x;
    });
    n.contas = (Array.isArray(d.contas) ? d.contas : []).filter(c => c && num(c.valor, 0) > 0).map(c => ({
      id: id(c), nome: texto(c.nome, "Conta"), valor: c.valor, dia: Math.min(31, Math.max(1, Math.round(num(c.dia, 1)))), cat: cat(c.cat), desde: ehMes(c.desde) ? c.desde : "2027-01",
      ...(Number.isInteger(c.vezes) && c.vezes > 1 && c.vezes <= 120 ? { vezes: c.vezes } : {}), // compra parcelada
      ...(ehData(c.auto) ? { auto: c.auto } : {}), ...(ehMes(c.pulou) ? { pulou: c.pulou } : {}) // débito automático: desde quando, e o mês que a pessoa disse que não pagou
    }));
    n.metas = d.metas.filter(Boolean).map(m => ({
      id: id(m), nome: texto(m.nome, "Meta"), alvo: num(m.alvo, 0), guardado: num(m.guardado, 0),
      ...(num(m.saiu, 0) ? { saiu: m.saiu } : {}), ate: ehData(m.ate) ? m.ate : null, feita: m.feita === true,
      ...(m.fgts === true ? { fgts: true } : {}), ...(typeof m.icone === "string" ? { icone: m.icone } : {}),
      ...(Array.isArray(m.itens) && m.itens.length ? { itens: m.itens.filter(i => i && texto(i.nome, "")).map(i => ({ id: id(i), nome: i.nome, valor: num(i.valor, 0), pago: ehData(i.quando) ? talvez(i.pago) : null, quando: ehData(i.quando) ? i.quando : null, extra: num(i.extra, 0) })) } : {}),
      ...(ONDE[m.onde] ? { onde: m.onde } : {}), ...(lerHabito(m.hab) ? { hab: lerHabito(m.hab) } : {}), ...(ehData(m.habNao) ? { habNao: m.habNao } : {}), ...(m.base && ehData(m.base.d) && num(m.base.v, 0) ? { base: { d: m.base.d, v: m.base.v } } : {}), ...(m.feita === true && ehData(m.fim) ? { fim: m.fim } : {}),
      segredo: m.segredo === undefined ? /pedido de|surpresa/i.test(m.nome) : m.segredo === true,
      hist: Array.isArray(m.hist) ? m.hist.filter(h => h && ehData(h.d) && Number.isFinite(h.v)).map(h => ({ d: h.d, v: h.v })) : []
    }));

    n.datas = (Array.isArray(d.datas) ? d.datas : []).filter(x => x && ehData(x.data)).map(x => ({ id: id(x), nome: texto(x.nome, "Data"), data: x.data, ...(ehData(x.ate) && x.ate > x.data ? { ate: x.ate } : {}), ...(num(x.v, 0) > 0 ? { v: x.v } : {}) }));
    n.deve = (Array.isArray(d.deve) ? d.deve : []).filter(x => x && num(x.valor, 0) > 0 && ehData(x.data)).map(x => ({ id: id(x), nome: texto(x.nome, "Alguém"), valor: x.valor, data: x.data, volta: ehData(x.volta) ? x.volta : null, ...(texto(x.de, "") ? { de: x.de } : {}), pagos: (Array.isArray(x.pagos) ? x.pagos : []).filter(p => p && ehData(p.d) && num(p.v, 0) > 0).map(p => ({ d: p.d, v: p.v })), ...(texto(x.mov, "") ? { mov: x.mov } : {}) }));
    n.troco = d.troco && TROCOS.includes(d.troco.de) && ehData(d.troco.desde) ? { meta: texto(d.troco.meta, ""), de: d.troco.de, desde: d.troco.desde } : null;
    n.desejos = (Array.isArray(d.desejos) ? d.desejos : []).filter(x => x && num(x.valor, 0) > 0 && ehData(x.data)).map(x => ({ id: id(x), nome: texto(x.nome, "Desejo"), valor: x.valor, data: x.data, ...(lerFipe(x.fipe) ? { fipe: lerFipe(x.fipe) } : {}) }));
    const k = d.casa;
    n.casa = k && num(k.valor, 0) > 0 ? { valor: k.valor, entrada: num(k.entrada, 0), juros: num(k.juros, 8), anos: Math.min(35, Math.max(5, Math.round(num(k.anos, 35)))), tipo: k.tipo === "price" ? "price" : "sac" } : null;

    n.tetos = Object.fromEntries(Object.entries(d.tetos || {}).filter(([k, v]) => VALEM.includes(k) && num(v, 0) > 0)); // limite por categoria
    const meses = {};
    if (d.v === 1) {
      const m = /^\d{4}-\d{2}$/.test(s.mes) ? s.mes : "2027-01";
      meses[m] = { modo: "horas", dias: {}, h100: num(s.h100, 0), h70: num(s.h70, 0), inssReal: talvez(s.inssReal), irReal: talvez(s.irReal) };
    } else {
      Object.entries(s.meses || {}).forEach(([m, x]) => {
        if (!/^\d{4}-\d{2}$/.test(m) || !x) return;
        const dias = {};
        Object.entries(x.dias || {}).forEach(([dia, v]) => {
          if (/^\d{2}$/.test(dia) && +dia >= 1 && +dia <= ultimoDia(m) && v && (v.t === 100 || v.t === 70)) dias[dia] = { t: v.t, h: num(v.h, 8) };
        });
        meses[m] = { modo: x.modo === "horas" ? "horas" : "dias", dias, h100: num(x.h100, 0), h70: num(x.h70, 0), inssReal: talvez(x.inssReal), irReal: talvez(x.irReal), ...(lerHolerite(x.hol) ? { hol: lerHolerite(x.hol) } : {}) };
      });
    }
    const refs = n.receb.filter(r => /^\d{4}-/.test(r.ref)).map(r => r.ref.slice(0, 7)).sort();
    const hojeMes = iso(new Date()).slice(0, 7);
    const ultimo = refs.length && refs[refs.length - 1] > hojeMes ? refs[refs.length - 1] : hojeMes;
    const jornada = Array.isArray(s.jornada) && s.jornada.length === 7 ? s.jornada.map((h, i) => num(h, JORNADA[i])) : [...JORNADA];
    n.sal = {
      bruto: num(s.bruto, 0), divisor: num(s.divisor, 0) || 220, vt: s.vt === true, outros: num(s.outros, 0), dsr: s.dsr === true,
      diaA: Math.min(31, Math.max(1, num(s.diaA, 20))), diaR: Math.min(31, Math.max(1, num(s.diaR, 5))), jornada,
      depois: s.depois === true, fecha: s.fecha >= 1 && s.fecha <= 28 ? Math.floor(s.fecha) : 0, uteis: s.uteis === undefined ? [5, 6, 7].includes(num(s.diaR, 5) || 5) : s.uteis === true, antes: s.antes !== false, admissao: ehData(s.admissao) ? s.admissao : null,
      fgts: s.fgts && ehData(s.fgts.em) && num(s.fgts.saldo, null) != null ? { saldo: s.fgts.saldo, em: s.fgts.em } : null, auto13: num(s.auto13, 0),
      lei: s.lei !== false, auto: s.auto !== false, autoAte: /^\d{4}-\d{2}$/.test(s.autoAte) ? s.autoAte : ultimo, meses
    };
    if (s.uteis === undefined) acertaDatas(n, { ...n.sal, uteis: false, antes: false }); // até a 3.1, o dia era sempre fixo
    const t = d.tabela;
    n.tabela = t && Array.isArray(t.inss) && t.inss.length === 4 && t.inss.every((v, i) => num(v, 0) > (i ? t.inss[i - 1] : 0)) && num(t.ano, 0) > 2000
      ? { ano: t.ano, inss: [...t.inss] } : null;
    n.limite = num(d.limite, 250);
    n.avisos = { receber: d.avisos.receber !== false, guardar: d.avisos.guardar !== false, contas: d.avisos.contas !== false, banco: d.avisos.banco !== false, datas: d.avisos.datas !== false, mes: d.avisos.mes !== false, semana: d.avisos.semana !== false, deve: d.avisos.deve !== false, extra: d.avisos.extra !== false, dia: d.avisos.dia === true, agentes: [0, 1, 7].includes(d.avisos.agentes) ? d.avisos.agentes : 1, horaD: hora(d.avisos.horaD, "21:00"), horaR: hora(d.avisos.horaR, "09:00"), horaG: hora(d.avisos.horaG, "18:00") };
    n.banco = lerBanco(d.banco);
    n.mercado = lerMercado(d.mercado);
    const ui = d.ui || {};
    n.ui = { tema: ["claro", "escuro"].includes(ui.tema) ? ui.tema : "auto", cor: ["verde", "roxo", "vinho", "grafite", "dourado"].includes(ui.cor) ? ui.cor : "azul", oculto: ui.oculto === true, viu: num(ui.viu, d.v === 1 ? 1 : 2), todos: ui.todos === true, sozinho: ui.sozinho !== false, curva: ui.curva === true, sobra: num(ui.sobra, 0), semCopia: ui.semCopia === true, semNuvem: ui.semNuvem === true, semConta: ui.semConta === true, mesV: typeof ui.mesV === "string" ? ui.mesV : "", semV: typeof ui.semV === "string" ? ui.semV : "", nao: Array.isArray(ui.nao) ? ui.nao.filter(x => typeof x === "string").slice(-60) : [], falar: ui.falar !== false, naoExtra: Array.isArray(ui.naoExtra) ? ui.naoExtra.filter(ehData).slice(-30) : [], copiaEm: ehData(ui.copiaEm) ? ui.copiaEm : "", regra27: ui.regra27 === true, leiVista: ui.leiVista === true, fora: Object.fromEntries(Object.entries(ui.fora && typeof ui.fora === "object" ? ui.fora : {}).filter(([k, v]) => k.length <= 90 && ehData(v)).slice(-80)), feitos: (Array.isArray(ui.feitos) ? ui.feitos : []).filter(x => x && ehData(x.d) && texto(x.t, "") && AGENTES.some(a => a[0] === x.ag)).slice(0, 30).map(x => ({ d: x.d, ag: x.ag, t: x.t.slice(0, 160) })), calEm: ehData(ui.calEm) || ui.calEm === "0" ? ui.calEm : "" };
    if (s.fecha === undefined && n.sal.bruto) mudaRegra(n, () => { n.sal.fecha = 20; }); // até a 4.1, a folha ia do dia 1º ao fim do mês
    return n;
  }

  /* ---------- a mesma conta em dois aparelhos ---------- */
  const FORMATO = 2; // 2: tem categorias ou desejos, que as versões até a 7.1 apagariam. Sem eles, vai como 1, e as antigas continuam trocando.
  // muda só se uma versão antiga do app puder estragar os dados da nova
  const objeto = x => !!x && typeof x === "object" && !Array.isArray(x), comId = l => l.every(x => objeto(x) && typeof x.id === "string");
  /** Texto igual para dados iguais: o banco de dados devolve os nomes em outra ordem. */
  const canon = x => (Array.isArray(x) ? "[" + x.map(canon).join() + "]" : objeto(x) ? "{" + Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => JSON.stringify(k) + ":" + canon(x[k])).join() + "}" : JSON.stringify(x === undefined ? null : x));
  /** O que vai para a conta. A aparência e as taxas são de cada aparelho. As chaves do banco nunca estão aqui. */
  function paraConta(D) {
    const { ui, mercado, cats, desejos, ...x } = D, mais = { ...(cats && cats.length ? { cats } : {}), ...(desejos && desejos.length ? { desejos } : {}) };
    return { ...x, ...mais, f: Object.keys(mais).length ? 2 : 1 };
  }
  /** O caminho de volta: os dados da conta com a aparência deste aparelho. Devolve null se não der para usar. */
  function daConta(x, D) { if (!objeto(x)) return null; const { f, ...d } = x; return migrar({ ...d, ui: D.ui, mercado: D.mercado }); }
  /** Junta o que mudou aqui (m) com o que mudou no outro aparelho (d). A base (b) é a última versão que os dois tinham.
      Se os dois mudaram a mesma coisa, vale a daqui. Quem um apagou some, a não ser que o outro tenha mudado. */
  function juntar(b, m, d, nome) {
    const cm = canon(m), cd = canon(d), cb = canon(b);
    if (cm === cd || cd === cb) return m;
    if (cm === cb) return d;
    if (nome === "guardado" && [m, d].every(Number.isFinite)) return Math.max(0, cent(m + d - (Number.isFinite(b) ? b : 0)));
    if (objeto(m) && objeto(d)) {
      const r = {}, bb = objeto(b) ? b : {};
      new Set([...Object.keys(d), ...Object.keys(m)]).forEach(k => { const v = juntar(bb[k], m[k], d[k], k); if (v !== undefined) r[k] = v; });
      return r;
    }
    if (Array.isArray(m) && Array.isArray(d)) {
      const bb = Array.isArray(b) ? b : [];
      if (comId(m) && comId(d) && comId(bb)) return juntaLista(bb, m, d);
      if (![...m, ...d].every(objeto)) return m;
      const sobra = bb.map(canon), novos = m.filter(x => { const i = sobra.indexOf(canon(x)); if (i < 0) return true; sobra.splice(i, 1); return false; }), r = d.filter(x => { const i = sobra.indexOf(canon(x)); if (i < 0) return true; sobra.splice(i, 1); return false; }); // o que restou em "sobra" foi apagado aqui
      return [...r, ...novos].map((x, i) => [x, i]).sort((x, y) => (x[0].d < y[0].d ? -1 : x[0].d > y[0].d ? 1 : x[1] - y[1])).map(x => x[0]);
    }
    return m === undefined ? d : m;
  }
  function juntaLista(b, m, d) {
    const por = l => new Map(l.map(x => [x.id, x])), B = por(b), M = por(m), X = por(d), fica = new Map();
    new Set([...M.keys(), ...X.keys()]).forEach(id => { const v = juntar(B.get(id), M.get(id), X.get(id)); if (v !== undefined) fica.set(id, v); });
    // a ordem é a de quem mudou a ordem; os que só o outro tem entram logo depois do vizinho de antes
    const comum = l => l.map(x => x.id).filter(id => B.has(id) && M.has(id) && X.has(id)).join(), [um, outro] = comum(m) === comum(b) ? [d, m] : [m, d], ordem = um.map(x => x.id).filter(id => fica.has(id));
    outro.forEach((x, i) => { if (!fica.has(x.id) || ordem.includes(x.id)) return; let j = i - 1; while (j >= 0 && !ordem.includes(outro[j].id)) j--; ordem.splice(j < 0 ? ordem.length : ordem.indexOf(outro[j].id) + 1, 0, x.id); });
    return ordem.map(id => fica.get(id));
  }
  /** O mesmo pagamento lançado nos dois aparelhos, sem internet, fica uma vez só. Se um já caiu, é ele que fica. O que já estava na base não sai. */
  function semRepetir(x, base) {
    const velhos = new Set(["receb", "gastos", "deve"].flatMap(k => ((base && base[k]) || []).map(y => y.id)));
    const uma = (l, chave, vale) => {
      const visto = new Map(), peso = y => (velhos.has(y.id) ? 2 : 0) + (vale(y) ? 1 : 0);
      l.forEach(y => { const k = chave(y); if (k && (!visto.has(k) || peso(y) > peso(visto.get(k)))) visto.set(k, y); });
      return l.filter(y => { const k = chave(y); return !k || velhos.has(y.id) || visto.get(k) === y; });
    };
    x.receb = uma(uma(x.receb, r => r.ref, r => r.real != null), r => r.mov, r => !!r.ref);
    x.gastos = uma(uma(x.gastos, g => (g.conta ? g.conta + "@" + g.cm : ""), g => !!g.mov), g => g.mov, g => !!g.conta);
    x.deve = uma(x.deve, y => y.mov, y => y.pagos.length > 0);
    if (x.banco) { const usados = new Set([...x.gastos, ...x.receb, ...x.deve].map(y => y.mov).filter(Boolean)); x.banco = { ...x.banco, fila: x.banco.fila.filter(y => !usados.has(y.id)) }; }
    return x;
  }
  /** Junta os dados inteiros. Não muda os que recebeu. */
  const juntarDados = (base, meu, deles) => semRepetir({ ...juntar(base, meu, deles) }, base);
  const temDados = x => !!x && [x.receb, x.gastos, x.metas, x.contas, x.deve, x.datas].some(l => l && l.length > 0) || !!(x && x.sal && x.sal.bruto);

  /* ---------- resumos ---------- */
  function totais(D) {
    const caiu = soma(D.receb, r => (r.real == null ? 0 : r.real));
    const falta = soma(D.receb, r => (r.real == null ? r.prev : 0));
    const gastei = soma(D.gastos, g => g.valor);
    const guardei = soma(D.metas, m => m.guardado);
    return { caiu, falta, gastei, guardei, fora: emprestado(D), livre: cent(caiu - gastei - guardei - emprestado(D)) };
  }
  /** Contas fixas de um mês, por vencimento. "gasto" é o pagamento, ou null se falta pagar. */
  function contasDe(D, m) {
    return D.contas.filter(c => c.desde <= m && !(c.vezes && mesesEntre(c.desde, m) >= c.vezes))
      .map(c => ({ ...c, mes: m, data: noMes(m, c.dia), ...(c.vezes ? { parcela: mesesEntre(c.desde, m) + 1 } : {}), gasto: D.gastos.find(g => g.conta === c.id && g.cm === m) || null }))
      .sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));
  }
  /** Gastos do dia a dia: tudo, menos as contas fixas e o que saiu do dinheiro de uma folga. */
  function gastosDia(D, m) { const f = comDinheiro(D); return soma(D.gastos.filter(g => !g.conta && g.data.startsWith(m) && !f.some(x => noPeriodo(x, g.data))), g => g.valor); }
  /** O que precisa ficar livre no mês: o resto do limite e as contas que faltam pagar. */
  const deixarMes = (D, m) => cent(Math.max(0, D.limite - gastosDia(D, m)) + soma(contasDe(D, m).filter(c => !c.gasto), c => c.valor));
  /** O mesmo, mais o que os hábitos já pediram para guardar e o que está reservado para uma folga. */
  const deixar = (D, m, dia = iso(new Date())) => cent(deixarMes(D, m) + (m === dia.slice(0, 7) ? soma(habitosDevidos(D, dia), x => x.v) + reserva(D, dia) : 0));
  /** Divide o dinheiro livre pelas metas, na ordem da lista, deixando uma parte de fora. */
  function sugestao(D, livre, fica, dia = iso(new Date())) {
    let resto = Math.max(0, cent(livre - fica));
    return D.metas.filter(m => !m.feita && m.guardado < alvoEm(D, m, dia)).map(m => {
      const falta = cent(alvoEm(D, m, dia) - m.guardado), v = Math.min(resto, falta);
      resto = cent(resto - v);
      return { id: m.id, nome: m.nome, falta, v };
    });
  }
  /** Quanto guardar por mês para completar a meta no prazo. */
  function porMes(meta, hoje) {
    if (!meta.ate || meta.guardado >= meta.alvo) return null;
    const n = Math.max(1, mesesEntre(hoje, meta.ate));
    return meta.ate < hoje ? null : Math.ceil((meta.alvo - meta.guardado) / n * 100 - 1e-6) / 100;
  }
  /** De qual pagamento é um recebimento: "2027-01-r". Salário lançado à mão é reconhecido pelo nome e pelo dia. */
  function refDe(D, r) {
    if (r.ref || !D.sal.bruto) return REFSAL.test(r.ref || "") ? r.ref : "";
    const m = r.data.slice(0, 7), n = simples(r.nome), t = /adiant|\bvale\b|quinzena/.test(n) ? "a" : /salario|pagamento|folha/.test(n) ? "r" : "", f = t === "r" ? somaMes(m, -1) : m, ref = f + "-" + t;
    if (!t || Math.abs(diasEntre(t === "a" ? diaDoAdiant(D.sal, f) : diaDoResto(D.sal, f), r.data)) > 3) return "";
    return D.receb.some(x => x.ref === ref) ? "" : ref;
  }
  /** Tudo que ainda vai cair, por data: o que está nos recebimentos e, depois deles, o salário de cada mês e o 13º. */
  function entradas(D, dia, meses = 120, soPrevistas = false) {
    const agora = dia.slice(0, 7), l = [], cai = (data, v, nome, ref) => { if (v > 0) l.push({ data: data < dia ? dia : data, v, nome, ...(REFSAL.test(ref) ? { ref } : {}) }); };
    if (!soPrevistas) D.receb.filter(r => r.real == null).forEach(r => cai(r.data, r.prev, r.nome, refDe(D, r)));
    if (D.sal.bruto) {
      const refs = new Set(D.receb.map(r => refDe(D, r) || r.ref));
      let m = D.sal.autoAte >= agora ? somaMes(D.sal.autoAte, 1) : agora;
      for (let i = 0; i < meses; i++, m = somaMes(m, 1)) {
        const c = folha(D, m);
        if (c.dataA >= dia && !refs.has(m + "-a")) cai(c.dataA, c.adiant, "Adiantamento", m + "-a");
        if (c.dataR >= dia && !refs.has(m + "-r")) cai(c.dataR, c.resto, "Salário (restante)", m + "-r");
      }
      for (let ano = +dia.slice(0, 4), i = 0; i < Math.ceil(meses / 12); i++, ano++) {
        const x = decimo(D, ano);
        if (x.data1 >= dia && !refs.has("13-" + ano + "-1")) cai(x.data1, x.parte1, "13º (1ª parte)");
        if (x.data2 >= dia && !refs.has("13-" + ano + "-2")) cai(x.data2, x.parte2, "13º (2ª parte)");
      }
    }
    return l;
  }
  /**
   * Simula os próximos pagamentos, na ordem das metas: quanto separar em cada dia e quando cada uma fica pronta.
   * Todo mês ficam de fora o limite de gastos e as contas fixas. "tira" é uma compra feita hoje, que sai do dinheiro livre.
   */
  function plano(D, dia, tira = 0) {
    const agora = dia.slice(0, 7), dias = {}, passos = [], fim = {};
    const metas = D.metas.filter(m => !m.feita && m.guardado < alvoEm(D, m, dia)).map(m => ({ id: m.id, fgts: m.fgts, falta: cent(m.alvo - m.guardado) }));
    // na meta que conta o FGTS, cada depósito diminui o que falta juntar
    const deps = metas.some(t => t.fgts) ? depositos(D, somaMes(agora, 121) + "-01") : [], tem = d => (D.sal.fgts ? cent(D.sal.fgts.saldo + soma(deps.filter(x => x.data <= d), x => x.v)) : 0);
    const precisa = (t, d) => (t.fgts ? Math.max(0, cent(t.falta - tem(d))) : t.falta);
    entradas(D, dia).forEach(({ data, v, nome, ref }) => { const x = dias[data] = dias[data] || { v: 0, nomes: [], refs: [] }; x.v = cent(x.v + v); x.nomes.push(nome); if (ref) x.refs.push([ref, v]); });
    const habs = D.metas.filter(m => m.hab && !m.feita);
    let devidos = habitosDevidos(D, dia); // já caiu, e o hábito ainda espera
    let livre = cent(Math.max(0, totais(D).livre) - tira), m = agora, fica = deixarMes(D, m);
    const folgas = comDinheiro(D).filter(x => fimDaData(x) >= dia).map(x => ({ ate: fimDaData(x), v: faltaGastar(D, x) })), preso = () => soma(folgas, x => x.v);
    const passou = d => folgas.forEach(x => { if (x.v && x.ate < d) { livre = Math.max(Math.min(livre, 0), cent(livre - x.v)); x.v = 0; } });
    const separa = (data, x) => {
      const l = [], poe = (id, v, pronta) => { const y = l.find(z => z.id === id); if (y) { y.v = cent(y.v + v); y.pronta = pronta; } else l.push({ id, v, pronta }); };
      // primeiro os hábitos: a parte combinada de cada pagamento
      const doHab = (id, quer) => {
        const t = metas.find(y => y.id === id), v = Math.min(quer, Math.max(0, livre), t ? precisa(t, data) : Infinity);
        if (!(v > 0)) return;
        livre = cent(livre - v);
        if (t) { t.falta = cent(t.falta - v); if (!precisa(t, data)) fim[id] = data; }
        poe(id, v, !!fim[id]);
      };
      devidos.forEach(x => doHab(x.id, x.v));
      devidos = [];
      if (x) x.refs.forEach(([ref, val]) => habs.forEach(h => { if (!fim[h.id] && !(h.alvo && !metas.some(t => t.id === h.id))) doHab(h.id, doHabito(h.hab, ref, val, data)); }));
      let resto = Math.max(0, cent(livre - fica - preso()));
      metas.forEach(t => {
        if (fim[t.id]) return;
        const v = Math.min(resto, precisa(t, data));
        resto = cent(resto - v); t.falta = cent(t.falta - v); livre = cent(livre - v);
        const pronta = !precisa(t, data);
        if (pronta) fim[t.id] = data;
        if (v) poe(t.id, v, pronta);
      });
      if (x || l.length) passos.push({ data, entra: x ? x.v : 0, nomes: x ? x.nomes : [], separa: l, livre });
    };
    if (!dias[dia]) separa(dia);
    for (const d of Object.keys(dias).sort()) {
      if (metas.every(t => fim[t.id]) && (!habs.length || d.slice(0, 7) > somaMes(agora, 2))) break;
      while (m < d.slice(0, 7)) {
        livre = Math.max(Math.min(livre, 0), cent(livre - fica)); // o que a compra deixou devendo continua devendo
        m = somaMes(m, 1);
        fica = cent(D.limite + soma(contasDe(D, m), c => c.valor));
      }
      passou(d);
      livre = cent(livre + dias[d].v);
      separa(d, dias[d]);
    }
    const ultimo = passos.length ? passos[passos.length - 1].data : dia;
    return { passos, fim, falta: soma(metas.filter(t => !fim[t.id]), t => precisa(t, ultimo)) };
  }
  /**
   * Quanto a pessoa vai ter em cada dia. Começa em "tem", soma o que vai cair e tira as contas fixas no vencimento
   * e o limite de gastos, um pouco por dia. O gasto do dia a dia nunca passa do ritmo do mês nem do que a pessoa tem:
   * sozinho, ele não deixa a previsão negativa. "preso" é o que ainda sai até o fim daquele mês.
   */
  function previsao(D, dia, dias, tem) {
    const cai = {}, sai = {}, gasta = {}, l = [{ data: dia, v: cent(tem), entra: 0, nomes: [] }], amanha = somaDias(dia, 1), fim = somaDias(dia, dias);
    entradas(D, dia, Math.ceil(dias / 28) + 1).forEach(e => { const d = e.data <= dia ? amanha : e.data, x = cai[d] = cai[d] || { v: 0, nomes: [] }; x.v = cent(x.v + e.v); x.nomes.push(e.nome); });
    const folgas = comDinheiro(D).filter(x => fimDaData(x) > dia), depois = {}; // o dinheiro da folga sai nos dias dela
    folgas.forEach(x => { const ini = x.data > dia ? x.data : amanha, n = diasEntre(ini, fimDaData(x)) + 1, v = faltaGastar(D, x) / n; for (let i = 0, d = ini; i < n; i++, d = somaDias(d, 1)) { if (d <= fim) gasta[d] = (gasta[d] || 0) + v; depois[d.slice(0, 7)] = (depois[d.slice(0, 7)] || 0) + v; } });
    for (let m = dia.slice(0, 7); m <= fim.slice(0, 7); m = somaMes(m, 1)) {
      const deste = m === dia.slice(0, 7), n = ultimoDia(m), ini = deste ? +dia.slice(8) + 1 : 1;
      const resta = deste ? Math.max(0, D.limite - gastosDia(D, m)) : D.limite;
      for (let d = ini; d <= n; d++) { const k = noMes(m, d); if (!folgas.some(x => noPeriodo(x, k))) gasta[k] = (gasta[k] || 0) + Math.min(resta / (n - ini + 1), D.limite / n); }
      contasDe(D, m).filter(c => !c.gasto).forEach(c => { const d = c.data <= dia ? amanha : c.data; sai[d] = (sai[d] || 0) + c.valor; });
    }
    let v = tem;
    for (let i = 1, d = amanha; i <= dias; i++, d = somaDias(d, 1)) {
      const x = cai[d];
      v += (x ? x.v : 0) - (sai[d] || 0);
      v -= Math.min(gasta[d] || 0, Math.max(0, v));
      l.push({ data: d, v: cent(v), entra: x ? x.v : 0, nomes: x ? x.nomes : [] });
    }
    const doMes = {};
    for (let i = l.length - 1; i >= 0; i--) { const m = l[i].data.slice(0, 7); l[i].preso = cent((doMes[m] || 0) + Object.keys(depois).reduce((t, x) => t + (x > m ? depois[x] : 0), 0)); doMes[m] = (doMes[m] || 0) + (sai[l[i].data] || 0) + (gasta[l[i].data] || 0); }
    return l;
  }
  /**
   * "Posso comprar?": compara o plano das metas com e sem a compra. Em parcelas, a primeira vence no mês que vem.
   * Devolve quanto sobra hoje, o primeiro dia em que cabe e as metas que mudam de data.
   */
  function posso(D, preco, vezes, dia) {
    const m = dia.slice(0, 7), livre = Math.max(0, totais(D).livre), folga = cent(livre - deixar(D, m, dia)), parcela = cent(preco / vezes), S = JSON.parse(JSON.stringify(D));
    if (vezes > 1) S.contas.push({ id: "compra", nome: "", valor: parcela, dia: Math.min(28, +dia.slice(8)), cat: "Compras", desde: somaMes(m, 1), vezes });
    const antes = plano(D, dia).fim, depois = plano(S, dia, vezes > 1 ? 0 : preco).fim;
    const metas = D.metas.filter(t => antes[t.id] && antes[t.id] !== depois[t.id]).map(t => ({ id: t.id, antes: antes[t.id], depois: depois[t.id] || null }));
    // quanto sobra do salário de um mês comum, depois das contas fixas e do limite
    const prox = somaMes(m, 1), sobraMes = D.sal.bruto ? cent(salario(D.sal, prox, mesNovo(), tabelaDe(D, +prox.slice(0, 4))).liquido - D.limite - soma(contasDe(D, prox), c => c.valor)) : null;
    let quando = null;
    if (vezes === 1 && folga < preco) { const x = previsao(D, dia, 365, livre).find(p => p.v - p.preso >= preco); quando = x ? x.data : null; }
    return { livre, folga, parcela, metas, sobraMes, quando, cabe: vezes > 1 ? sobraMes != null && sobraMes >= parcela : folga >= preco, aperta: vezes === 1 && folga < preco && livre >= preco };
  }

  /* ---------- hábito de guardar ---------- */
  /** Quanto o hábito pede de um pagamento. Zero se não é dia dele, se passou do prazo ou se este já foi resolvido. */
  function doHabito(h, ref, v, data) {
    const x = REFSAL.exec(ref || "");
    if (!h || !x || !h.dia.includes(x[2]) || data < h.criado || (h.ate && data.slice(0, 7) > h.ate) || h.feitos[ref] !== undefined) return 0;
    return h.v || Math.round(v * h.pct / 100);
  }
  const cabeNa = (D, m, dia) => (m.alvo ? Math.max(0, cent(alvoEm(D, m, dia) - m.guardado)) : Infinity);
  /** Pagamentos que já caíram e esperam a pessoa guardar a parte do hábito. */
  function habitosDevidos(D, dia) {
    const l = [];
    D.metas.filter(m => m.hab && !m.feita).forEach(m => {
      let cabe = cabeNa(D, m, dia);
      D.receb.filter(r => r.real != null && r.data <= dia && diasEntre(r.data, dia) <= 45).sort((a, b) => (a.data < b.data ? -1 : 1)).forEach(r => {
        const ref = refDe(D, r), v = Math.min(cabe, doHabito(m.hab, ref, r.real, r.data));
        if (v > 0) { l.push({ id: m.id, ref, data: r.data, v, de: r.nome }); cabe = cent(cabe - v); }
      });
    });
    return l.sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));
  }
  /** O próximo pagamento de onde sai a parte do hábito. */
  function proximoHabito(D, m, h, dia) {
    const e = entradas(D, dia, 3).sort((a, b) => (a.data < b.data ? -1 : 1)).find(x => doHabito(h, x.ref, x.v, x.data) > 0);
    return e ? { data: e.data, ref: e.ref, v: doHabito(h, e.ref, e.v, e.data) } : null;
  }
  /** As vezes do hábito em um mês do calendário: o restante da folha anterior e o adiantamento da folha do mês. */
  function vezesDoMes(D, h, mm, dia) {
    return [["r", somaMes(mm, -1)], ["a", mm]].filter(([t]) => h.dia.includes(t)).map(([t, f]) => {
      const ref = f + "-" + t, r = D.receb.find(x => refDe(D, x) === ref), c = folha(D, f), feito = h.feitos[ref];
      const data = r ? r.data : t === "a" ? c.dataA : c.dataR, paga = r ? (r.real == null ? r.prev : r.real) : t === "a" ? c.adiant : c.resto;
      if (feito === undefined && (data < h.criado || (h.ate && data.slice(0, 7) > h.ate))) return null;
      return { ref, data, nome: t === "a" ? "Adiantamento" : "Pagamento", v: feito || h.v || Math.round(paga * h.pct / 100), feito: feito > 0, pulou: feito === 0, tarde: feito === undefined && diasEntre(data, dia) > 5 };
    }).filter(Boolean);
  }
  /** O carnê do hábito: um papel por mês do ano, com quanto guardar e o que já foi. */
  const carne = (D, h, ano, dia) => Array.from({ length: 12 }, (_, i) => ano + "-" + p2(i + 1)).map(m => {
    const l = vezesDoMes(D, h, m, dia), vale = l.filter(x => !x.pulou);
    return { m, l, v: soma(vale, x => x.v), estado: !l.length ? "fora" : !vale.length ? "pulou" : vale.every(x => x.feito) ? "feito" : vale.some(x => x.tarde) ? "tarde" : "vem" };
  });
  /** Quantas vezes seguidas a pessoa guardou. Pular de propósito não quebra; esquecer quebra, depois de 5 dias. */
  function sequencia(D, h, dia) {
    const l = [];
    for (let m = h.criado.slice(0, 7); m <= dia.slice(0, 7); m = somaMes(m, 1)) l.push(...vezesDoMes(D, h, m, dia));
    let n = 0;
    for (const x of l.sort((a, b) => (a.data < b.data ? 1 : -1))) {
      if (x.feito) n++; else if (!x.pulou && diasEntre(x.data, dia) > 5) break;
    }
    return n;
  }
  /** Guardou mais de uma vez na mesma meta há pouco tempo, e ela não tem hábito? Vale perguntar. */
  const virouCostume = (D, m, dia) => !!D.sal.bruto && !m.hab && !m.feita && (!m.alvo || cabeNa(D, m, dia) > 0) && !(m.habNao && diasEntre(m.habNao, dia) < 90) && new Set(m.hist.filter(h => h.v > 0 && diasEntre(h.d, dia) <= 75).map(h => h.d)).size >= 2;
  /** O que está em uma meta, em lotes. O que sai, sai do mais antigo, como no CDB e no Tesouro. */
  function lotes(m, dia) {
    const b = m.base, l = b ? [{ d: b.d, v: b.v }] : [], tira = v => { while (v > 0.004 && l.length) { const x = Math.min(l[0].v, v); l[0].v = cent(l[0].v - x); v = cent(v - x); if (!l[0].v) l.shift(); } };
    m.hist.filter(h => !b || h.d > b.d).sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0)).forEach(h => (h.v > 0 ? l.push({ d: h.d, v: h.v }) : tira(-h.v)));
    const dif = cent(resta(m) - soma(l, x => x.v));
    if (dif > 0) l.push({ d: dia, v: dif }); else tira(-dif); // não dá para saber desde quando
    return l;
  }
  /** Quanto um lote vale em um dia, já sem o imposto, com os juros de hoje. Antes de 30 dias conta zero, por causa do IOF. */
  function valeLote(x, dia, tipo, tx) {
    const n = diasEntre(x.d, dia);
    if (!tipo || n < 30) return x.v;
    return tipo === "poup" ? x.v * Math.pow(1 + tx.poup / 100, Math.floor(n / 30.4)) : x.v + x.v * (Math.pow(1 + tx.cdi / 100, n / 365) - 1) * (1 - irDe(n));
  }
  const tipoDe = m => (ONDE[m.onde] || [])[1] || "";
  /** Quanto a meta já deve ter rendido onde está. É uma estimativa. */
  const rendeu = (m, dia, tx = BASE) => soma(lotes(m, dia), x => valeLote(x, dia, tipoDe(m), tx) - x.v);
  /** Quanto o hábito junta até o fim, mês a mês: "so" é o que foi guardado e "v" conta o rendimento, se os juros ficarem como hoje. */
  function projeta(D, m, h, dia, tx = BASE) {
    const tipo = tipoDe(m), ate = h.ate || somaMes(dia.slice(0, 7), 12), n = Math.max(1, Math.min(120, mesesEntre(dia, ate + "-01") + 1)), l = lotes(m, dia), pts = [];
    const vem = entradas(D, dia, n + 1).map(e => ({ d: e.data, v: doHabito(h, e.ref, e.v, e.data) }))
      .concat(D.receb.filter(r => r.real != null && r.data <= dia && diasEntre(r.data, dia) <= 45).map(r => ({ d: dia, v: doHabito(h, refDe(D, r), r.real, r.data) }))).filter(x => x.v).sort((a, b) => (a.d < b.d ? -1 : 1));
    let so = resta(m), i = 0, vezes = 0, guarda = 0, pronta = null, falta = cabeNa(D, m, dia);
    for (let k = 0, mm = dia.slice(0, 7); k < n; k++, mm = somaMes(mm, 1)) {
      const fim = noMes(mm, 31);
      for (; i < vem.length && vem[i].d <= fim; i++) {
        const v = Math.min(vem[i].v, falta);
        if (!(v > 0)) continue;
        l.push({ d: vem[i].d, v }); so = cent(so + v); falta = cent(falta - v); guarda = cent(guarda + v); vezes++;
        if (falta <= 0 && !pronta) pronta = vem[i].d;
      }
      pts.push({ data: fim, so, v: tipo ? cent(l.reduce((t, x) => t + valeLote(x, fim, tipo, tx), 0)) : so });
    }
    return { pts, vezes, guarda, pronta, rende: !!tipo, fim: pts[pts.length - 1] };
  }

  /* ---------- cofrinho do troco ---------- */
  const TROCOS = [1, 2, 5, 10];
  /** Quanto falta para um gasto virar um número redondo: de 5 em 5, 47 vira 50 e o troco é 3. */
  const trocoDe = (v, de) => cent(Math.ceil(cent(v) / de - 1e-9) * de - v);
  /** O troco dos gastos do dia a dia que ainda não foi guardado. Conta fixa e acerto de saldo não entram. */
  function troco(D) {
    const t = D.troco, l = t ? D.gastos.filter(g => !g.conta && !g.tr && g.data >= t.desde && !/^(Acerto|Caiu de valor)/.test(g.nome)).map(g => ({ g, v: trocoDe(g.valor, t.de) })).filter(x => x.v > 0) : [];
    return { v: soma(l, x => x.v), n: l.length, gastos: l.map(x => x.g) };
  }

  /* ---------- quem me deve ---------- */
  /** Quanto falta a pessoa devolver. */
  const devem = x => Math.max(0, cent(x.valor - soma(x.pagos, p => p.v)));
  const emprestado = D => soma(D.deve, devem);

  /* ---------- dinheiro da folga ---------- */
  /** Datas com um valor para gastar, como a folga. Os gastos desses dias saem dele, e não do limite do mês. */
  const comDinheiro = D => D.datas.filter(x => x.v > 0);
  const fimDaData = x => (x.ate && x.ate > x.data ? x.ate : x.data);
  const noPeriodo = (x, d) => d >= x.data && d <= fimDaData(x);
  const gastoNaData = (D, x) => soma(D.gastos.filter(g => !g.conta && noPeriodo(x, g.data)), g => g.valor);
  const faltaGastar = (D, x) => Math.max(0, cent(x.v - gastoNaData(D, x)));
  /** O que precisa ficar guardado hoje para as folgas que ainda não acabaram. */
  const reserva = (D, dia) => soma(comDinheiro(D).filter(x => fimDaData(x) >= dia), x => faltaGastar(D, x));
  /** Durante a folga: em que dia está, quanto já foi e quanto dá para gastar por dia até o fim. */
  function folgaDe(D, dia) {
    const x = comDinheiro(D).find(y => noPeriodo(y, dia));
    if (!x) return null;
    const de = diasEntre(x.data, fimDaData(x)) + 1, n = diasEntre(x.data, dia) + 1, foi = gastoNaData(D, x), hoje = soma(D.gastos.filter(g => !g.conta && g.data === dia), g => g.valor);
    return { x, n, de, foi, hoje, resta: cent(x.v - foi), porDia: cent(Math.max(0, x.v - foi + hoje) / (de - n + 1)) };
  }

  /** Quanto ainda dá para gastar hoje: da folga, se for dia dela, ou do limite do mês. Sem limite, devolve null. */
  function porHoje(D, dia) {
    const m = dia.slice(0, 7), n = ultimoDia(m) - +dia.slice(8) + 1, fg = folgaDe(D, dia), livre = Math.max(0, totais(D).livre), foi = soma(D.gastos.filter(g => !g.conta && g.data === dia), g => g.valor);
    if (fg) return { de: "folga", x: fg.x, n, foi: fg.hoje, porDia: fg.porDia, v: cent(fg.porDia - fg.hoje), so: false };
    if (!D.limite) return null;
    const mes = gastosDia(D, m), tem = cent(D.limite - mes + foi), porDia = cent(Math.max(0, tem) / n), v = cent(porDia - foi);
    return { de: "limite", n, foi, mes, porDia, v: Math.min(v, livre), so: v > livre, resta: cent(tem - foi) };
  }
  /** Divide uma conta por igual entre a pessoa e mais n. O centavo que não divide fica com ela. */
  function rachar(v, n) { const parte = Math.floor(Math.round(v * 100) / (n + 1)) / 100; return { parte, minha: cent(v - parte * n) }; }
  /** "João, Maria e Zé" em três nomes. */
  const nomesDe = t => [...new Set(String(t || "").split(/\s*(?:[,;+\n]|\se\s)\s*/i).map(x => x.trim()).filter(Boolean))].slice(0, 12).map(x => x[0].toUpperCase() + x.slice(1));

  /* ---------- conferir o holerite ---------- */
  /** Compara, linha por linha, o que veio no holerite com a conta do app. "h" só tem as linhas que a pessoa digitou. */
  function confere(D, f, h) {
    const dados = { ...dadosDaFolha(D, f), inssReal: null, irReal: null }, dias = diasDaFolha(D, f), t = tabelaDe(D, +f.slice(0, 4)), c = salario(D.sal, f, dados, t, dias), hora = c.hora, ig = (a, b) => Math.abs(cent(a - b)) <= 0.05;
    const veio = k => (h[k] == null ? null : h[k]), LINHAS = [["h100", "Horas a 100%", c.e100, hora * 2], ["h70", "Horas a 70%", c.e70, hora * 1.7], ["dsr", "Descanso (DSR)", c.dsr], ["inss", "INSS", c.inss], ["ir", "Imposto de Renda", c.ir], ["liq", "Pagamento do quinto dia", c.resto]];
    const l = LINHAS.filter(([k]) => veio(k) != null).map(([k, nome, app, porHora]) => {
      const dif = cent(h[k] - app), hs = porHora && !ig(h[k], app) ? cent(Math.round(Math.abs(dif) / porHora * 4) / 4) : 0;
      // só fala em horas se a diferença der um número redondo delas
      return { k, nome, app, veio: h[k], dif: ig(h[k], app) ? 0 : dif, horas: hs && Math.abs(hs * porHora - Math.abs(dif)) <= Math.max(0.1, porHora * 0.02) ? hs : 0 };
    });
    // o que devia ter vindo, usando os descontos do holerite quando eles foram digitados
    const extras = ["h100", "h70"].map(k => l.find(x => x.k === k)).filter(x => x && x.dif), mudou = l.filter(x => x.dif), falta = cent(-soma(extras, x => Math.min(0, x.dif)));
    const fecha = extras.length && dados.modo !== "horas" ? fechaQueBate(D, f, veio("h100"), veio("h70")) : null;
    return { linhas: l, bate: l.length > 0 && !mudou.length, mudou, falta, fecha, dsrSolto: !D.sal.dsr && h.dsr > 0, conta: c };
  }
  /** As horas do holerite batem se a folha fechar em outro dia? Devolve o dia, ou null. 0 é o fim do mês. */
  function fechaQueBate(D, f, v100, v70) {
    const bate = dia => { const S = { ...D, sal: { ...D.sal, fecha: dia } }, c = salario(S.sal, f, dadosDaFolha(S, f), TABELA); return (v100 == null || Math.abs(c.e100 - v100) < 1) && (v70 == null || Math.abs(c.e70 - v70) < 1); };
    // um dia só de diferença pode ser hora que faltou pagar: aí não dá para dizer que é o fechamento
    const dias = dia => Object.keys(dadosDaFolha({ ...D, sal: { ...D.sal, fecha: dia } }, f).dias), agora = dias(D.sal.fecha), muda = dia => { const x = dias(dia); return x.filter(d => !agora.includes(d)).length + agora.filter(d => !x.includes(d)).length; };
    const l = [0, 25, 15, 20, 10].filter(d => d !== D.sal.fecha && bate(d) && muda(d) > 1);
    return l.length ? l[0] : null;
  }
  /** E se eu fizer mais estas horas? Compara a folha com e sem elas. */
  function simulaExtras(D, f, h100, h70) {
    const x = horas(dadosDaFolha(D, f)), faz = (a, b) => salario(D.sal, f, { ...mesNovo(), modo: "horas", h100: a, h70: b }, tabelaDe(D, +f.slice(0, 4)), diasDaFolha(D, f)), sem = faz(x.h100, x.h70), com = faz(cent(x.h100 + h100), cent(x.h70 + h70));
    return { sem, com, mais: cent(com.liquido - sem.liquido), bruto: cent(com.total - sem.total), data: com.dataR };
  }

  /* ---------- quantos dias trabalhar para ganhar mais ---------- */
  const descansa = d => dataDe(d).getDay() === 0 || !!feriados(+d.slice(0, 4))[d];
  /** A 100% ou a 70%? Vale o que a pessoa mais marcou nos sábados e nos domingos e feriados. Sem nada marcado, 70% no sábado e 100% no resto. */
  function tipoDoDescanso(D, sabado) {
    const n = { 70: 0, 100: 0 };
    for (const [m, x] of Object.entries(D.sal.meses)) for (const [k, v] of Object.entries(x.dias || {})) { const d = m + "-" + k; if (sabado ? dataDe(d).getDay() === 6 && !descansa(d) : descansa(d)) n[v.t]++; }
    return n[70] === n[100] ? (sabado ? 70 : 100) : n[70] > n[100] ? 70 : 100;
  }
  /** Os próximos pagamentos que ainda dá para aumentar: a folha, o dia em que ela cai e até quando os dias contam. */
  const folhasAbertas = (D, dia, n = 4) => { const f = folhaDoDia(D, somaDias(dia, 1)); return Array.from({ length: n }, (_, i) => somaMes(f, i)).map(x => ({ f: x, data: diaDoResto(D.sal, x), ...periodo(D, x) })); };
  /** Os sábados, domingos e feriados que ainda vêm, entram na folha f e não estão marcados. Dias de folga ou viagem ficam fora. */
  function diasDeFolga(D, f, dia) {
    const p = periodo(D, f), l = [], fora = D.datas.filter(x => x.ate), t = { true: tipoDoDescanso(D, true), false: tipoDoDescanso(D, false) };
    for (let d = p.de > dia ? p.de : somaDias(dia, 1); d <= p.ate; d = somaDias(d, 1)) {
      const w = dataDe(d).getDay(), sab = w === 6 && !descansa(d), x = D.sal.meses[d.slice(0, 7)];
      if ((!sab && !descansa(d)) || (x && x.dias && x.dias[d.slice(8)]) || fora.some(y => d >= y.data && d <= y.ate)) continue;
      l.push({ d, sab, t: t[sab], h: D.sal.jornada[w] || D.sal.jornada[0] || 8 });
    }
    return l;
  }
  /**
   * "Quero mais mil reais em março": quais dias trabalhar para o pagamento da folha f subir v, já sem os descontos.
   * Devolve até três jeitos, do que usa menos dias para o que usa mais. Se nem todos os dias juntos chegam lá, devolve um só, com chega: false.
   */
  function paraGanhar(D, v, f, dia) {
    const l = diasDeFolga(D, f, dia), dom = l.filter(x => !x.sab), sab = l.filter(x => x.sab), hs = (x, t) => soma(x.filter(y => y.t === t), y => y.h);
    const jeito = (a, b) => { const dias = [...dom.slice(0, a), ...sab.slice(0, b)].sort((x, y) => (x.d < y.d ? -1 : 1)), x = simulaExtras(D, f, hs(dias, 100), hs(dias, 70)); return { a, b, dias, mais: x.mais, resto: x.com.resto, chega: x.mais >= v }; };
    const base = { f, data: diaDoResto(D.sal, f), ...periodo(D, f), dom: dom.length, sab: sab.length, tem: folha(D, f).resto }, todos = jeito(dom.length, sab.length);
    if (!todos.chega) return { ...base, chega: false, jeitos: l.length ? [todos] : [] };
    const primeiro = (n, faz) => { for (let i = 1; i <= n; i++) { const x = faz(i); if (x.chega) return x; } return null; }, so = [primeiro(dom.length, i => jeito(i, 0)), primeiro(sab.length, i => jeito(0, i))].filter(Boolean);
    const mistos = [];
    for (let a = 1; a <= dom.length; a++) { const x = primeiro(sab.length, b => jeito(a, b)); if (x && !so.some(y => y.b === 0 && y.a <= a)) mistos.push(x); }
    const ordem = (x, y) => x.dias.length - y.dias.length || x.mais - y.mais;
    return { ...base, chega: true, jeitos: [...so, ...mistos.sort(ordem).slice(0, 1)].sort(ordem) };
  }

  /** "2 domingos, 1 feriado e 1 sábado" */
  function nomeDias(l) {
    const dom = x => dataDe(x.d).getDay() === 0, n = [["domingo", "domingos", dom], ["feriado", "feriados", x => !x.sab && !dom(x)], ["sábado", "sábados", x => x.sab]].map(([um, varios, f]) => { const q = l.filter(f).length; return q ? `${q} ${q === 1 ? um : varios}` : ""; }).filter(Boolean);
    return n.length < 2 ? n.join("") : n.slice(0, -1).join(", ") + " e " + n[n.length - 1];
  }

  /* ---------- preço em dias de trabalho ---------- */
  /** Quanto cai limpo por um dia comum e por um dia a 100%, e a quantos deles um preço equivale. */
  function trabalho(D, v, dia) {
    if (!D.sal.bruto) return null;
    const base = salario({ ...D.sal, vt: false, outros: 0 }, dia.slice(0, 7), mesNovo(), tabelaDe(D, +dia.slice(0, 4))).liquido, semana = D.sal.jornada.slice(1).filter(h => h > 0).length || 5, um = cent(base / (semana * 52 / 12));
    const h = D.sal.jornada[0] || 8, cem = simulaExtras(D, folhaDoDia(D, dia), h, 0).mais;
    return { um, dias: v / um, cem, dias100: cem > 0 ? v / cem : 0, h };
  }

  /* ---------- à vista ou parcelado ---------- */
  /** Compara pagar à vista com deixar o dinheiro no CDB e ir tirando as parcelas. A primeira vence em 30 dias. */
  function comparaParcelas(vista, parcela, n, tx = BASE) {
    const total = cent(parcela * n), i = Math.pow(1 + tx.cdi / 100, 1 / 12) - 1, dias = k => Math.round(k * 365 / 12), k = Array.from({ length: n }, (_, x) => x + 1);
    const precisa = k.reduce((t, x) => t + parcela / (1 + (Math.pow(1 + i, x) - 1) * (1 - irDe(dias(x)))), 0), emDia = j => k.reduce((t, x) => t + parcela / Math.pow(1 + j, x), 0);
    let a = 0, b = 1;
    if (total > vista + 0.004) for (let x = 0; x < 60; x++) { const j = (a + b) / 2; if (emDia(j) > vista) a = j; else b = j; }
    const juros = total > vista + 0.004 ? (a + b) / 2 : 0, ganho = cent(vista - precisa);
    return { total, dif: cent(total - vista), precisa: cent(precisa), juros, ganho, melhor: ganho > 1 ? "parcela" : ganho < -1 ? "vista" : "igual" };
  }
  /** Quantos meses de gastos o dinheiro de hoje segura, pela média dos últimos meses completos. */
  function segura(D, dia, tem) {
    const l = [1, 2, 3].map(n => soma(D.gastos.filter(g => g.data.startsWith(somaMes(dia.slice(0, 7), -n))), g => g.valor)).filter(v => v > 0);
    if (!l.length) return null;
    const media = cent(soma(l, v => v) / l.length);
    return { media, meses: Math.max(0, tem) / media, n: l.length };
  }

  /* ---------- a casa ---------- */
  /** Simula um financiamento. No SAC a parcela começa maior e vai caindo; na Price ela é igual do começo ao fim. Sem os seguros. */
  function financia(valor, entrada, juros, anos, tipo) {
    const p = cent(valor - entrada), n = anos * 12, i = Math.pow(1 + juros / 100, 1 / 12) - 1;
    if (!(p > 0) || !(n > 0)) return null;
    if (tipo === "price") { const x = i ? p * i / (1 - Math.pow(1 + i, -n)) : p / n; return { p, n, primeira: cent(x), ultima: cent(x), total: cent(x * n), juros: cent(x * n - p), renda: cent(x / 0.3) }; }
    const a = p / n, j = i * p * (n + 1) / 2;
    return { p, n, primeira: cent(a + p * i), ultima: cent(a + a * i), total: cent(p + j), juros: cent(j), renda: cent((a + p * i) / 0.3) };
  }
  /** Quanto o banco costuma financiar para uma renda: a primeira parcela não passa de 30% dela. */
  function cabeNaRenda(renda, juros, anos, tipo) {
    const i = Math.pow(1 + juros / 100, 1 / 12) - 1, n = anos * 12, x = renda * 0.3;
    return cent(tipo === "price" ? (i ? x * (1 - Math.pow(1 + i, -n)) / i : x * n) : x / (1 / n + i));
  }

  /* ---------- agenda ---------- */
  /** Domingo ou feriado que a pessoa pode ter trabalhado e não marcou: hoje, no fim do dia, ou ontem. Só para quem já marca os dias. */
  function faltaMarcar(D, dia, horaAgora = "23:59") {
    if (!D.sal.bruto || !Object.values(D.sal.meses).some(x => Object.keys(x.dias).length)) return null;
    for (const d of horaAgora >= "14:00" ? [dia, somaDias(dia, -1)] : [somaDias(dia, -1)]) {
      const x = D.sal.meses[d.slice(0, 7)];
      if ((dataDe(d).getDay() === 0 || feriados(+d.slice(0, 4))[d]) && !D.ui.naoExtra.includes(d) && !(x && (x.modo === "horas" || x.dias[d.slice(8)]))) return d;
    }
    return null;
  }
  const ORDEM = ["cai", "volta", "vence", "guarda", "data"];
  /** Tudo que tem dia marcado entre "de" e "ate": o que cai, o que vence, o que guardar, as datas e quem vai devolver. */
  function agenda(D, dia, de, ate) {
    const l = [], dentro = d => d >= de && d <= ate, poe = x => { if (dentro(x.data)) l.push(x); }, vem = [];
    D.receb.filter(r => r.real == null).forEach(r => { vem.push({ data: r.data, v: r.prev, ref: refDe(D, r) }); poe({ data: r.data, t: "cai", nome: r.nome, v: r.prev, id: r.id, tarde: r.data < dia }); });
    const longe = Math.max(1, Math.min(120, mesesEntre(dia, ate) + 2));
    entradas(D, dia, longe, true).forEach(e => { vem.push(e); poe({ data: e.data, t: "cai", nome: e.nome, v: e.v, id: "", tarde: false }); });
    for (let m = de.slice(0, 7); m <= ate.slice(0, 7); m = somaMes(m, 1)) contasDe(D, m).filter(c => !c.gasto).forEach(c => poe({ data: c.data, t: "vence", nome: c.nome, v: c.valor, id: c.id + "@" + m, tarde: c.data < dia }));
    vem.sort((a, b) => (a.data < b.data ? -1 : 1));
    D.metas.filter(m => m.hab && !m.feita).forEach(m => {
      let cabe = cabeNa(D, m, dia);
      vem.forEach(e => { const v = Math.min(cabe, doHabito(m.hab, e.ref, e.v, e.data)); if (v > 0) { cabe = cent(cabe - v); poe({ data: e.data, t: "guarda", nome: m.nome, v, id: m.id, meta: m.id, tarde: false }); } });
    });
    D.datas.forEach(x => poe({ data: x.data, t: "data", nome: x.nome, v: x.v || 0, id: x.id, tarde: false }));
    D.deve.filter(x => x.volta && devem(x) > 0).forEach(x => poe({ data: x.volta, t: "volta", nome: x.nome, v: devem(x), id: x.id, tarde: x.volta < dia }));
    return l.sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : ORDEM.indexOf(a.t) - ORDEM.indexOf(b.t)));
  }
  /** Um mês, dia por dia: o que já entrou e saiu, e o que ainda vem. */
  function diaADia(D, m, dia) {
    const x = {}, de = d => (x[d] = x[d] || { entrou: 0, saiu: 0, cai: 0, vence: 0, guarda: 0, volta: 0, data: 0, l: [] });
    D.receb.filter(r => r.real != null && r.data.startsWith(m)).forEach(r => { const y = de(r.data); y.entrou = cent(y.entrou + r.real); y.l.push({ t: "entrou", nome: r.nome, v: r.real, id: r.id }); });
    D.gastos.filter(g => g.data.startsWith(m)).forEach(g => { const y = de(g.data); y.saiu = cent(y.saiu + g.valor); y.l.push({ t: "saiu", nome: g.nome, v: g.valor, id: g.id, cat: g.cat }); });
    agenda(D, dia, m + "-01", noMes(m, 31)).forEach(a => { const y = de(a.data); if (a.t === "data") y.data++; else y[a.t] = cent(y[a.t] + a.v); y.l.push(a); });
    return x;
  }

  /* ---------- perguntas ---------- */
  /** É uma pergunta, ou é para anotar? "Quanto gastei hoje" pergunta; "mercado 45" anota. */
  const ehPergunta = frase => !!querMais(frase) || /\?\s*$/.test(frase) || /^(e |ei |oi |entao |me (diz|fala|mostra|diga) |quero saber |sabe |sera que |eu )*(quanto|quanta|quantos|quantas|quando|qual|quais|onde|quem|posso|da pra|da para|consigo|como|cade|o que|com o que|em que|que dia|tenho quanto|meu saldo|saldo|ajuda|faltam? quanto|tem conta|vai dar)\b/.test(simples(frase).trim());
  const MESN = MESES.map(m => m.normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
  const DE_GANHAR = /^(quero|queria|gostaria|preciso|precisava|quanto|quantos|quantas|como|eu|de|que|devo|tenho|tem|mais|a|ao|as|o|os|e|em|no|na|nos|pra|para|por|com|ganhar|ganho|cair|caia|caiam|receber|tirar|fazer|faco|trabalhar|trabalhando|trabalho|dias?|domingos?|sabados?|feriados?|horas?|h|extras?|reais|real|conto|contos|limpos?|liquidos?|so|meu|minha|pagamento|salario|folha|proximo|mes|vem|este|esse|neste|nesse|deste|desse|da|dao|do|dar|conseguir|consigo|chegar|mil|cento|por)$/;
  /**
   * "Quero mais mil reais em março" ou "quantos domingos trabalhar para ganhar 500 a mais?": a pessoa diz o valor e quer saber os dias.
   * Devolve o valor, e se ele é o pagamento todo ("quero receber 5 mil"). Com qualquer palavra de outro assunto, devolve null.
   */
  function querMais(frase) {
    const s = simples(frase).replace(/(\d)\.(\d{3})\b/g, "$1$2").replace(/r\$/g, " ").replace(/\b(100|70|cem|setenta) ?(%|por cento)/g, " ").replace(/\b\d+ ?(dias?|horas?|h|domingos?|sabados?|feriados?)\b/g, " ").replace(/\b(20\d\d|dia \d{1,2})\b/g, " ").replace(/[^a-z0-9., ]/g, " ").replace(/\s+/g, " ").trim();
    if (!/\b(quero|queria|gostaria|preciso|precisava|quant[oa]s?|como)\b/.test(s) || !/\b(mais|extras?|ganhar|cair|caia|caiam|receber|tirar|trabalhar)\b/.test(s)) return null;
    if (s.split(" ").map(p => p.replace(/^[.,]+|[.,]+$/g, "")).some(p => p && !/^\d[\d.,]*$/.test(p) && UNIDADES[p] === undefined && !MESN.includes(p) && !DE_GANHAR.test(p))) return null;
    const v = lerFala(s).valor;
    return v >= 10 ? { v, total: !/\b(mais|extras?|ganhar)\b/.test(s) } : null;
  }
  /** O período que a pergunta diz: "ontem", "semana passada", "em dezembro". Olha para trás. */
  function periodoDe(s, dia) {
    const m = dia.slice(0, 7), ano = dia.slice(0, 4), seg = segundaDe(dia), um = (d, nome) => ({ de: d, ate: d, nome }), mes = (x, nome) => ({ de: x + "-01", ate: noMes(x, 31), nome, mes: x });
    const im = MESN.findIndex(n => new RegExp("\\b" + n + "\\b").test(s)), an = /\b(20\d\d)\b/.exec(s), alvo = im < 0 ? null : (an ? an[1] : m.slice(5) >= p2(im + 1) ? ano : String(+ano - 1)) + "-" + p2(im + 1);
    const nd = /\bdia (\d{1,2})\b|\b(\d{1,2}) de (?:janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b/.exec(s);
    if (nd) { const x = +(nd[1] || nd[2]), base = alvo || (x <= +dia.slice(8) ? m : somaMes(m, -1)); if (x >= 1 && x <= ultimoDia(base)) { const d = noMes(base, x); return um(d, `em ${x} de ${MESES[+base.slice(5) - 1]}`); } }
    if (alvo) return mes(alvo, "em " + MESES[im] + (mesesEntre(alvo, dia) < 12 ? "" : " de " + alvo.slice(0, 4)));
    if (/\bhoje\b/.test(s)) return um(dia, "hoje");
    if (/\banteontem\b/.test(s)) return um(somaDias(dia, -2), "anteontem");
    if (/\bontem\b/.test(s)) return um(somaDias(dia, -1), "ontem");
    const ult = /ultimos? (\d{1,3}) dias/.exec(s);
    if (ult) return { de: somaDias(dia, 1 - ult[1]), ate: dia, nome: `nos últimos ${+ult[1]} dias` };
    if (/semana (passada|anterior)|ultima semana/.test(s)) return { de: somaDias(seg, -7), ate: somaDias(seg, -1), nome: "na semana passada" };
    if (/\bsemana\b/.test(s)) return { de: seg, ate: somaDias(seg, 6), nome: "nesta semana" };
    if (/mes (passado|anterior)|ultimo mes/.test(s)) return mes(somaMes(m, -1), "em " + MESES[+somaMes(m, -1).slice(5) - 1]);
    if (/ano passado/.test(s)) return { de: +ano - 1 + "-01-01", ate: +ano - 1 + "-12-31", nome: "em " + (+ano - 1) };
    if (/\bano\b/.test(s)) return { de: ano + "-01-01", ate: ano + "-12-31", nome: "em " + ano };
    if (/\bmes\b/.test(s)) return mes(m, "neste mês");
    return null;
  }
  const palavras = t => simples(t).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(p => p.length > 2 && !/^(para|por|com|uma?|dos?|das?|meta|guardar|dinheiro|quitar|minha?|meu|que|nos?|nas?)$/.test(p));
  const temPalavra = (s, nome) => palavras(nome).some(p => new RegExp("\\b" + p.slice(0, Math.max(4, p.length - 2)) + "[a-z]*\\b").test(s));
  /** O dia que a pergunta aponta, para a frente: "dia 4 de fevereiro", "fim do mês", "daqui a 10 dias", "na folga". */
  function dataAlvo(D, s, dia) {
    const m = dia.slice(0, 7), ano = +dia.slice(0, 4), x = D.datas.filter(d => fimDaData(d) >= dia).sort((a, b) => (a.data < b.data ? -1 : 1)).find(d => temPalavra(s, d.nome));
    if (x) return /\b(depois|volta) d[ao]\b/.test(s) ? { data: somaDias(fimDaData(x), 1) } : { data: x.data, nome: x.nome, x };
    const im = MESN.findIndex(n => new RegExp("\\b" + n + "\\b").test(s)), an = /\b(20\d\d)\b/.exec(s), nd = /\bdia (\d{1,2})\b|\b(\d{1,2}) de [a-z]{4,}/.exec(s), barra = /\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/.exec(s);
    if (barra && +barra[2] >= 1 && +barra[2] <= 12) { const a = barra[3] ? (barra[3].length === 2 ? "20" + barra[3] : barra[3]) : ano; let d = noMes(a + "-" + p2(+barra[2]), Math.max(1, +barra[1])); if (d < dia && !barra[3]) d = +d.slice(0, 4) + 1 + d.slice(4); return { data: d }; }
    if (im >= 0) { const a = an ? +an[1] : p2(im + 1) < m.slice(5) ? ano + 1 : ano, mm = a + "-" + p2(im + 1), n = nd ? +(nd[1] || nd[2]) : 31; return { data: noMes(mm, Math.max(1, n)), mes: nd ? null : mm }; }
    if (nd) { const n = Math.max(1, +(nd[1] || nd[2])), d = noMes(m, n); return { data: d >= dia ? d : noMes(somaMes(m, 1), n) }; }
    const daqui = /\b(?:daqui (?:a )?|em |dentro de )(\d{1,3}|um|uma|dois|duas|tres|quatro|cinco|seis) (dias?|semanas?|mes(?:es)?|anos?)\b/.exec(s);
    if (daqui) { const n = UNIDADES[daqui[1]] || +daqui[1], u = daqui[2][0]; return { data: u === "d" ? somaDias(dia, n) : u === "s" ? somaDias(dia, 7 * n) : noMes(somaMes(m, u === "a" ? 12 * n : n), +dia.slice(8)) }; }
    if (/depois de amanha/.test(s)) return { data: somaDias(dia, 2) };
    if (/\bamanha\b/.test(s)) return { data: somaDias(dia, 1) };
    if (/(fim|final) do ano/.test(s)) return { data: ano + "-12-31" };
    if (/(fim|final) d[eo] mes que vem|mes que vem|proximo mes/.test(s)) return { data: noMes(somaMes(m, 1), 31), mes: somaMes(m, 1) };
    if (/(fim|final) do mes|\b(este|esse|neste|nesse) mes\b/.test(s)) return { data: noMes(m, 31), mes: m };
    if (/semana que vem|proxima semana/.test(s)) return { data: somaDias(segundaDe(dia), 13) };
    if (/(fim|final) da semana|\b(esta|essa|nesta|nessa) semana\b/.test(s)) return { data: somaDias(segundaDe(dia), 6) };
    return null;
  }
  const PARENTES = [["casament", "casar"], ["casa", "apartamento", "ape", "imovel"], ["pedido", "alianca", "noivado", "noivar"], ["divida", "quitar", "emprestimo", "devo"], ["reserva", "emergencia"], ["carro", "moto"], ["viagem", "viajar"]];
  /** A meta de que a pergunta fala. */
  function metaDe(D, s) {
    const l = D.metas.filter(m => !m.feita), tem = (t, p) => new RegExp("\\b" + p + (p.length > 4 ? "[a-z]*" : "") + "\\b").test(t);
    // "viagem" é a meta Viagem, e não a Mala da viagem: ganha a que tem mais do nome na pergunta
    const parte = m => { const p = palavras(m.nome); return p.length ? p.filter(x => temPalavra(s, x)).length / p.length : 0; }, melhor = l.map(m => [parte(m), m]).filter(x => x[0]).sort((a, b) => b[0] - a[0])[0];
    return melhor ? melhor[1] : l.find(m => PARENTES.some(g => g.some(p => tem(s, p)) && g.some(p => tem(simples(m.nome), p)))) || null;
  }
  /**
   * Responde uma pergunta com os dados do app, sem internet. Devolve a frase para mostrar e falar, um valor em destaque, linhas
   * de detalhe e a tela que tem mais. Devolve null se não entendeu. "tem" é o que há na conta e "inv", o que está investido.
   */
  function pergunta(D, frase, dia, { tem = 0, inv = 0, tx = BASE } = {}) {
    const s = " " + simples(frase).replace(/(\d)\.(\d{3})\b/g, "$1$2").replace(/r\$/g, " ").replace(/[?!"“”]/g, " ").replace(/\s+/g, " ").trim() + " ", eh = r => r.test(s);
    const R$ = v => (v < 0 ? "−" : "") + "R$\u00a0" + fmt(Math.abs(v)), dm = d => +d.slice(8) + " de " + MESES[+d.slice(5, 7) - 1] + (d.slice(0, 4) === dia.slice(0, 4) || Math.abs(diasEntre(dia, d)) < 200 ? "" : " de " + d.slice(0, 4)), dias = n => (n === 1 ? "1 dia" : `${n.toLocaleString("pt-BR")} dias`);
    const quando = d => { const n = diasEntre(dia, d); return n === 0 ? "hoje" : n === 1 ? "amanhã" : `em ${dm(d)}`; }, nomeDe = m => (m.segredo ? "a meta surpresa" : m.nome), t = totais(D), m = dia.slice(0, 7);
    const nums = (s.match(/\d+(?:[.,]\d+)?/g) || []).map(x => valor(x.replace(".", ","))).filter(x => x > 0), preco = () => { const f = lerFala(frase.replace(/\b\d+\s*(x|vezes|parcelas|dias?|horas?|meses|mes)\b/gi, " ")); return f.valor; };
    const livre = Math.max(0, t.livre), folga = cent(livre - deixar(D, m, dia)), ref = r => (/-a$/.test(r || "") ? "a" : /-r$/.test(r || "") ? "r" : ""), limpo = n => n.replace(/ \((restante|1ª parcela|2ª parcela)\)$/, "");
    const lista = l => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1]), noDia = d => "no dia " + +d.slice(8), na = x => (x.segredo ? "na meta surpresa" : "em " + x.nome), caps = x => x.replace(/^./, c => c.toUpperCase());

    const px = dataAlvo(D, s, dia);

    // quero mais mil reais em março
    const qm = querMais(frase);
    if (qm) {
      if (!D.sal.bruto) return { fala: "Coloque o seu salário para eu fazer esta conta.", ver: { a: "cfgSalario", nome: "Colocar o salário" } };
      const l = folhasAbertas(D, dia, 13), quer = px ? px.data.slice(0, 7) : "", f = l.find(x => x.data.startsWith(quer)) || l[0], fechou = !!quer && !f.data.startsWith(quer);
      // "quero receber 5 mil em março" conta tudo que cai no mês; sem o mês, só o próximo pagamento
      const tem = !qm.total ? 0 : quer && !fechou ? soma(entradas(D, dia, 14).filter(e => e.data.startsWith(quer)), e => e.v) : folha(D, f.f).resto, tudo = qm.total && qm.v > tem, v = tudo ? cent(qm.v - tem) : qm.v, r = paraGanhar(D, v, f.f, dia);
      const so = eh(/\b100 ?(%|por cento)/) ? x => x.t === 100 : eh(/\b70 ?(%|por cento)/) ? x => x.t === 70 : eh(/\bsabados?\b/) && !eh(/\bdomingos?\b/) ? x => x.sab : eh(/\b(domingos?|feriados?)\b/) && !eh(/\bsabados?\b/) ? x => !x.sab : null, quis = so && r.jeitos.find(x => x.dias.every(so)), jt = quis ? [quis, ...r.jeitos.filter(x => x !== quis)] : r.jeitos, j = jt[0];
      const antes = (fechou ? `O pagamento de ${MESES[+quer.slice(5) - 1]} já fechou. ` : "") + (so && !quis && r.chega ? "Só com esses dias não chega. " : ""), ver = { a: "ganhar", id: `${v}@${f.f}`, nome: "Ver os dias" }, onde = tudo && quer && !fechou ? `em ${MESES[+quer.slice(5) - 1]}` : `em ${dm(r.data)}`, vai = tudo ? cent(tem + (j ? j.mais : 0)) : 0;
      if (!j) return { fala: `${antes}Até ${dm(r.ate)} não sobrou sábado, domingo nem feriado livre.`, ver };
      const fala = r.chega ? `Para ${tudo ? "receber" : "cair"} ${R$(qm.v)}${tudo ? "" : " a mais"} ${onde}, ${j.dias.length === 1 ? "basta" : "são"} ${nomeDias(j.dias)} até ${dm(r.ate)}. ${tudo ? `Vai para ${R$(vai)}` : `Dá ${R$(j.mais)}`}, já sem os descontos.${jt[1] ? ` Outro jeito: ${nomeDias(jt[1].dias)}.` : ""}`
        : `Até ${dm(r.ate)} não chega a ${R$(qm.v)}${tudo ? "" : " a mais"}. Com ${nomeDias(j.dias)}, ${tudo ? `vai para ${R$(vai)} ${onde}` : `caem ${R$(j.mais)} a mais ${onde}`}.`;
      return { v: j.mais, rot: `${r.chega ? "Com" : "O máximo, com"} ${nomeDias(j.dias)}`, tom: r.chega ? "sim" : "", fala: antes + fala, linhas: jt.map(x => [caps(nomeDias(x.dias)), x.mais]), ver };
    }
    // quanto gastei por impulso
    if (eh(/\bimpulsos?\b/)) {
      const p = periodoDe(s, dia), x = p && p.mes ? p.mes : m, nm = MESES[+x.slice(5) - 1], q = impulsos(D, x), tot = soma(D.gastos.filter(g => g.data.startsWith(x)), g => g.valor), ant = impulsos(D, somaMes(x, -1));
      if (!q.n) return { fala: `Nenhum gasto marcado como impulso em ${nm}. Ao anotar, toque em Foi por impulso.`, ver: { a: "novo", nome: "Anotar um gasto" } };
      return { v: q.v, rot: `Por impulso, em ${nm}`, fala: `Em ${nm} ${q.n === 1 ? "foi 1 gasto" : `foram ${q.n} gastos`} por impulso, ${R$(q.v)}, ${Math.max(1, Math.round((q.v / tot) * 100))}% do que saiu.${ant.n ? ` No mês anterior, ${R$(ant.v)}.` : ""}`, linhas: q.l.slice(0, 5).map(g => [g.nome, g.valor]), ver: { a: "verResumo", id: x, nome: "Ver o mês" } };
    }
    // para onde foi o meu dinheiro
    if (eh(/\b(pra|para|por) ?onde\b.*\b(foi|vai|vao|indo|foram)\b|\bonde\b.*\b(meu dinheiro|o dinheiro)\b.*\b(foi|vai|indo)\b|\ba toa\b|\bgastos? pequenos?\b|\bbesteiras?\b/)) {
      const p = periodoDe(s, dia), x = p && p.mes ? p.mes : m, nm = MESES[+x.slice(5) - 1], cs = porCategoria(D, x), tot = soma(cs, c => c.v), q = pequenos(D, x), ver = { a: "verResumo", id: x, nome: "Ver o mês" };
      if (!tot) return { fala: `Nada anotado em ${nm}. Anote cada gasto, até o café, e eu mostro para onde o dinheiro vai.`, ver: { a: "novo", nome: "Anotar um gasto" } };
      return { v: tot, rot: `Saíram em ${nm}`, fala: `Em ${nm} saíram ${R$(tot)}. O que mais pesou foi ${cs[0].cat}, com ${R$(cs[0].v)}.${q.n > 2 ? ` Os ${q.n} gastos de até ${q.ate} reais somaram ${R$(q.v)}.` : ""}`, linhas: [...cs.slice(0, 4).map(c => [c.cat, c.v]), ...(q.n > 2 ? [["Só os de até R$ " + q.ate, q.v]] : [])], ver };
    }

    // 20% de 3.000, 30% do salário
    const pcs = /(\d+(?:[.,]\d+)?) ?(%|por cento) d[eoa]s? (?:meu |minha )?(.+)/.exec(s);
    if (pcs && !eh(/gastei|guardei|\b(100|70) ?(%|por cento) (dão|dao|da)\b/)) {
      const q = valor(pcs[1].replace(".", ",")), e = entradas(D, dia, 3).sort((a, b) => (a.data < b.data ? -1 : 1)), alvo = /adiant/.test(pcs[3]) ? e.find(x => ref(x.ref) === "a") : /salario|pagament/.test(pcs[3]) ? e.find(x => ref(x.ref) === "r") : null, base = alvo ? alvo.v : valor((/\d+(?:[.,]\d+)?/.exec(pcs[3]) || [""])[0].replace(".", ","));
      if (base) return { v: cent(base * q / 100), rot: `${fmtHoras(q)}% de ${R$(base)}`, fala: `${fmtHoras(q)}% ${alvo ? `do ${ref(alvo.ref) === "a" ? "adiantamento" : "pagamento"} ${quando(alvo.data)}, de ${R$(base)},` : `de ${R$(base)}`} são ${R$(cent(base * q / 100))}.` };
    }
    // quanto dá 12 dias a 100%
    const ex = [...s.matchAll(/(\d+(?:[.,]\d+)?) ?(dias?|horas?|h)? ?(?:extras? )?(?:a|de|em|com)? ?(100|70)\b/g)].filter(x => x[2] || eh(/hora|extra|dia/));
    if (ex.length && D.sal.bruto) {
      const j = D.sal.jornada[0] || 8, un = ex.reduce((l, x) => l.concat(x[2] || l[l.length - 1] || "h"), []), h = q => soma(ex.map((x, i) => (x[3] === q ? valor(x[1].replace(".", ",")) * (/^h/.test(un[i]) ? 1 : j) : 0)), v => v), h100 = h("100"), h70 = h("70"), f = folhaDoDia(D, dia), x = simulaExtras(D, f, h100, h70);
      if (h100 + h70 > 0 && h100 + h70 <= 400) return { v: x.mais, rot: "Limpos, já com os descontos", fala: `${caps(lista([h100 ? `${fmtHoras(h100)} horas a 100%` : "", h70 ? `${fmtHoras(h70)} horas a 70%` : ""].filter(Boolean)))} dão ${R$(x.mais)} limpos a mais. Fazendo até ${dm(periodo(D, f).ate)}, o pagamento de ${dm(x.data)} iria para ${R$(x.com.resto)}.`, linhas: [["Bruto", x.bruto], ["INSS e imposto a mais", cent(x.mais - x.bruto)], [`Pagamento de ${dm(x.data)}`, x.com.resto]], ver: { a: "simular", id: `${h100}@${h70}`, nome: "Simular" } };
    }
    // quanto rende 1.000 em 6 meses
    if (eh(/\brend(e|em|er|endo|imento)\b/) && (nums.length || eh(/\bmil\b/))) {
      const pr = /(\d{1,3}) ?(mes|meses|anos?)\b/.exec(s), n = pr ? Math.min(60, +pr[1] * (/ano/.test(pr[2]) ? 12 : 1)) : /\b(um|1) ano\b/.test(s) ? 12 : 12, v = preco() || nums[0], r = rende(v, Math.max(1, n), tx), tm = n === 12 ? "1 ano" : n === 1 ? "1 mês" : n % 12 ? `${n} meses` : `${n / 12} anos`;
      return { v: r.cdi, rot: `${R$(v)} em ${tm}, no CDB`, fala: `${R$(v)} em ${tm} rendem perto de ${R$(r.cdi)} em um CDB de 100% do CDI ou no Tesouro Selic, já sem o imposto. Na poupança, ${R$(r.poup)}.`, linhas: [["CDB ou Tesouro Selic", r.cdi], ["Poupança", r.poup]], ver: { a: "verSobra", id: String(v), nome: "Comparar" } };
    }
    if (eh(/\b(inflacao|ipca|inpc)\b/)) {
      const p = precosDe(D), a = subiu(p.ipca, 12), c = subiu(p.comida, 12), P = v => fmtHoras(Math.round(v * 1000) / 10) + "%";
      if (a) return { v: cent(100 * (1 + a.v)), rot: "O que custava R$\u00a0100 há um ano", fala: `Os preços subiram ${P(a.v)} em 12 meses, até ${nomeMes(a.ate)}.${c ? ` A comida ${c.v < 0 ? "caiu" : "subiu"} ${P(Math.abs(c.v))}.` : ""}`, ver: { a: "ir", id: "precos", nome: "Ver os preços" } };
    }
    if (eh(/\bsalario minimo\b/)) {
      const m = dia.slice(0, 7), l = [...precosDe(D).minimo.map(x => x[0]), ...Object.keys(MINIMO)].filter(x => x.slice(0, 4) === m.slice(0, 4)), v = MINIMO[m.slice(0, 4) + "-01"] || (precosDe(D).minimo.find(x => x[0] === l[l.length - 1]) || [0, 0])[1], q = Object.entries(MINIMO).find(([x]) => x > m);
      if (v) return { v, rot: `Salário mínimo de ${m.slice(0, 4)}`, fala: `O salário mínimo de ${m.slice(0, 4)} é ${R$(v)}.${q ? ` Em ${nomeMes(q[0])}, passa para ${R$(q[1])}.` : ""}` };
    }
    if (eh(/\bjuros?\b/) && eh(/\b(cartao|rotativo|fatura|cheque especial|emprestimo|credito)\b/)) {
      const p = precosDe(D), q = eh(/cheque especial/) ? ["cheque", "do cheque especial"] : eh(/emprestimo|credito pessoal/) && !eh(/cartao/) ? ["credito", "do empréstimo pessoal"] : ["rotativo", "do cartão, para quem não paga a fatura inteira,"], x = p[q[0]][p[q[0]].length - 1];
      if (x) return { fala: `Na média do Brasil, os juros ${q[1]} são de ${fmtHoras(x[1])}% ao mês, em ${nomeMes(x[0])}.`, ver: { a: "ir", id: "precos", nome: "Comparar" } };
    }
    if (eh(/\b(dolar|euro)\b/)) {
      const q = eh(/\beuro\b/) ? "euro" : "dolar", x = moeda(tx[q]), nome = q === "euro" ? "euro" : "dólar";
      return x ? { v: x.hoje, rot: `1 ${nome}, em ${dm(x.dia)}`, fala: `O ${nome} estava em ${R$(cent(x.hoje))} em ${dm(x.dia)}, pelo Banco Central. Em 12 meses, ele ${x.mudou >= 0 ? "subiu" : "caiu"} ${fmtHoras(Math.round(Math.abs(x.mudou) * 1000) / 10)}%.`, ver: { a: "ir", id: "sobra", nome: "Ver o gráfico" } } : { fala: `Ainda não li a cotação do ${nome}. Abra Sobrou dinheiro com internet.`, ver: { a: "ir", id: "sobra", nome: "Abrir" } };
    }
    // posso comprar um tênis de 300?
    if (eh(/\b(posso|da (pra|para)|consigo|tem como|vai dar (pra|para))\b.*\b(compra|gasta|paga|leva|pega)/) && !eh(/quanto/)) {
      const v = preco(), vz = /(\d{1,2}) ?(x|vezes|parcelas)\b/.exec(s), n = vz ? Math.max(1, +vz[1]) : 1;
      if (v) {
        const r = posso(D, v, n, dia), ver = { a: "possoV", id: `${v}@${n}`, nome: "Ver a conta" };
        if (n > 1) return { v: r.parcela, rot: `${n} parcelas de`, tom: r.cabe ? "sim" : "nao", fala: r.cabe ? `A parcela de ${R$(r.parcela)} cabe. Depois dela, ainda sobram ${R$(cent(r.sobraMes - r.parcela))} do salário por mês.` : r.sobraMes == null ? "Coloque o seu salário para eu fazer esta conta." : `A parcela de ${R$(r.parcela)} não cabe. Do salário, sobram ${R$(Math.max(0, r.sobraMes))} por mês depois das contas e dos gastos.`, ver };
        const mm = r.metas.map(x => D.metas.find(y => y.id === x.id)).filter(Boolean);
        return { v, rot: r.cabe ? "Dá para comprar" : r.aperta ? "Dá, mas aperta" : "Hoje ainda não", tom: r.cabe ? "sim" : r.aperta ? "quase" : "nao", fala: (r.cabe ? `Dá, sim. Ainda sobram ${R$(cent(r.folga - v))} livres, fora as contas e o que está reservado.` : r.aperta ? `Dá, mas aperta: tira ${R$(cent(v - r.folga))} do que estava reservado para o mês.${r.quando ? ` Sem apertar, ${quando(r.quando)}.` : ""}` : r.quando ? `Hoje ainda não. Pelo previsto, dá ${quando(r.quando)}.` : "Pelo previsto, não cabe nos próximos 12 meses.") + (r.cabe || r.aperta ? (mm.length ? ` ${mm.length > 1 ? "Estas metas atrasam" : "Esta meta atrasa"}: ${lista(mm.map(nomeDe))}.` : "") : ""), ver };
      }
    }
    if (px && px.x && px.x.v && eh(/\b(levar|levo|separei|separado|reserv\w*|gastar|posso)\b/)) { const n = diasEntre(px.x.data, fimDaData(px.x)) + 1; return { v: px.x.v, rot: `Para gastar ${n > 1 ? `em ${dias(n)}` : ""}`, fala: `Para ${px.x.nome}, você separou ${R$(px.x.v)}${n > 1 ? `: dá ${R$(cent(px.x.v / n))} por dia` : ""}.`, ver: { a: "editData", id: px.x.id, nome: "Ver a data" } }; }
    if (eh(/quanto (eu |ainda |ja )*(posso|da (pra|para)|consigo) gasta/) || eh(/\blimite\b/)) {
      const fg = folgaDe(D, dia), resta = cent(D.limite - gastosDia(D, m)), n = ultimoDia(m) - +dia.slice(8) + 1;
      if (fg) return { v: Math.max(0, cent(fg.porDia - fg.hoje)), rot: "Ainda dá para gastar hoje", fala: `Na ${fg.x.nome}, dá ${R$(fg.porDia)} por dia. Hoje já foram ${R$(fg.hoje)}, e restam ${R$(Math.max(0, fg.resta))} até ${dm(fimDaData(fg.x))}.` };
      if (eh(/hoje/) && D.limite && resta >= 0) {
        const p = porHoje(D, dia);
        return { v: Math.max(0, p.v), rot: "Ainda dá para gastar hoje", tom: p.v <= 0 ? "quase" : "", fala: `${p.v > 0 ? `Hoje ainda dá para gastar ${R$(p.v)}` : "O de hoje já foi"}${p.foi ? `. Já foram ${R$(p.foi)}` : ""}. Restam ${R$(resta)} do limite de ${R$(D.limite)} para ${dias(n)}.`, ver: { a: "verGastos", nome: "Ver gastos" } };
      }
      if (D.limite) return { v: eh(/hoje|por dia/) ? Math.max(0, cent(resta / n)) : Math.max(0, resta), rot: eh(/hoje|por dia/) ? "Por dia, até o fim do mês" : "Resta do limite do mês", tom: resta < 0 ? "nao" : "", fala: resta < 0 ? `O limite do mês já passou: foram ${R$(-resta)} a mais que os ${R$(D.limite)}.` : `Restam ${R$(resta)} do limite de ${R$(D.limite)}. Até o fim do mês, dá ${R$(cent(resta / n))} por dia.`, ver: { a: "verGastos", nome: "Ver gastos" } };
      return { v: Math.max(0, folga), rot: "Livre, fora o que está reservado", fala: folga > 0 ? `Você tem ${R$(folga)} livres, fora as contas e o que está reservado. Até o fim do mês, dá ${R$(cent(folga / n))} por dia.` : "Hoje, tudo o que está livre já tem destino: contas, hábitos ou a folga.", ver: { a: "limite", nome: "Pôr um limite" } };
    }
    // quem me deve
    if (eh(/\b(me deve|me devem|devendo|emprestei|emprestad)/)) {
      const l = D.deve.filter(x => devem(x) > 0), q = l.filter(x => temPalavra(s, x.nome)), z = q.length ? q : l;
      if (!l.length) return { v: 0, rot: "Emprestado", fala: "Ninguém está te devendo.", ver: { a: "ir", id: "deve", nome: "Abrir" } };
      return { v: soma(z, devem), rot: q.length ? q[0].nome + " deve" : "Para receber de volta", fala: q.length ? `${q[0].nome} deve ${R$(devem(q[0]))}${q[0].volta ? `, e combinou de pagar ${q[0].volta < dia ? "em " + dm(q[0].volta) : quando(q[0].volta)}` : ""}.` : `São ${R$(soma(l, devem))}: ${lista(l.slice(0, 4).map(x => `${x.nome} ${R$(devem(x))}`))}.`, linhas: z.map(x => [x.nome, devem(x)]), ver: { a: "ir", id: "deve", nome: "Abrir" } };
    }
    // quanto gastei com comida em dezembro
    if (eh(/\b(gast(ei|o|os|amos|ou|aram|ando|ar)|despesas?|custou|torrei|paguei)\b/) && !eh(/\b(vou|devo) gasta/)) {
      const p = periodoDe(s, dia) || { de: m + "-01", ate: noMes(m, 31), nome: "neste mês", mes: m }, todos = D.gastos.filter(g => g.data >= p.de && g.data <= p.ate);
      if (eh(/ultimo gasto|ultima compra/)) { const g = [...D.gastos].sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0))[0]; return g ? { v: g.valor, rot: g.nome, fala: `O último gasto foi ${g.nome}, de ${R$(g.valor)}, ${g.data === dia ? "hoje" : "em " + dm(g.data)}.`, ver: { a: "verGastos", nome: "Ver gastos" } } : { fala: "Ainda não tem nenhum gasto anotado." }; }
      const cat = CATEGORIAS.find(c => new RegExp("\\b" + simples(c) + "\\b").test(s)), qual = (/\b(?:com|no|na|em|de|do|da) (?:o |a |os |as |um |uma )?(.+)/.exec(s.replace(/\b(em|no|na|nesta?|nesse?|neste|desta?|deste|desse?|dessa|de|do|da|dos|das)? ?(hoje|ontem|anteontem|semana passada|esta semana|essa semana|semana|mes passado|este mes|esse mes|mes|ano passado|este ano|esse ano|ano|ultimos? \d+ dias|dia \d+|\d+ de [a-z]+|(janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)( de 20\d\d)?)\b/g, " ")) || [])[1];
      const ps = qual && !eh(/(onde|com o que|em que) (eu )?(mais )?gast/) ? palavras(qual).filter(x => !/^(mais|total|tudo|dia|medio|media|maior|gastos?)$/.test(x)) : [], porNome = ps.length ? todos.filter(g => ps.some(x => simples(g.nome).includes(x))) : [];
      const usa = porNome.length ? porNome : cat ? todos.filter(g => g.cat === cat) : ps.length ? [] : todos, alvo = porNome.length ? qual.trim() : cat || (ps.length ? qual.trim() : ""), v = soma(usa, g => g.valor), com = alvo ? ` com ${alvo}` : "", ver = p.mes ? { a: "verGastosMes", id: p.mes, nome: "Ver gastos" } : { a: "verGastos", nome: "Ver gastos" };
      if (!usa.length) return { v: 0, rot: caps(p.nome), fala: `Nenhum gasto${com} ${p.nome}.`, ver };
      if (eh(/maior/) ) { const g = [...usa].sort((a, b) => b.valor - a.valor)[0]; return { v: g.valor, rot: g.nome, fala: `O maior gasto ${p.nome} foi ${g.nome}, de ${R$(g.valor)}, em ${dm(g.data)}.`, ver }; }
      const cs = CATEGORIAS.map(c => [c, soma(usa.filter(g => g.cat === c), g => g.valor)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
      if (eh(/(onde|com o que|em que|o que) (eu |que )?(mais )?(gast|pes)/)) return { v: cs[0][1], rot: cs[0][0], fala: `${caps(p.nome)}, o que mais pesou foi ${cs[0][0]}, com ${R$(cs[0][1])}${cs[1] ? `, e depois ${cs[1][0]}, com ${R$(cs[1][1])}` : ""}. No total, foram ${R$(v)}.`, linhas: cs.slice(0, 5), ver };
      if (eh(/por dia|media/)) { const n = diasEntre(p.de, p.ate < dia ? p.ate : dia) + 1; return { v: cent(v / n), rot: "Por dia", fala: `${caps(p.nome)}, foram ${R$(cent(v / n))} por dia${com}, em média.`, ver }; }
      const top = [...usa].sort((a, b) => b.valor - a.valor).slice(0, 4);
      return { v, rot: caps(p.nome) + com, fala: `Você gastou ${R$(v)}${com} ${p.nome}, em ${usa.length === 1 ? "1 vez" : `${usa.length} vezes`}.`, linhas: alvo ? top.map(g => [`${g.nome}, dia ${+g.data.slice(8)}`, g.valor]) : cs.slice(0, 5), ver };
    }
    // quanto sobrou em dezembro
    if (eh(/\bsobr(ou|ei|amos)\b/) && periodoDe(s, dia) && periodoDe(s, dia).mes) { const p = periodoDe(s, dia), x = fechamento(D, p.mes); return { v: x.sobrou, rot: `Sobrou ${p.nome}`, fala: `${caps(p.nome)} entraram ${R$(x.entrou)} e saíram ${R$(x.gastou)}. ${x.sobrou < 0 ? `Faltaram ${R$(-x.sobrou)}` : `Sobraram ${R$(x.sobrou)}`}${x.guardou > 0 ? `, e ${R$(x.guardou)} foram para as metas` : ""}.`, linhas: [["Entrou", x.entrou], ["Saiu", -x.gastou], ["Guardou", x.guardou]], ver: { a: "verResumo", id: p.mes, nome: "Ver o resumo" } }; }
    if (eh(/\bfgts\b/)) return D.sal.fgts ? { v: fgtsEm(D, dia), rot: "FGTS, previsto", fala: `O seu FGTS deve estar em ${R$(fgtsEm(D, dia))}, pelo saldo que você colocou e os depósitos depois dele.`, ver: { a: "ir", id: "direitos", nome: "Abrir" } } : { fala: "Coloque o saldo do FGTS uma vez, e eu somo os próximos depósitos.", ver: { a: "fgts", nome: "Colocar o saldo" } };
    const meta = metaDe(D, s), eDin = eh(/\b(quanto dinheiro|quanto (eu )?(vou|devo|vai) (ter|estar|sobrar|ficar)|vou ter|vou estar|vai sobrar|terei)\b/);
    // quantos dias faltam para a folga
    if ((eh(/quantos? (dias|tempo|semanas)/) || (px && px.x && eh(/quando|falta|que dia/) && !eDin)) && !(meta && !(px && px.x))) {
      const e = entradas(D, dia, 3).filter(x => (eh(/adiant/) ? ref(x.ref) === "a" : eh(/salario|pagament/) ? ref(x.ref) === "r" : true)).sort((a, b) => (a.data < b.data ? -1 : 1))[0], x = px || (e && eh(/salario|pagament|adiant|receber|cair|cai\b/) ? { data: e.data, nome: limpo(e.nome) } : D.datas.filter(y => y.data >= dia).sort((a, b) => (a.data < b.data ? -1 : 1))[0]);
      if (x) { const n = diasEntre(dia, x.data); return { n: Math.max(0, n), rot: n === 1 ? "dia" : "dias", fala: n <= 0 ? `${x.nome || "Esse dia"} é hoje.` : x.nome ? `${x.nome}: ${n === 1 ? "falta" : "faltam"} ${dias(n)}. É ${quando(x.data)}.` : `${n === 1 ? "Falta" : "Faltam"} ${dias(n)} para ${dm(x.data)}.`, ver: x.x ? { a: "editData", id: x.x.id, nome: "Ver a data" } : null }; }
    }
    // quanto falta para o casamento, quando a casa fica pronta
    if (meta && !eDin) {
      const g = cent(meta.guardado), falta = Math.max(0, cent(alvoEm(D, meta, dia) - g)), nome = nomeDe(meta), p = plano(D, dia).fim[meta.id], pc = meta.alvo ? Math.floor(Math.min(1, g / meta.alvo) * 100) : 0, ver = { a: "ir", id: "metas", nome: "Ver as metas" };
      if (!meta.alvo) return { v: g, rot: caps(nome), fala: `${caps(na(meta))}, você já guardou ${R$(g)}. Ela não tem um valor certo.`, ver };
      if (!falta) return { v: g, rot: caps(nome), tom: "sim", fala: `${caps(nome)} está completa, com ${R$(g)}.`, ver };
      if (eh(/quando|que dia|quanto tempo|pronta/)) return { v: falta, rot: `Faltam para ${nome}`, fala: p ? `Pelo plano, ${nome} fica pronta ${quando(p)}. Faltam ${R$(falta)}.` : `Pelo previsto, ${nome} ainda não fica pronta. Faltam ${R$(falta)}.`, ver: { a: "plano", nome: "Ver o plano" } };
      const pm = porMes({ ...meta, alvo: alvoEm(D, meta, meta.ate || dia) }, dia);
      return { v: eh(/falta|preciso|resta/) ? falta : g, rot: eh(/falta|preciso|resta/) ? `Faltam para ${nome}` : `Guardado ${na(meta)}`, fala: `${eh(/falta|preciso|resta/) ? `Faltam ${R$(falta)} para ${nome}. Você já tem ${R$(g)}, ${pc}%.` : `${caps(na(meta))}, você tem ${R$(g)}, ${pc}%. Faltam ${R$(falta)}.`}${pm ? ` Guardando ${R$(pm)} por mês, dá até ${nomeMes(meta.ate.slice(0, 7))}.` : ""}`, ver };
    }
    // quanto vou ter na folga
    if (eh(/\b(vou|vai|devo|irei) (ter|estar|sobrar|ficar)\b|\bterei\b/)) {
      const x = px || (() => { const y = D.datas.filter(z => z.data > dia).sort((a, b) => (a.data < b.data ? -1 : 1))[0]; return y ? { data: y.data, nome: y.nome } : { data: noMes(m, 31) }; })(), n = Math.min(1500, Math.max(0, diasEntre(dia, x.data))), y = previsao(D, dia, Math.max(1, n), cent(tem + inv))[n], entra = soma(entradas(D, dia, Math.ceil(n / 28) + 1).filter(e => e.data <= x.data), e => e.v);
      return { v: y.v, rot: `Em ${dm(x.data)}`, fala: `Em ${dm(x.data)}${x.nome ? `, ${x.nome},` : ""} você deve ter ${R$(y.v)}, contando as metas e já sem as contas e os gastos até lá.`, linhas: [["Tem hoje", cent(tem + inv)], ["Ainda cai", entra], ["Sai até lá", cent(y.v - tem - inv - entra)]], ver: { a: "ir", id: "calendario", nome: "Ver no calendário" } };
    }
    // quanto recebi em dezembro
    if (eh(/\b(recebi|ganhei|entrou|entraram|caiu|cairam)\b/) && !eh(/\b(guardei|juntei)\b/)) {
      const p = periodoDe(s, dia) || { de: m + "-01", ate: noMes(m, 31), nome: "neste mês", mes: m }, l = D.receb.filter(r => r.real != null && r.data >= p.de && r.data <= p.ate);
      return { v: soma(l, r => r.real), rot: caps(p.nome), fala: l.length ? `${caps(p.nome)} ${l.length === 1 ? "entrou" : "entraram"} ${R$(soma(l, r => r.real))}: ${lista(l.slice(0, 4).map(r => limpo(r.nome)))}.` : `Nada marcado como recebido ${p.nome}.`, linhas: l.slice(0, 6).map(r => [`${limpo(r.nome)}, dia ${+r.data.slice(8)}`, r.real]), ver: { a: "verReceb", nome: "Ver recebimentos" } };
    }
    if (eh(/\b(guardei|juntei|economizei|poupei|separei|guardado|guardada|juntado)\b/)) {
      const p = periodoDe(s, dia), v = p ? soma(D.metas, x => soma(x.hist.filter(h => h.d >= p.de && h.d <= p.ate), h => h.v)) : soma(D.metas.filter(x => !x.feita), x => resta(x)), l = D.metas.filter(x => !x.feita).map(x => [caps(nomeDe(x)), p ? soma(x.hist.filter(h => h.d >= p.de && h.d <= p.ate), h => h.v) : resta(x)]).filter(x => x[1]);
      return { v, rot: p ? caps(p.nome) : "Guardado nas metas", fala: p ? (v > 0 ? `${caps(p.nome)}, você guardou ${R$(v)}.` : `Nada guardado ${p.nome}.`) : v > 0 ? `Você tem ${R$(v)} guardados, em ${l.length === 1 ? "1 meta" : l.length + " metas"}.` : "Ainda não tem nada guardado nas metas.", linhas: l.slice(0, 6), ver: { a: "ir", id: "metas", nome: "Ver as metas" } };
    }
    if (eh(/\b(por|minha|uma|cada|da) hora\b/) && D.sal.bruto) { const h = horaEm(D.sal, dia); return { v: cent(h), rot: "A hora normal", fala: `A sua hora normal é ${R$(cent(h))}. A 100%, ${R$(cent(h * 2))}. A 70%, ${R$(cent(h * 1.7))}. Tudo antes dos descontos.`, linhas: [["Hora normal", cent(h)], ["Hora a 70%", cent(h * 1.7)], ["Hora a 100%", cent(h * 2)]] }; }
    if (eh(/\b(por|um|cada) dia\b/) && eh(/ganho|recebo|vale/)) { const x = trabalho(D, 1, dia); if (x) return { v: x.um, rot: "Um dia normal, limpo", fala: `Um dia normal dá ${R$(x.um)} limpos. Um dia a 100%, ${R$(x.cem)}.`, linhas: [["Dia normal", x.um], [`Dia a 100%, ${fmtHoras(x.h)} h`, x.cem]] }; }
    if (eh(/\b(horas? extras?|extras?|quantas horas)\b/)) {
      const im = MESN.findIndex(n => new RegExp("\\b" + n + "\\b").test(s)), f = im >= 0 ? folhaDoDia(D, (p2(im + 1) < m.slice(5) && +m.slice(5) - im > 6 ? +m.slice(0, 4) + 1 : m.slice(0, 4)) + "-" + p2(im + 1) + "-01") : folhaDoDia(D, dia), c = folha(D, f), pr = periodo(D, f), v = extrasDe(c);
      return { v, rot: `Cai em ${dm(c.dataR)}, antes dos descontos`, fala: v ? `De ${dm(pr.de)} a ${dm(pr.ate)}, são ${lista([c.h100 ? `${fmtHoras(c.h100)} horas a 100%` : "", c.h70 ? `${fmtHoras(c.h70)} horas a 70%` : ""].filter(Boolean))}: ${R$(v)} antes dos descontos. Cai em ${dm(c.dataR)}.` : `Nenhuma hora extra marcada de ${dm(pr.de)} a ${dm(pr.ate)}.`, linhas: v ? [["A 100%", c.e100], ["A 70%", c.e70], ["Pagamento todo", c.resto]].filter(x => x[1]) : [], ver: { a: "ir", id: "salario", nome: "Abrir o calendário" } };
    }
    // quando cai o salário, quanto vou receber em fevereiro
    if (eh(/\b(cai|caem|cair|receb[eo]r?|recebemos|vou receber|entra|entram|pagamento|salario|adiantamento|quinto dia|decimo|13|plr|bonus|proximo dinheiro)\b/)) {
      const l = entradas(D, dia, 14).sort((a, b) => (a.data < b.data ? -1 : 1)).filter(e => e.data <= somaDias(dia, 400)), qual = eh(/adiant/) ? x => ref(x.ref) === "a" : eh(/\b(13|decimo)\b/) ? x => /^13/.test(x.nome) : eh(/salario|pagamento|quinto/) ? x => ref(x.ref) === "r" : eh(/\bplr\b/) ? x => /plr/.test(simples(x.nome)) : eh(/\bbonus\b/) ? x => /bonus/.test(simples(x.nome)) : null, noDiaX = px && !px.mes && !px.x && !qual ? px.data : null, nome = qual || noDiaX ? null : l.find(e => temPalavra(s, limpo(e.nome).replace(/\b(valor|extra|dia)\b/gi, "")));
      if (noDiaX) { // o dia 20 pode cair na sexta, dia 19
        const x = l.filter(e => e.data <= noDiaX && diasEntre(e.data, noDiaX) <= 2), ver = { a: "verReceb", nome: "Ver recebimentos" };
        return x.length ? { v: soma(x, e => e.v), rot: `Cai ${quando(x[0].data)}`, fala: `${caps(quando(x[0].data))} ${x.length === 1 ? "cai" : "caem"} ${R$(soma(x, e => e.v))}: ${lista(x.map(e => limpo(e.nome)))}.`, linhas: x.map(e => [limpo(e.nome), e.v]), ver } : { v: 0, rot: caps(quando(noDiaX)), fala: `Nada previsto para ${dm(noDiaX)}.${l[0] ? ` O próximo é ${limpo(l[0].nome)}, ${quando(l[0].data)}.` : ""}`, ver };
      }
      const z = nome ? l.filter(e => e.nome === nome.nome) : qual ? l.filter(qual) : l, ver = { a: "verReceb", nome: "Ver recebimentos" };
      if (!z.length) return { fala: l.length ? "Não achei esse pagamento. Veja a lista no Extrato." : "Ainda não tem nada para cair. Coloque o seu salário ou lance um recebimento.", ver };
      const pm = px && px.mes ? px.mes : /\bmes\b/.test(s) ? m : null;
      if (pm && !eh(/quando|que dia/)) { const x = z.filter(e => e.data.startsWith(pm)); return { v: soma(x, e => e.v), rot: caps(nomeMes(pm)), fala: x.length ? `Em ${MESES[+pm.slice(5) - 1]} ${x.length === 1 ? "cai" : "caem"} ${R$(soma(x, e => e.v))}: ${lista(x.slice(0, 5).map(e => `${limpo(e.nome)} ${noDia(e.data)}`))}.` : `Nada previsto para ${nomeMes(pm)}.`, linhas: x.slice(0, 6).map(e => [`${limpo(e.nome)}, dia ${+e.data.slice(8)}`, e.v]), ver }; }
      const e = (px && !px.mes && z.find(y => y.data >= px.data)) || z[0], juntos = qual || nome ? [e] : z.filter(y => y.data === e.data);
      return { v: soma(juntos, y => y.v), rot: `${caps(lista(juntos.map(y => limpo(y.nome))))}, ${quando(e.data)}`, fala: `${juntos.length === 1 ? `${limpo(e.nome)} cai` : `${caps(lista(juntos.map(y => limpo(y.nome))))} caem`} ${quando(e.data)}${diasEntre(dia, e.data) > 1 ? `, daqui a ${dias(diasEntre(dia, e.data))}` : ""}: ${R$(soma(juntos, y => y.v))}.`, linhas: z.filter(y => y !== e).slice(0, 3).map(y => [`${limpo(y.nome)}, ${dm(y.data)}`, y.v]), ver };
    }
    if (eh(/\b(contas?|boletos?|vence|vencem|pagar)\b/) && !eh(/na conta|da conta|minha conta/)) {
      const l = [m, somaMes(m, 1)].flatMap(x => contasDe(D, x)).filter(c => !c.gasto && c.data <= (px ? px.data : noMes(m, 31) > somaDias(dia, 10) ? noMes(m, 31) : somaDias(dia, 31))), v = soma(l, c => c.valor), ver = { a: "verGastos", nome: "Ver contas" };
      return l.length ? { v, rot: "Falta pagar", fala: `Falta pagar ${R$(v)}: ${lista(l.slice(0, 5).map(c => `${c.nome} ${c.data < dia ? "venceu em " + dm(c.data) : c.data === dia ? "vence hoje" : noDia(c.data)}`))}.`, linhas: l.slice(0, 6).map(c => [`${c.nome}, dia ${+c.data.slice(8)}`, c.valor]), ver } : { v: 0, rot: "Falta pagar", fala: D.contas.length ? "Nenhuma conta para pagar agora." : "Você ainda não tem contas fixas no app.", ver };
    }
    if (eh(/\b(tenho|tem|sobrou|sobra|sobrando|saldo|livre|disponivel|total|dinheiro)\b/)) {
      const preso = soma(D.metas, x => (x.onde ? 0 : resta(x))), so = eh(/livre|disponivel|sobr/);
      return { v: so ? t.livre : tem, rot: so ? "Livre para usar" : "Você tem hoje na conta", fala: so ? `Você tem ${R$(t.livre)} livres${folga !== livre ? `. Tirando as contas e o que está reservado, sobram ${R$(Math.max(0, folga))}` : ""}.` : `Você tem ${R$(tem)} na conta: ${R$(t.livre)} livres${preso ? ` e ${R$(preso)} separados nas metas` : ""}.${inv ? ` Investido, mais ${R$(inv)}.` : ""}`, linhas: [["Livre", t.livre], ...(preso ? [["Separado nas metas", preso]] : []), ...(inv ? [["Investido", inv]] : []), ...(t.fora ? [["Emprestado", t.fora]] : [])] };
    }
    return null;
  }

  /* ---------- a semana ---------- */
  /** A segunda-feira da semana de um dia. */
  const segundaDe = d => somaDias(d, -((dataDe(d).getDay() + 6) % 7));
  /** Uma semana, de segunda a domingo: o gasto de cada dia, o que entrou e o que foi para as metas. */
  function semana(D, seg) {
    const fim = somaDias(seg, 6), tem = d => d >= seg && d <= fim, g = D.gastos.filter(x => tem(x.data));
    return {
      seg, fim, n: g.length, gastou: soma(g, x => x.valor),
      guardou: soma(D.metas, m => soma(m.hist.filter(h => tem(h.d)), h => h.v)),
      entrou: soma(D.receb.filter(r => r.real != null && tem(r.data)), r => r.real),
      dias: Array.from({ length: 7 }, (_, i) => somaDias(seg, i)).map(data => ({ data, v: soma(g.filter(x => x.data === data), x => x.valor) }))
    };
  }
  /** O aviso de domingo. As próximas semanas já ficam marcadas: se a pessoa não abrir o app, o aviso pede para anotar. */
  function avisoDaSemana(D, seg, esta) {
    const x = semana(D, seg), fez = [x.gastou > 0 ? "gastou R$ " + fmt(x.gastou) : "", x.guardou > 0 ? "guardou R$ " + fmt(x.guardou) : ""].filter(Boolean).join(" e ");
    const prox = D.datas.filter(d => d.data > x.fim).sort((a, b) => (a.data < b.data ? -1 : 1))[0], n = prox ? diasEntre(x.fim, prox.data) : 0;
    const tc = troco(D).v, cofre = esta && tc >= 1 ? ` Tem R$ ${fmt(tc)} de troco para o cofrinho.` : "";
    return { data: x.fim, hora: D.avisos.horaG, tela: "semana", titulo: "Sua semana", texto: (fez ? `Você ${fez}.` : "Nada anotado nesta semana. Toque e ponha o que lembrar.") + (prox ? ` ${prox.nome}: ${n === 1 ? "falta 1 dia" : `faltam ${n} dias`}.` : "") + cofre };
  }

  /* ---------- o mês fechado ---------- */
  /** O que entrou, saiu e foi guardado em um mês, o que sobrou e o que mais pesou. */
  function fechamento(D, m) {
    const r = resumo(D, m), g = D.gastos.filter(x => x.data.startsWith(m));
    return { ...r, sobrou: cent(r.entrou - r.gastou), n: g.length, dias: new Set(g.map(x => x.data)).size, maior: [...g].sort((a, b) => b.valor - a.valor)[0] || null, cats: porCategoria(D, m), antes: resumo(D, somaMes(m, -1)) };
  }
  /** O que já saiu de uma meta, com a data: partes pagas, o que o banco mostrou e o resto de uma meta concluída. */
  function saidas(m) {
    const l = (m.itens || []).filter(i => i.pago != null).map(i => ({ d: i.quando, v: i.pago })), u = m.fim || (m.hist.length ? m.hist[m.hist.length - 1].d : "0000-01-01");
    const mais = cent((m.feita ? m.guardado : m.saiu || 0) - soma(l, x => x.v));
    if (mais > 0) l.push({ d: u, v: mais });
    return l;
  }
  /** Tudo que a pessoa tinha no fim de cada um dos últimos n meses, livre ou guardado. Começa no primeiro mês com algum valor. */
  function evolucao(D, dia, n) {
    const foi = D.metas.reduce((t, m) => t.concat(saidas(m)), []);
    const l = Array.from({ length: n }, (_, i) => somaMes(dia.slice(0, 7), i - n + 1)).map(m => {
      const fim = noMes(m, 31) > dia ? dia : noMes(m, 31);
      return { m, v: cent(soma(D.receb.filter(r => r.real != null && r.data <= fim), r => r.real) - soma(D.gastos.filter(g => g.data <= fim), g => g.valor) - soma(foi.filter(x => x.d <= fim), x => x.v) - soma(D.deve.filter(x => x.data <= fim), x => x.valor - soma(x.pagos.filter(p => p.d <= fim), p => p.v))) };
    }), i = l.findIndex(x => x.v);
    return i < 0 ? [] : l.slice(i);
  }
  /** Gastos que aparecem todo mês, perto do mesmo dia e com valor parecido: podem ser contas fixas. */
  function parecemConta(D, dia) {
    const g = {}, desde = somaMes(dia.slice(0, 7), -3) + "-01";
    D.gastos.filter(x => !x.conta && x.data >= desde && simples(x.nome) !== simples(x.cat)).forEach(x => { const k = simples(x.nome).replace(/[^a-z ]/g, "").trim(); if (k) (g[k] = g[k] || []).push(x); });
    return Object.entries(g).map(([k, l]) => {
      l.sort((a, b) => (a.data < b.data ? -1 : 1));
      const meses = [...new Set(l.map(x => x.data.slice(0, 7)))], u = l[l.length - 1], a = l[l.length - 2];
      if (meses.length < 2 || l.length > meses.length || mesesEntre(a.data, u.data) !== 1 || mesesEntre(u.data, dia) > 1) return null;
      if (Math.abs(u.valor - a.valor) > a.valor * 0.15 || Math.abs(+u.data.slice(8) - +a.data.slice(8)) > 5) return null;
      return D.contas.some(c => simples(c.nome) === simples(u.nome)) || D.ui.nao.includes(k) ? null : { k, nome: u.nome, valor: u.valor, dia: +u.data.slice(8), cat: u.cat };
    }).filter(Boolean);
  }

  /* ---------- dinheiro que sobrou ---------- */
  /** Taxas do Banco Central em 23/12/2026, para quando o app ainda não conseguiu ler as de hoje. */
  const BASE = { dia: "2026-12-23", selic: 13.75, cdi: 13.65, poup: 0.6694, dolar: [], euro: [], precos: { em: "2026-12-28", minimo: [["2025-12", 1518], ["2026-12", 1621]],
    ipca: [["2025-12", 0.33], ["2026-01", 0.33], ["2026-02", 0.7], ["2026-03", 0.88], ["2026-04", 0.67], ["2026-05", 0.58], ["2026-06", 0.16], ["2026-07", 0.07], ["2026-08", -0.32], ["2026-09", 0.82], ["2026-10", 0.14], ["2026-11", 0.36]],
    inpc: [["2025-12", 0.21], ["2026-01", 0.39], ["2026-02", 0.56], ["2026-03", 0.91], ["2026-04", 0.81], ["2026-05", 0.65], ["2026-06", 0.14], ["2026-07", -0.01], ["2026-08", -0.32], ["2026-09", 0.82], ["2026-10", 0.22], ["2026-11", 0.41]],
    comida: [["2025-12", 0.27], ["2026-01", 0.23], ["2026-02", 0.26], ["2026-03", 1.56], ["2026-04", 1.34], ["2026-05", 1.33], ["2026-06", -0.24], ["2026-07", -0.67], ["2026-08", -0.34], ["2026-09", 0.83], ["2026-10", 1.04], ["2026-11", 1.7]],
    casa: [["2025-12", -0.33], ["2026-01", -0.11], ["2026-02", 0.3], ["2026-03", 0.22], ["2026-04", 0.63], ["2026-05", 1.22], ["2026-06", 0.63], ["2026-07", 0.99], ["2026-08", -1.87], ["2026-09", 2.31], ["2026-10", -0.51], ["2026-11", 0.31]],
    roupa: [["2025-12", 0.45], ["2026-01", -0.25], ["2026-02", 0.16], ["2026-03", 0.46], ["2026-04", 0.52], ["2026-05", 0.62], ["2026-06", 0.17], ["2026-07", -0.66], ["2026-08", 0.12], ["2026-09", 0.71], ["2026-10", 0.38], ["2026-11", -0.09]],
    transporte: [["2025-12", 0.74], ["2026-01", 0.6], ["2026-02", 0.74], ["2026-03", 1.64], ["2026-04", 0.06], ["2026-05", -0.46], ["2026-06", 0.17], ["2026-07", 0.05], ["2026-08", -0.86], ["2026-09", 0.89], ["2026-10", -0.59], ["2026-11", -0.37]],
    saude: [["2025-12", 0.52], ["2026-01", 0.7], ["2026-02", 0.59], ["2026-03", 0.42], ["2026-04", 1.16], ["2026-05", 0.9], ["2026-06", 0.23], ["2026-07", 0.4], ["2026-08", 0.23], ["2026-09", 0.08], ["2026-10", 0.09], ["2026-11", -0.31]],
    pessoal: [["2025-12", 0.36], ["2026-01", 0.41], ["2026-02", 0.33], ["2026-03", 0.65], ["2026-04", 0.35], ["2026-05", 0.41], ["2026-06", 0.25], ["2026-07", 0.22], ["2026-08", 1.3], ["2026-09", 0.26], ["2026-10", 0.36], ["2026-11", 0.63]],
    credito: [["2026-11", 6.79]], cheque: [["2026-11", 7.52]], parcelado: [["2026-11", 9.28]], rotativo: [["2026-11", 15.31]] } };
  /** Imposto de Renda sobre o que rendeu, pelo tempo aplicado. */
  const irDe = dias => (dias <= 180 ? 0.225 : dias <= 360 ? 0.2 : dias <= 720 ? 0.175 : 0.15);
  /** Quanto rende, já sem o imposto: poupança, e CDB ou Tesouro Selic a 100% do CDI. "meses" vai de 1 em diante. */
  function rende(v, meses, taxas = BASE) {
    const dias = Math.round(meses * 365 / 12);
    return { dias, ir: irDe(dias), poup: cent(v * (Math.pow(1 + taxas.poup / 100, meses) - 1)), cdi: cent(v * (Math.pow(1 + taxas.cdi / 100, dias / 365) - 1) * (1 - irDe(dias))) };
  }
  /** Resumo de uma moeda nos últimos 12 meses. Só o que já aconteceu. */
  function moeda(serie) {
    if (!serie || serie.length < 2) return null;
    const l = [...serie].sort((a, b) => (a[0] < b[0] ? -1 : 1)), v = l.map(x => x[1]), ult = l[l.length - 1], min = Math.min(...v), max = Math.max(...v);
    return { hoje: ult[1], dia: ult[0], antes: v[0], mudou: ult[1] / v[0] - 1, min: l[v.indexOf(min)], max: l[v.indexOf(max)], serie: l };
  }
  /** Conta Global do C6: IOF de 3,5% na compra e 0,38% na volta, e 0,9% de taxa em cada troca. */
  const CAMBIO = { iof: 0.035, volta: 0.0038, taxa: 0.009, minimo: 20 };
  /** Quanto da moeda dá para comprar com v reais, quanto volta se trocar no mesmo dia e quanto ela precisa subir para empatar. */
  function troca(v, cotacao) {
    const compra = cent(v / (cotacao * (1 + CAMBIO.taxa) * (1 + CAMBIO.iof))), volta = cent(compra * cotacao * (1 - CAMBIO.taxa) * (1 - CAMBIO.volta));
    return { compra, volta, empata: (1 + CAMBIO.taxa) * (1 + CAMBIO.iof) / ((1 - CAMBIO.taxa) * (1 - CAMBIO.volta)) - 1 };
  }

  /* ---------- gasto falado ---------- */
  const UNIDADES = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, catorze: 14, quatorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19,
    vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, trezentos: 300, quatrocentos: 400, quinhentos: 500, seiscentos: 600, setecentos: 700, oitocentos: 800, novecentos: 900 };
  /** Entende "mercado 45 reais", "gastei 12 e 50 na padaria" ou "recebi duzentos reais do João". */
  const SEMANA = ["domingo", "segunda(?:-feira)?", "ter[çc]a(?:-feira)?", "quarta(?:-feira)?", "quinta(?:-feira)?", "sexta(?:-feira)?", "s[áa]bado"];
  /** Tira da frase o dia ("ontem", "12/12", "dia 5", "no sábado") e as parcelas ("em 3x", "3x de 50"). Sem o ano, vale o dia mais perto. */
  function tiraDia(frase, dia) {
    let s = " " + String(frase || "").replace(/\s+/g, " ") + " ", data = null, vezes = null, daParcela = false;
    const tira = (re, f) => { if (data) return; const m = re.exec(s), d = m && f(m); if (d) { data = d; s = s.slice(0, m.index) + " " + s.slice(m.index + m[0].length); } }, passado = d => (d > dia ? null : d);
    tira(/[ ,](?:n?o? ?dia )?(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?(?=[ ,.;:-])/i, m => { const d = `${m[3] ? (m[3].length === 2 ? "20" : "") + m[3] : dia.slice(0, 4)}-${p2(+m[2])}-${p2(+m[1])}`; const x = +dia.slice(0, 4) - 1 + d.slice(4); return !ehData(d) ? null : d <= dia || m[3] || !ehData(x) || diasEntre(x, dia) > 180 ? d : x; });
    tira(/[ ,]anteontem(?=[ ,.])/i, () => somaDias(dia, -2)); tira(/[ ,]ontem(?: (?:de|à|a) (?:noite|tarde|manhã|manha))?(?=[ ,.])/i, () => somaDias(dia, -1)); tira(/[ ,]hoje(?=[ ,.])/i, () => dia);
    tira(/[ ,](?:no )?dia (\d{1,2})(?=[ ,.])/i, m => { const n = +m[1]; if (n < 1 || n > 31) return null; const a = dia.slice(0, 7), d = n > ultimoDia(a) ? null : a + "-" + p2(n), b = somaMes(a, -1); return d && d <= dia ? d : n <= ultimoDia(b) ? b + "-" + p2(n) : null; });
    SEMANA.forEach((n, i) => tira(new RegExp(`[ ,](?:n[oa]|nest[ea]|ness[ea]) (?:últim[oa] )?${n}(?: passad[oa])?(?=[ ,.])`, "i"), () => passado(somaDias(dia, -((dataDe(dia).getDay() - i + 7) % 7)))));
    const v = /[ ,](?:em |de )?(\d{1,2}) ?(?:x|vezes|parcelas)(?: (de)(?= (?:R\$ ?)?\d))?(?=[ ,.])/i.exec(s);
    if (v && +v[1] >= 2 && +v[1] <= 24) { vezes = +v[1]; daParcela = !!v[2]; s = s.slice(0, v.index) + " " + s.slice(v.index + v[0].length); }
    return { data, vezes, daParcela, resto: s.replace(/^[ ,;-]+|[ ,;-]+$/g, "").replace(/\s+/g, " ") };
  }
  /** O mesmo que lerFala, entendendo também o dia e as parcelas. */
  function lerGasto(frase, dia) {
    const t = tiraDia(frase, dia), q = /^(\d{1,2}) (?!(?:reais|real|contos?|pila|mil|e)\b)(?=[a-zà-ú]{3,}.*\d)/i.exec(t.resto), f = lerFala(q ? t.resto.slice(q[0].length) : t.resto); // "2 pizzas 80": o 2 é quantas
    if (q && f.valor) f.nome = `${q[1]} ${f.nome.toLowerCase()}`;
    const so = f.tipo === "gasto" ? t.vezes : null;
    return { ...f, data: t.data, ...(so ? { vezes: so, valor: f.valor && t.daParcela ? cent(f.valor * so) : f.valor } : {}) };
  }
  /** Várias linhas de uma vez: "uber 22", "mercado 85,90 ontem". O que não der para entender volta com "erro". */
  const lerVarias = (texto, dia) => String(texto || "").split(/[\n;]+/).map(x => x.trim()).filter(Boolean).slice(0, 100).map(linha => { const f = lerGasto(linha, dia); return { linha, ...f, data: f.data || dia, nome: f.nome || f.cat, erro: !f.valor ? "Faltou o valor" : !["gasto", "receb"].includes(f.tipo) ? "Anote este sozinho" : "" }; });
  function lerFala(dita) {
    const imp = /\bpor impulso\b/i.test(dita), frase = imp ? dita.replace(/,? *(foi )?por impulso\b/i, " ") : dita;
    const pal = String(frase || "").replace(/R\$\s*/gi, " ").replace(/(\d)\s*(reais|real)\b/gi, "$1 $2").replace(/[!?;:]+/g, " ").trim().split(/\s+/).filter(Boolean);
    const cru = pal.map(p => simples(p).replace(/^[.,]+|[.,]+$/g, "")), usada = pal.map(() => false);
    const num1 = i => { const p = cru[i]; if (p === undefined) return null; const n = /^\d[\d.,]*$/.test(p) ? valor(/^\d+\.\d{1,2}$/.test(p) ? p.replace(".", ",") : p) : null; return n != null ? n : UNIDADES[p] !== undefined ? UNIDADES[p] : null; };
    const grupo = i => { // um numero falado: "cento e vinte e cinco", "2 mil e 300"
      let v = 0, j = i, leu = false, mil = false;
      for (;;) {
        const n = num1(j);
        if (n != null && (!leu || UNIDADES[cru[j]] !== undefined || mil)) { v += n; leu = true; mil = false; j++; } else if (cru[j] === "mil") { v = (v || 1) * 1000; leu = true; mil = true; j++; } else break;
        if (cru[j] === "e" && num1(j + 1) != null && (UNIDADES[cru[j - 1]] >= 20 || mil) && (UNIDADES[cru[j + 1]] !== undefined || mil)) j++; else if (cru[j] !== "mil" && !(mil && num1(j) != null)) break;
      }
      return leu ? [cent(v), j] : null;
    };
    let v = null;
    const pega = i => {
      const g = grupo(i);
      if (!g || !(g[0] > 0)) return false;
      let [n, j] = g;
      if (/^(reais|real|conto|contos|pila)$/.test(cru[j])) j++;
      if (cru[j] === "e" || cru[j] === "com") { const c = grupo(j + 1); if (c && c[0] < 100 && Number.isInteger(c[0]) && Number.isInteger(n)) { n = cent(n + c[0] / 100); j = c[1]; if (/^(centavos?|reais|real)$/.test(cru[j])) j++; } }
      v = n;
      for (let k = i; k < j; k++) usada[k] = true;
      return true;
    };
    // primeiro o número que vem com "reais"; senão, o primeiro número da frase ("um" e "uma" sozinhos não contam)
    const ini = pal.map((_, i) => i).filter(i => (num1(i) != null || cru[i] === "mil") && !(i && (num1(i - 1) != null || cru[i - 1] === "mil")));
    const comReais = ini.find(i => { const g = grupo(i); return g && /^(reais|real|conto|contos)$/.test(cru[g[1]]); });
    if (comReais !== undefined) pega(comReais);
    else ini.some(i => !/^(um|uma)$/.test(cru[i]) && pega(i));
    const toda = cru.join(" "), receb = /\b(recebi|ganhei|caiu|entrou|me pagou|me pagaram|vendi)\b/.test(toda), emprestou = /\b(emprestei|emprestar|empresta|empreste|me deve|me devendo)\b/.test(toda), GUARDAR = /^(guardei|guardar|guarda|guarde|apliquei|investi|poupei|separei)$/, guardar = /^((eu|hoje|ja|quero|vou) )*(guardei|guardar|guarda|guarde|apliquei|investi|poupei|separei)\b(?![- ]?(roupa|chuva|sol\b|volume))/.test(toda);
    const FORA = /^(gastei|gasto|gastar|paguei|pagar|pago|comprei|compra|anota|anotar|anote|foi|foram|deu|custou|recebi|ganhei|caiu|entrou|vendi|me|pagou|pagaram|eu|hoje|agora|reais|real|de|do|da|dos|das|no|na|nos|nas|em|com|para|pra|pro|por|o|a|os|as|um|uma|e|ai)$/;
    let l = pal.map((p, i) => [p, cru[i]]).filter((_, i) => !usada[i]);
    if (emprestou) l = l.filter(x => !/^(emprestei|emprestar|empresta|empreste|deve|devendo|ta|esta|ficou|ainda|dinheiro)$/.test(x[1]));
    while (l.length && (FORA.test(l[0][1]) || (guardar && GUARDAR.test(l[0][1])))) l.shift();
    while (l.length && FORA.test(l[l.length - 1][1])) l.pop();
    const nome = l.map(x => x[0].replace(/^[.,]+|[.,]+$/g, "")).join(" ").slice(0, 60).trim();
    return { tipo: emprestou ? "emprestei" : guardar ? "guardar" : receb ? "receb" : "gasto", valor: v, nome: nome ? nome[0].toUpperCase() + nome.slice(1) : "", cat: categoria(frase), ...(imp ? { imp } : {}) };
  }

  /** "Trabalhei domingo a 100%" ou "fiz 5 horas extras ontem a 70": o dia, o tipo e as horas, se a pessoa disse. */
  function lerExtra(frase, dia) {
    const s = simples(frase).replace(/(\d),(\d)/g, "$1.$2");
    if (/\breais\b|\breal\b|r\$/.test(s) || !/\b(trabalhei|trabalhar|fiz|marca|marque|marcar|anota)\b/.test(s) || !/trabalh|\bextras?\b|\b(100|70|cem|setenta) ?(%|por cento)|\ba (100|70)\b/.test(s)) return null;
    const hs = /(\d{1,2}(?:\.\d+)?) ?(?:horas?|h)\b/.exec(s), sem = DIAS.findIndex(d => new RegExp("\\b" + simples(d) + "\\b").test(s)), im = MESN.findIndex(n => new RegExp("\\b" + n + "\\b").test(s)), nd = /\bdia (\d{1,2})\b|\b(\d{1,2}) de [a-z]{4,}/.exec(s), ano = +dia.slice(0, 4);
    let data = dia;
    if (nd) { const n = Math.max(1, +(nd[1] || nd[2])), m = im >= 0 ? ano + "-" + p2(im + 1) : dia.slice(0, 7); data = noMes(m, n); if (im >= 0 && Math.abs(diasEntre(dia, data)) > 183) data = noMes(ano + (data > dia ? -1 : 1) + m.slice(4), n); }
    else if (/anteontem/.test(s)) data = somaDias(dia, -2);
    else if (/\bontem\b/.test(s)) data = somaDias(dia, -1);
    else if (sem >= 0) data = somaDias(dia, -((dataDe(dia).getDay() - sem + 7) % 7));
    const h = hs ? +hs[1] : null;
    return { data, t: /\b(70|setenta)\b/.test(s) ? 70 : 100, h: h > 0 && h <= 24 ? h : null };
  }
  /** O que entrou, saiu e foi para as metas em um mês. */
  function resumo(D, m) {
    return {
      entrou: soma(D.receb.filter(r => r.real != null && r.data.startsWith(m)), r => r.real),
      gastou: soma(D.gastos.filter(g => g.data.startsWith(m)), g => g.valor),
      guardou: soma(D.metas, x => soma(x.hist.filter(h => h.d.startsWith(m)), h => h.v))
    };
  }
  /** Gasto do mês em cada categoria, do maior para o menor, e quanto foi no mês anterior. */
  function porCategoria(D, m) {
    const de = (c, x) => soma(D.gastos.filter(g => g.cat === c && g.data.startsWith(x)), g => g.valor), antes = somaMes(m, -1);
    return CATEGORIAS.map(c => ({ cat: c, v: de(c, m), antes: de(c, antes) })).filter(x => x.v).sort((a, b) => b.v - a.v);
  }
  /** Os gastos pequenos do mês, que passam sem ninguém ver: quantos foram, quanto somaram e os que mais pesaram. Contas fixas e parcelas não entram. */
  function pequenos(D, m, ate = 30) {
    const l = D.gastos.filter(g => g.data.startsWith(m) && !g.conta && g.valor > 0 && g.valor <= ate), g = {};
    l.forEach(x => { const k = simples(x.nome); g[k] = g[k] || { nome: x.nome, n: 0, v: 0 }; g[k].n++; g[k].v = cent(g[k].v + x.valor); });
    return { ate, n: l.length, v: soma(l, x => x.valor), nomes: Object.values(g).sort((a, b) => b.v - a.v || b.n - a.n) };
  }
  /** Os gastos por impulso do mês: quantos, quanto e quais, do maior para o menor. */
  function impulsos(D, m) {
    const l = D.gastos.filter(g => g.imp && g.data.startsWith(m)).sort((a, b) => b.valor - a.valor);
    return { n: l.length, v: soma(l, g => g.valor), l };
  }
  /** Total gasto nos últimos n meses, do mais antigo para o mais novo. */
  const ultimosMeses = (D, m, n) => Array.from({ length: n }, (_, i) => somaMes(m, i - n + 1)).map(x => ({ m: x, v: soma(D.gastos.filter(g => g.data.startsWith(x)), g => g.valor) }));
  /** Gastos que mais se repetem nos últimos 4 meses, para anotar com um toque. */
  function repetidos(D, dia) {
    const x = {}, desde = somaDias(dia, -120);
    D.gastos.filter(g => !g.conta && g.data >= desde).forEach((g, i) => {
      const k = g.nome + "|" + g.valor + "|" + g.cat, r = x[k] = x[k] || { nome: g.nome, valor: g.valor, cat: g.cat, n: 0 };
      r.n++; r.ult = g.data + String(i).padStart(6, "0");
    });
    return Object.values(x).sort((a, b) => b.n - a.n || (a.ult < b.ult ? 1 : -1)).slice(0, 4);
  }
  /* ---------- banco (Open Finance, pela Pluggy) ---------- */
  const simples = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  // a ordem importa: "mercado livre" é compra, "mercado" é comida
  const PISTAS = [
    ["Compras", /mercado ?(livre|pago)|mercadolivre|meli\b|shopee|amazon|magalu|magazine|shein|aliexpress|americanas|casas bahia|roupa|sapato|tenis\b|camis|renner|riachuelo|havan|shopping|clothing|electronics/],
    ["Transporte", /uber|\b99 ?(app|pop|taxi|moto|ride)|cabify|\bposto\b|combust|gasolin|transcol|onibus|metro\b|pedagio|sem parar|estacionamento|taxi|passagem|oleo\b|mecanic|transport|gas station|parking|toll/],
    ["Comida", /ifood|rappi|restaur|lanch|pizz|hambur|burg|padaria|panific|supermerc|mercad|atacad|carone|extrabom|assai|acougue|hortifr|sorvet|\bcafe|churrasc|acai|almoc|jantar|feira|comida|salgad|marmit|food|eating|grocer/],
    ["Saúde", /farmac|drogar|drogasil|pacheco|hospital|clinica|laborat|odonto|dentist|medic|remedio|consulta|exame|health|pharma/],
    ["Contas", /\bvivo\b|\bclaro\b|\btim\b|\boi\b|telecom|internet|fibra|\bedp\b|energia|cesan|saneam|condomin|fatura|boleto|recarga|\bluz\b|\bagua\b|celular|utilit|electric|water|mobile/],
    ["Casa", /geladeira|\bfogao|microondas|colchao|guarda.?roupa|lava.?roupa|aluguel|imobili|leroy|material de constr|constru|moveis|\bgas\b|botijao|limpeza|hous|rent\b/],
    ["Lazer", /netflix|spotify|disney|\bhbo\b|prime video|youtube|globoplay|cinema|cinemark|ingresso|show\b|festa|cerveja|jogo\b|steam\b|playstation|xbox|nintendo|\bbar\b|hotel|airbnb|booking|\blatam\b|leisure|stream|entertain|travel/]
  ];
  const categoria = t => { const s = simples(t), sua = CATEGORIAS.find(c => !BASICAS.includes(c) && new RegExp("\\b" + simples(c).replace(/[^a-z0-9 ]/g, "") + "\\b").test(s)), x = sua ? [sua] : PISTAS.find(([, r]) => r.test(s)); return x ? x[0] : "Outros"; };
  // dinheiro que só mudou de lugar: não é gasto nem recebimento
  const INTERNO = /\b(aplicac|resgate|investiment|poupanca|cofrinho|cofre\b|cdb\b|lc[ia]\b|tesouro direto|same person transfer)|mesma titularidade/;
  /** "COMPRA CARTAO DEB 24/12 IFOOD *IFOOD" vira "Ifood"; quem pagou ou recebeu o Pix vale mais que a descrição. */
  function limpaNome(desc, pessoa) {
    const s = String(pessoa || desc || "").replace(/\b\d{1,2}\/\d{1,2}(\/\d{2,4})?\b/g, " ")
      .replace(/^\s*((compra|pagamento|pagto|pgto|pix|transf(er[eê]ncia)?|ted|doc|d[eé]bito|cr[eé]dito|cart[aã]o|deb|cred|mc|visa|master|elo|enviad[oa]|recebid[oa]|efetuad[oa]|realizad[oa]|no|na|de|do|da|para|com|autom[aá]tico)\b[\s:.*-]*)+(?=\S)/i, "")
      .replace(/[*_|]+/g, " ").replace(/\s+/g, " ").trim() || String(desc || "Movimento do banco").trim();
    if (/^(enviad|recebid|efetuad|realizad)[oa]$/i.test(s)) return String(desc).trim().replace(/^(\S)(.*)$/, (_, a, b) => a.toUpperCase() + b.toLowerCase());
    return s.toLowerCase().replace(/(\p{L}{3,})( \1(?!\p{L}))+/gu, "$1").replace(/(^|[\s.&/-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase())
      .replace(/ (Da|De|Do|Das|Dos|E|Em|Com|Para)(?= )/g, x => x.toLowerCase()).replace(/(^| )([bcdfghjklmnpqrstvwxz]{2,4})(?= |$)/gi, x => x.toUpperCase()).slice(0, 40).trim();
  }
  /** A Pluggy manda a data em UTC. Meia-noite exata é só a data; o resto passa para o horário de Brasília. */
  const dataLocal = d => (/T00:00:00(\.0+)?Z$/.test(d) || !/T/.test(d) ? String(d).slice(0, 10) : new Date(Date.parse(d) - 3 * 3600e3).toISOString().slice(0, 10));
  /** Passa os lançamentos da Pluggy para o formato do app. Pagamento de fatura some quando o cartão também está ligado. */
  function movimentos(contas, lista, dia) {
    const cartoes = new Set(contas.filter(c => c.tipo === "CREDIT").map(c => c.id));
    return lista.filter(t => t && typeof t.id === "string" && t.status !== "PENDING" && Number.isFinite(t.amount) && t.amount && Number.isFinite(Date.parse(t.date))).map(t => {
      const cartao = cartoes.has(t.accountId), sai = cartao ? t.amount > 0 : t.type ? t.type === "DEBIT" : t.amount < 0;
      const desc = String(t.descriptionRaw || t.description || ""), p = t.paymentData || {}, quem = sai ? p.receiver : p.payer;
      const nome = limpaNome(t.description || desc, quem && quem.name), dono = x => simples(x && x.name).trim();
      const interno = !cartao && (INTERNO.test(simples([t.category, t.description, desc].join(" "))) || (!!dono(p.payer) && dono(p.payer) === dono(p.receiver)));
      return { id: t.id, data: dataLocal(t.date), v: cent(Math.abs(t.amount)), sai, cartao, interno, nome, desc: desc.slice(0, 120), cat: categoria([t.category, t.description, desc, nome].join(" ")) };
    }).filter(m => ehData(m.data) && m.data <= dia && m.v && !(m.cartao && !m.sai) && !(cartoes.size && m.sai && !m.cartao && /fatura|pag\w* (de |do )?cartao/.test(simples(m.desc))));
  }
  /** Quanto do que foi guardado em uma meta ainda está na conta do banco. */
  const resta = t => (t.feita ? 0 : cent(Math.max(0, t.guardado - (t.saiu || 0))));
  const naConta = t => (t.onde ? 0 : resta(t)); // o que foi para o CDB ou o Tesouro saiu da conta
  /** O que um movimento parece ser: algo já anotado, um recebimento esperado, uma conta fixa ou uma coisa nova. */
  function parece(D, m) {
    const perto = (d, n) => Math.abs(diasEntre(d, m.data)) <= n, igual = v => Math.abs(v - m.v) < 0.005;
    if (!m.sai) {
      const ja = D.receb.find(r => r.real != null && !r.mov && igual(r.real) && perto(r.data, 7));
      if (ja) return { tipo: "ja", id: ja.id };
      if (m.interno) return { tipo: "ignorar" };
      const t = simples(m.desc + " " + m.nome), quem = D.deve.find(x => devem(x) >= m.v - 0.005 && palavras(x.nome).some(p => new RegExp("\\b" + p + "\\b").test(t)));
      if (quem) return { tipo: "devolveu", id: quem.id };
      const esp = D.receb.filter(r => r.real == null && perto(r.data, 7)), dias = [...new Set(esp.map(r => r.data))];
      const juntos = dias.map(d => esp.filter(r => r.data === d)).find(l => l.length > 1 && Math.abs(soma(l, r => r.prev) - m.v) <= m.v * 0.05);
      if (juntos) return { tipo: "receb", ids: juntos.map(r => r.id) };
      const um = esp.filter(r => Math.abs(r.prev - m.v) <= r.prev * 0.15).sort((a, b) => Math.abs(a.prev - m.v) - Math.abs(b.prev - m.v))[0];
      return um ? { tipo: "receb", ids: [um.id] } : { tipo: "entrou" };
    }
    const ja = D.gastos.find(g => !g.mov && igual(g.valor) && perto(g.data, 3)) || D.deve.find(x => !x.mov && igual(x.valor) && perto(x.data, 3));
    if (ja) return { tipo: "ja", id: ja.id };
    if (m.interno) return { tipo: "ignorar" };
    const mes = m.data.slice(0, 7), s = simples(m.desc + " " + m.nome);
    const conta = contasDe(D, mes).filter(c => !c.gasto).find(c => s.includes(simples(c.nome)) || (Math.abs(c.valor - m.v) <= c.valor * 0.01 && Math.abs(diasEntre(c.data, m.data)) <= 7));
    if (conta) return { tipo: "conta", id: conta.id, mes };
    for (const t of D.metas.filter(x => !x.feita)) {
      const i = (t.itens || []).find(x => x.pago == null && x.valor >= 50 && igual(x.valor));
      if (i) return { tipo: "parte", id: t.id, parte: i.id };
    }
    // valor exato de uma meta, como quitar uma dívida: não é gasto do dia a dia
    const abertas = D.metas.filter(t => !t.feita), usou = abertas.find(t => t.alvo && t.guardado >= t.alvo && igual(resta(t))), paga = abertas.find(t => t.alvo - t.guardado >= 50 && igual(t.alvo - t.guardado));
    return usou ? { tipo: "usou", id: usou.id } : paga ? { tipo: "meta", id: paga.id } : { tipo: "gasto" };
  }
  /** A escolha que a pessoa fez para um movimento ainda dá certo? A meta pode ter sido excluída, a conta já paga... */
  function vale(D, p) {
    if (!p || typeof p !== "object") return false;
    if (p.tipo === "receb") return Array.isArray(p.ids) && D.receb.some(r => p.ids.includes(r.id) && r.real == null);
    if (p.tipo === "conta") return D.contas.some(c => c.id === p.id) && !D.gastos.some(g => g.conta === p.id && g.cm === p.mes);
    if (p.tipo === "meta" || p.tipo === "usou") return D.metas.some(t => t.id === p.id && !t.feita);
    if (p.tipo === "parte") return D.metas.some(t => t.id === p.id && !t.feita && (t.itens || []).some(i => i.id === p.parte && i.pago == null));
    if (p.tipo === "devolveu") return D.deve.some(x => x.id === p.id && devem(x) > 0);
    if (p.tipo === "emprestei") return true;
    return p.tipo === "gasto" ? CATEGORIAS.includes(p.cat) : ["entrou", "ignorar"].includes(p.tipo);
  }
  /**
   * Diz o que é cada movimento, do mais antigo para o mais novo, já contando os anteriores.
   * Assim dois depósitos parecidos não viram o mesmo salário. O que a pessoa escolheu vale primeiro. Devolve { id: p }.
   */
  function explica(D, movs) {
    const S = JSON.parse(JSON.stringify(D)), r = {};
    let n = 0;
    [...movs.filter(m => m.p), ...movs.filter(m => !m.p)].forEach(m => { r[m.id] = vale(S, m.p) ? m.p : parece(S, m); anotarMovimento(S, m, r[m.id], () => "x" + ++n); });
    return r;
  }
  /** Anota o movimento no app. "p" vem de parece() ou da escolha da pessoa; novo() cria um id. */
  function anotarMovimento(D, m, p, novo) {
    if ((p.tipo === "meta" || p.tipo === "usou") && !D.metas.some(t => t.id === p.id)) p = { tipo: "gasto" }; // a meta foi excluída
    if (p.tipo === "parte") {
      const t = D.metas.find(x => x.id === p.id), i = t && (t.itens || []).find(x => x.id === p.parte && x.pago == null);
      if (i) pagarParte(t, i, m.v, m.data); else p = { tipo: "gasto" };
    }
    const gasto = x => D.gastos.push({ id: novo(), nome: p.nome || m.nome, valor: m.v, data: m.data, cat: p.cat || m.cat, mov: m.id, ...x });
    if (p.tipo === "ja") { const x = [...D.gastos, ...D.receb, ...D.deve].find(y => y.id === p.id); if (x) x.mov = m.id; }
    if (p.tipo === "emprestei") D.deve.push({ id: novo(), nome: p.nome || m.nome, valor: m.v, data: m.data, volta: null, pagos: [], mov: m.id });
    if (p.tipo === "devolveu") {
      const x = D.deve.find(y => y.id === p.id), v = x ? Math.min(m.v, devem(x)) : 0, mais = cent(m.v - v);
      if (v) x.pagos.push({ d: m.data, v });
      if (mais > 0) D.receb.push({ id: novo(), nome: m.nome, data: m.data, prev: mais, real: mais, mov: m.id }); // devolveu mais do que devia
    }
    if (p.tipo === "receb") {
      const l = D.receb.filter(r => p.ids.includes(r.id) && r.real == null), sobra = cent(m.v - soma(l, r => r.prev));
      l.forEach((r, i) => { r.real = cent(r.prev + (i === l.length - 1 ? sobra : 0)); r.mov = m.id; });
      if (!l.length) p = { tipo: "entrou" };
    }
    if (p.tipo === "entrou") D.receb.push({ id: novo(), nome: p.nome || m.nome, data: m.data, prev: m.v, real: m.v, mov: m.id });
    if (p.tipo === "conta") { const c = D.contas.find(x => x.id === p.id); if (c) gasto({ nome: c.nome, cat: c.cat, conta: c.id, cm: p.mes }); else gasto(); }
    if (p.tipo === "gasto") gasto();
    if (p.tipo === "meta") { const t = D.metas.find(x => x.id === p.id); if (t) { t.guardado = cent(t.guardado + m.v); t.saiu = cent((t.saiu || 0) + m.v); t.hist.push({ d: m.data, v: m.v }); } }
    if (p.tipo === "usou") { // o dinheiro já estava separado: o livre não muda, e a meta termina quando foi quase todo usado
      const t = D.metas.find(x => x.id === p.id);
      if (t) { t.saiu = cent((t.saiu || 0) + m.v); if (t.guardado >= t.alvo && t.saiu >= t.guardado * 0.9) { t.feita = true; t.fim = m.data; } }
    }
  }
  /** Dia, sentido e valor de um movimento: serve para reconhecer o mesmo movimento com outro id. */
  const chave = m => m.data + (m.sai ? "-" : "+") + Number(m.v).toFixed(2);
  /** Depois de trocar os códigos, a Pluggy dá ids novos para os mesmos movimentos. Passa o que já foi visto para o id novo, para nada repetir. */
  function reconhece(D, movs) {
    const b = D.banco, vem = new Set(movs.map(m => m.id)), sabe = new Set(), velhos = {}, novo = {}, caiu = {};
    const guardar = (id, k) => { if (sabe.has(id)) return; sabe.add(id); if (!vem.has(id)) (velhos[k] = velhos[k] || []).push(id); };
    Object.entries(b.vistos).forEach(([id, k]) => { if (k.length > 10) guardar(id, k); });
    b.fila.forEach(m => guardar(m.id, chave(m)));
    D.gastos.filter(g => g.mov).forEach(g => guardar(g.mov, chave({ data: g.data, sai: true, v: g.valor })));
    D.receb.filter(r => r.mov && r.real != null).forEach(r => { const x = caiu[r.mov] = caiu[r.mov] || { data: r.data, v: 0 }; x.v = cent(x.v + r.real); });
    Object.entries(caiu).forEach(([id, x]) => guardar(id, chave(x)));
    movs.forEach(m => { const l = velhos[chave(m)]; if (!sabe.has(m.id) && l && l.length) novo[l.shift()] = m.id; });
    if (!Object.keys(novo).length) return;
    b.vistos = Object.fromEntries(Object.entries(b.vistos).map(([id, k]) => [novo[id] || id, k]));
    b.fila.forEach(m => { m.id = novo[m.id] || m.id; });
    [...D.gastos, ...D.receb].forEach(x => { if (novo[x.mov]) x.mov = novo[x.mov]; });
  }
  /** Junta os movimentos novos na fila, liga os que já estavam anotados e devolve quantos entraram. */
  function receberMovimentos(D, movs, novo) {
    const b = D.banco, vistos = new Set([...Object.keys(b.vistos), ...b.fila.map(m => m.id), ...[...D.gastos, ...D.receb, ...D.deve].map(x => x.mov).filter(Boolean)]);
    let novos = 0;
    movs.filter(m => m.data >= b.desde && !vistos.has(m.id)).sort((x, y) => (x.data < y.data ? -1 : 1)).forEach(m => {
      const p = parece(D, m);
      if (p.tipo === "ja") { anotarMovimento(D, m, p, novo); b.vistos[m.id] = chave(m); } else { b.fila.push(m); novos++; }
    });
    return novos;
  }
  /* ---------- os agentes ---------- */
  /** Um para cada assunto: id, nome e o que ele faz. */
  const AGENTES = [["gastos", "Gastos", "Confere cada compra e o ritmo do mês"], ["contas", "Contas", "Cuida do que vence e de quem ficou de devolver"], ["salario", "Salário", "Acompanha as horas extras e o que vai cair"], ["metas", "Metas", "Vê se cada meta chega na data"], ["compras", "Compras", "Diz quando cada desejo cabe"], ["previsao", "Previsão", "Olha os próximos 60 dias, um por um"]];
  const RS = v => (v < 0 ? "−" : "") + "R$\u00a0" + fmt(Math.abs(v)), diaDe = d => +d.slice(8) + " de " + MESES[+d.slice(5, 7) - 1], quantos = (n, um, varios) => n + " " + (n === 1 ? um : varios), listaDe = l => l.join(", ").replace(/, ([^,]*)$/, " e $1");
  const emDias = (dia, d) => { const n = diasEntre(dia, d); return n === 0 ? "hoje" : n === 1 ? "amanhã" : `em ${n} dias`; };
  /** Contas em débito automático que já venceram e ainda não foram anotadas. O id do gasto é sempre o mesmo, para dois aparelhos não anotarem duas vezes. */
  function debitos(D, dia) {
    const m = dia.slice(0, 7);
    return [somaMes(m, -1), m].reduce((l, x) => l.concat(contasDe(D, x)), []).filter(c => c.auto && !c.gasto && c.data >= c.auto && c.data <= dia && c.pulou !== c.mes)
      .map(c => ({ id: `au-${c.id}-${c.mes}`, nome: c.nome, valor: c.valor, data: c.data, cat: c.cat, conta: c.id, cm: c.mes }));
  }
  /**
   * O que cada agente achou. São as mesmas contas do resto do app, sem internet e sem chute: quem não tem o que dizer fica quieto.
   * Um achado tem k (a chave, para não repetir), p (o peso), tom (urgente, olho, bom ou ideia), t (o título), d (o texto), v (um desenho) e a (os botões: nome, ação e id).
   * "leve" deixa de fora as contas demoradas: é para os avisos.
   */
  function agentes(D, dia, { hora = "12:00", livre = totais(D).livre, tx = BASE, esconde = false, leve = false } = {}) {
    const m = dia.slice(0, 7), h = +dia.slice(8), n = ultimoDia(m), mes = MESES[+m.slice(5) - 1], r = {}, soltos = D.gastos.filter(g => !g.conta && g.data <= dia), nome = x => (esconde && x.segredo ? "uma meta surpresa" : x.nome);
    AGENTES.forEach(([id]) => { r[id] = { l: [], olhou: "", calmo: "" }; });
    const ach = (ag, k, p, tom, t, d, a = [], v = null) => r[ag].l.push({ ag, k: ag + ":" + k, p, tom, t: t[0].toUpperCase() + t.slice(1), d, a, v });

    // Gastos
    {
      const doMes = soltos.filter(g => g.data.startsWith(m)), antes = [1, 2, 3].map(i => somaMes(m, -i)).filter(y => soltos.some(g => g.data.startsWith(y))), iguais = {};
      r.gastos.olhou = `${quantos(doMes.length, "gasto", "gastos")} de ${mes}${antes.length ? ` e ${antes.length === 1 ? "o mês" : `os ${antes.length} meses`} de antes` : ""}`;
      soltos.filter(g => diasEntre(g.data, dia) <= 20 && g.valor >= 5).forEach(g => { const c = simples(g.nome) + "|" + g.valor + "|" + g.data; (iguais[c] = iguais[c] || []).push(g); });
      Object.values(iguais).filter(l => l.length > 1).slice(0, 2).forEach(l => ach("gastos", "rep" + l[l.length - 1].id, 86, "olho", `${l[0].nome} aparece ${l.length} vezes no mesmo dia`, `São ${l.length} de ${RS(l[0].valor)} em ${diaDe(l[0].data)}. Se foi anotado sem querer, dá para tirar um.`, [["Tirar um", "agTira", l[l.length - 1].id], ["Está certo", "agCerto"]]));
      const mesFoi = gastosDia(D, m);
      if (D.limite && mesFoi) {
        const fim = cent(mesFoi / h * n), v = { t: "limite", foi: mesFoi, fim, lim: D.limite };
        if (mesFoi > D.limite) ach("gastos", "lim" + m, 82, "urgente", `Passou ${RS(cent(mesFoi - D.limite))} do limite de ${mes}`, `Foram ${RS(mesFoi)} no dia a dia, e o limite é de ${RS(D.limite)}.${n - h ? ` ${n - h === 1 ? "Falta 1 dia" : `Faltam ${n - h} dias`} para o mês fechar.` : ""}`, [["Ver os limites", "ir", "limites"], ["Mudar o limite", "limite"]], v);
        else if (h >= 5 && h < n && fim > D.limite * 1.03) ach("gastos", "rit" + m, 74, "olho", `No ritmo de hoje, ${mes} passa do limite`, `Fecha perto de ${RS(Math.round(fim))}, ${RS(Math.round(fim - D.limite))} acima. Para caber, são até ${RS(Math.max(0, cent((D.limite - mesFoi) / (n - h))))} por dia.`, [["Ver os limites", "ir", "limites"], ["Ver o gráfico", "ir", "graficos"]], v);
        else if (h >= 5) ach("gastos", "rit" + m, 24, "bom", `${mes} vai fechar dentro do limite`, `Perto de ${RS(Math.round(Math.max(fim, mesFoi)))}, ${RS(Math.round(Math.max(0, D.limite - Math.max(fim, mesFoi))))} abaixo.`, [["Ver o gráfico", "ir", "graficos"]], v);
      }
      Object.entries(D.tetos).map(([c, t]) => ({ c, t, v: soma(D.gastos.filter(g => g.cat === c && g.data.startsWith(m)), g => g.valor) })).filter(x => x.v > x.t).slice(0, 2).forEach(x => ach("gastos", "teto" + x.c + m, 73, "olho", `${x.c} passou do limite dela`, `Foram ${RS(x.v)}, e o limite é de ${RS(x.t)}.`, [["Ver os gastos", "agCat", x.c], ["Mudar o limite", "teto", x.c]], { t: "limite", foi: x.v, fim: x.v, lim: x.t }));
      if (antes.length >= 2 && h >= 7) CATEGORIAS.map(c => { const ate = y => soma(soltos.filter(g => g.cat === c && g.data.startsWith(y) && +g.data.slice(8) <= h), g => g.valor); return { c, v: ate(m), normal: cent(soma(antes, ate) / antes.length) }; })
        .filter(x => x.normal > 0 && x.v > x.normal * 1.3 && x.v - x.normal >= 40).sort((a, b) => b.v - b.normal - a.v + a.normal).slice(0, 2)
        .forEach((x, i) => ach("gastos", "cat" + x.c + m, 68 - i * 10, "olho", `${x.c} está ${Math.round((x.v / x.normal - 1) * 100)}% acima do seu normal`, `Até este dia do mês, a média dos últimos ${antes.length} meses era de ${RS(x.normal)}.`, [["Ver os gastos", "agCat", x.c], [D.tetos[x.c] ? "Mudar o limite" : "Pôr um limite", "teto", x.c]], { t: "dupla", l: [["Normal", x.normal], ["Agora", x.v]] }));
      const pq = pequenos(D, m), ult = soltos.reduce((u, g) => (g.data > u ? g.data : u), "");
      if (pq.n >= 6 && pq.v >= 80) ach("gastos", "peq" + m, 36, "ideia", `${pq.n} compras pequenas somam ${RS(pq.v)}`, `Cada uma foi de até R$\u00a030,00. A que mais pesou: ${pq.nomes[0].nome}, com ${RS(pq.nomes[0].v)}.`, [["Ver no resumo do mês", "verResumo", m]]);
      if (soltos.length >= 10 && ult && diasEntre(ult, dia) >= 3) ach("gastos", "nada" + ult, 62, "olho", `Nada anotado há ${diasEntre(ult, dia)} dias`, "Se gastou, dá para anotar tudo de uma vez: uma compra em cada linha.", [["Anotar vários", "varios"], ["Não gastei", "agCerto"]]);
      r.gastos.calmo = "Nada fora do normal nos seus gastos.";
    }

    // Contas: o que vence e quem ficou de devolver
    {
      const deste = contasDe(D, m), falta = [...contasDe(D, somaMes(m, -1)).filter(c => diasEntre(c.data, dia) <= 40), ...deste].filter(c => !c.gasto && c.data < dia && !(c.auto && c.data >= c.auto)), vem = [...deste, ...contasDe(D, somaMes(m, 1))].filter(c => !c.gasto && c.data >= dia).sort((a, b) => (a.data < b.data ? -1 : 1)), perto = vem.filter(c => diasEntre(dia, c.data) <= 7), devo = D.deve.filter(x => devem(x) > 0);
      r.contas.olhou = [D.contas.length ? quantos(D.contas.length, "conta fixa", "contas fixas") : "", devo.length ? quantos(devo.length, "pessoa que deve", "pessoas que devem") : ""].filter(Boolean).join(" e ") || "se algum gasto se repete todo mês";
      falta.slice(0, 3).forEach(c => ach("contas", "venc" + c.id + c.mes, 95, "urgente", `${c.nome} venceu em ${diaDe(c.data)}`, `São ${RS(c.valor)}, ainda sem o pagamento anotado.`, [["Já paguei", "pagar", c.id + "@" + c.mes], ["Ver as contas", "ir", "contas"]]));
      if (perto.length) {
        const t = soma(perto, c => c.valor), cobre = livre >= t;
        ach("contas", "perto" + perto[0].data, cobre ? 70 : 92, cobre ? "olho" : "urgente", perto.length === 1 ? `${perto[0].nome} vence ${emDias(dia, perto[0].data)}` : `${perto.length} contas vencem em até 7 dias`, `${perto.length === 1 ? RS(t) : `${listaDe(perto.map(c => c.nome))}: ${RS(t)} ao todo`}. ${cobre ? "O que está livre cobre." : `Faltam ${RS(cent(t - Math.max(0, livre)))} além do que está livre.`}`, [["Ver as contas", "ir", "contas"]]);
      }
      D.contas.forEach(c => {
        const l = D.gastos.filter(g => g.conta === c.id).sort((a, b) => (a.cm < b.cm ? -1 : 1)), u = l[l.length - 1], a = l[l.length - 2];
        if (u && a && diasEntre(u.data, dia) <= 45 && u.valor >= a.valor * 1.02 && u.valor - a.valor >= 1) ach("contas", "sub" + c.id + u.cm, 64, "olho", `${c.nome} subiu ${RS(cent(u.valor - a.valor))}`, `Foi de ${RS(a.valor)} para ${RS(u.valor)}. Em um ano, são ${RS(cent((u.valor - a.valor) * 12))} a mais.`, c.valor < u.valor ? [["Atualizar a conta", "editConta", c.id]] : [["Ver as contas", "ir", "contas"]], { t: "dupla", l: [["Antes", a.valor], ["Agora", u.valor]] });
        if (c.vezes) { const fim = somaMes(c.desde, c.vezes - 1), f = mesesEntre(m, fim); if (f >= 0 && f <= 3 && c.vezes > 2) ach("contas", "fim" + c.id, 45, "bom", `${c.nome} acaba em ${MESES[+fim.slice(5) - 1]}`, `Depois da última parcela, sobram ${RS(c.valor)} por mês. Dá para mandar esse valor para uma meta.`, [["Guardar esse valor", "novoHabito"], ["Ver as contas", "ir", "contas"]]); }
      });
      parecemConta(D, dia).slice(0, 1).forEach(x => ach("contas", "repete" + x.k, 50, "ideia", `${x.nome} se repete todo mês`, `Aparece perto do dia ${x.dia}, e o último foi de ${RS(x.valor)}. Como conta fixa, o app avisa e já deixa o valor de fora.`, [["Virar conta fixa", "repetida", x.k]]));
      devo.filter(x => x.volta && x.volta < dia).slice(0, 2).forEach(x => ach("contas", "deve" + x.id, 66, "olho", `${x.nome} ficou de devolver em ${diaDe(x.volta)}`, `Faltam ${RS(devem(x))}. A mensagem para lembrar já está pronta.`, [["Lembrar", "lembrar", x.id], ["Já pagou", "pagou", x.id]]));
      r.contas.calmo = !D.contas.length ? "Nenhuma conta fixa ainda. Quando um gasto se repetir, eu aviso." : vem.length ? `Tudo em dia. A próxima é ${vem[0].nome}, ${emDias(dia, vem[0].data)}: ${RS(vem[0].valor)}.` : "Tudo em dia.";
    }

    // Salário
    if (!D.sal.bruto) { r.salario.olhou = "se o salário já está no app"; ach("salario", "sem", 60, "ideia", "Coloque o seu salário", "Com ele, eu calculo os descontos, as horas extras e as datas de cada pagamento.", [["Colocar", "cfgSalario"]]); } else {
      const f = folhaDoDia(D, dia), p = periodo(D, f), c = folha(D, f), hs = horas(dadosDaFolha(D, f)), sem = salario(D.sal, f, mesNovo(), tabelaDe(D, +f.slice(0, 4))).liquido, mais = cent(c.liquido - sem), fecha = diasEntre(dia, p.ate), marcou = [hs.h100 ? `${fmtHoras(hs.h100)} h a 100%` : "", hs.h70 ? `${fmtHoras(hs.h70)} h a 70%` : ""].filter(Boolean).join(" e "), dm = faltaMarcar(D, dia, hora);
      r.salario.olhou = `a folha que fecha em ${diaDe(p.ate)}, os feriados e os pagamentos`;
      if (dm) ach("salario", "marca" + dm, 90, "olho", `Trabalhou ${dm === dia ? "hoje" : "ontem"}?`, `${feriados(+dm.slice(0, 4))[dm] ? "Foi feriado" : "Foi domingo"}, ${diaDe(dm)}. Com um toque, ficam marcadas ${fmtHoras(D.sal.jornada[dataDe(dm).getDay()] || 8)} horas a 100%.`, [["Trabalhei", "trabalhei", dm], ["Não trabalhei", "naoTrabalhei", dm]]);
      if (fecha <= 5) ach("salario", "fecha" + f, 78, "olho", `A folha fecha ${emDias(dia, p.ate)}`, `${marcou ? `Estão marcadas ${marcou}` : "Nenhuma hora extra marcada"}. Devem cair ${RS(c.resto)} em ${diaDe(c.dataR)}.`, [["Conferir os dias", "verDias", m]]);
      else if (mais > 0) ach("salario", "extra" + f, 42, "bom", `As horas extras já somam ${RS(mais)}`, `São ${marcou}, já sem os descontos. Caem em ${diaDe(c.dataR)}.`, [["Ver os dias", "verDias", m], ["Simular mais", "simular"]]);
      const pg = D.receb.filter(x => /-r$/.test(x.ref || "") && x.real != null && x.data <= dia && diasEntre(x.data, dia) <= 35).sort((a, b) => (a.data < b.data ? 1 : -1))[0];
      if (pg) { const y = pg.ref.slice(0, 7), dif = cent(pg.real - folha(D, y).resto), w = D.sal.meses[y]; if (Math.abs(dif) >= 1 && !(w && w.hol) && !D.ui.nao.includes("hol" + y)) ach("salario", "dif" + y, dif < 0 ? 76 : 40, dif < 0 ? "olho" : "ideia", `O pagamento veio ${RS(Math.abs(dif))} ${dif < 0 ? "menor" : "maior"}`, `Em ${diaDe(pg.data)}, a conta do app dava ${RS(folha(D, y).resto)}. O holerite mostra onde está a diferença.`, [["Conferir o holerite", "conferir", y]], { t: "dupla", l: [["Esperado", folha(D, y).resto], ["Caiu", pg.real]] }); }
      if (!leve) {
        const alvo = D.metas.filter(x => !x.feita && x.alvo && cabeNa(D, x, dia) >= 20).sort((a, b) => cabeNa(D, a, dia) - cabeNa(D, b, dia))[0], fa = folhasAbertas(D, dia, 1)[0].f, v = alvo ? cabeNa(D, alvo, dia) : 0, g = alvo ? paraGanhar(D, v, fa, dia) : null;
        if (g && g.chega && g.jeitos[0].dias.length <= 5) ach("salario", "ganha" + alvo.id + fa, 48, "ideia", `${nomeDias(g.jeitos[0].dias)} completam ${nome(alvo)}`, `Faltam ${RS(v)}. Trabalhando esses dias, caem ${RS(g.jeitos[0].mais)} a mais em ${diaDe(g.data)}, já sem os descontos.`, [["Ver os dias", "ganhar", v + "@" + fa]]);
      }
      if (D.sal.lei && divisorEm(D.sal, dia) < D.sal.divisor && !D.ui.leiVista) ach("salario", "lei", 38, "bom", "A sua hora extra vale mais", `Pela lei nova, o salário é dividido por ${divisorEm(D.sal, dia)} horas. A 100%, são ${RS(cent(D.sal.bruto / divisorEm(D.sal, dia) * 2))} por hora.`, [["Ver a conta", "verLei"]]);
      const cai = entradas(D, dia, 3).sort((a, b) => (a.data < b.data ? -1 : 1))[0];
      r.salario.calmo = cai ? `Tudo certo com a folha. O próximo dinheiro cai ${emDias(dia, cai.data)}: ${RS(cai.v)}.` : "Tudo certo com a folha.";
    }

    // Metas
    {
      const vivas = D.metas.filter(x => !x.feita), abertas = vivas.filter(x => x.alvo && cabeNa(D, x, dia) > 0), dev = habitosDevidos(D, dia), sep = sugestao(D, livre, deixar(D, m, dia), dia).filter(x => x.v > 0), tot = soma(sep, x => x.v), pl = abertas.length ? plano(D, dia) : { fim: {} };
      r.metas.olhou = vivas.length ? `${quantos(vivas.length, "meta", "metas")} e o plano de cada pagamento` : "se já existe alguma meta";
      if (!vivas.length) ach("metas", "sem", 40, "ideia", "Crie a primeira meta", "Uma dívida, uma viagem, uma reserva. Eu digo quanto separar em cada pagamento e quando ela fica pronta.", [["Criar uma meta", "novaMeta"]]);
      dev.slice(0, 2).forEach(x => { const t = D.metas.find(y => y.id === x.id); ach("metas", "hab" + x.id + x.ref, 88, "olho", `Guarde ${RS(x.v)} em ${nome(t)}`, `É a parte combinada do pagamento de ${diaDe(x.data)}.`, [["Guardei", "guardei", x.id + "@" + x.ref], ["Pular desta vez", "pular", x.id + "@" + x.ref]]); });
      if (tot >= 10 && !dev.length) ach("metas", "sep" + dia.slice(0, 7) + Math.round(tot), 72, "ideia", `Dá para separar ${RS(tot)} agora`, `As contas que faltam e o limite do mês já ficam de fora. Vai para ${listaDe(sep.slice(0, 3).map(x => nome(D.metas.find(y => y.id === x.id))))}.`, [["Separar", "separar"], ["Ver o plano", "plano"]]);
      abertas.filter(x => x.ate && x.ate >= dia).forEach(x => {
        const fim = pl.fim[x.id], pm = porMes(x, dia), ano = d => (d.slice(0, 4) === dia.slice(0, 4) || diasEntre(dia, d) < 300 ? diaDe(d) : `${diaDe(d)} de ${d.slice(0, 4)}`);
        if (!fim || fim > x.ate) ach("metas", "tarde" + x.id + m, 76, "olho", `${nome(x)} vai passar da data`, `${fim ? `No plano de hoje, fica pronta em ${ano(fim)}, e a data é ${ano(x.ate)}` : `A data é ${ano(x.ate)}`}. Para chegar a tempo, são ${RS(pm)} por mês.`, [["Ver a meta", "verMeta", x.id], ["Ver o plano", "plano"]], { t: "meta", foi: x.guardado, alvo: x.alvo });
        else ach("metas", "ok" + x.id + m, 28, "bom", `${nome(x)} chega a tempo`, `Fica pronta em ${ano(fim)}, e a data é ${ano(x.ate)}.`, [["Ver a meta", "verMeta", x.id]], { t: "meta", foi: x.guardado, alvo: x.alvo });
      });
      vivas.filter(x => x.alvo).forEach(x => {
        const fl = cabeNa(D, x, dia), ult = x.hist.reduce((u, y) => (y.v > 0 && y.d > u ? y.d : u), "");
        if (!fl) ach("metas", "feita" + x.id, 58, "bom", `${nome(x)} está completa`, "Quando usar o dinheiro, conclua a meta para ela sair da lista.", [["Concluir", "concluir", x.id]]);
        else if (x.guardado >= x.alvo * 0.9) ach("metas", "quase" + x.id, 65, "bom", `Faltam só ${RS(fl)} para ${nome(x)}`, `Já são ${Math.floor(x.guardado / x.alvo * 100)}% da meta.`, [["Guardar", "guardar", x.id]], { t: "meta", foi: x.guardado, alvo: x.alvo });
        else if (ult && diasEntre(ult, dia) >= 45 && !x.hab) ach("metas", "parada" + x.id + ult, 44, "olho", `${nome(x)} está parada há ${diasEntre(ult, dia)} dias`, `Faltam ${RS(fl)}. Guardar um pouco em cada pagamento faz ela andar sozinha.`, [["Guardar", "guardar", x.id], ["Guardar todo mês", "convite", x.id]]);
      });
      const cst = D.metas.find(x => virouCostume(D, x, dia));
      if (cst) ach("metas", "cost" + cst.id, 46, "ideia", `Guardar todo mês em ${nome(cst)}?`, "Você já guardou mais de uma vez. Como hábito, o app lembra e faz a conta em cada pagamento.", [["Ver como fica", "convite", cst.id], ["Agora não", "agCerto"]]);
      const sg = segura(D, dia, cent(Math.max(0, livre) + soma(D.metas, resta)));
      if (sg && sg.media >= 100) ach("metas", "res" + m, sg.meses < 1 ? 41 : 26, sg.meses < 1 ? "olho" : "ideia", `O que você tem cobre ${sg.meses < 1 ? "menos de um mês" : `${sg.meses.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} ${sg.meses < 2 ? "mês" : "meses"}`} de gastos`, `Pela sua média de ${RS(sg.media)} por mês, juntando o livre e o guardado. É comum mirar uma reserva de 3 a 6 meses.`, [["Ver onde guardar", "ir", "sobra"]]);
      r.metas.calmo = "As metas estão no caminho.";
    }

    // Compras
    {
      const parc = D.contas.filter(c => c.vezes).map(c => ({ c, n: Math.max(0, c.vezes - Math.max(0, mesesEntre(c.desde, m)) - (D.gastos.some(g => g.conta === c.id && g.cm === m) ? 1 : 0)) })).filter(x => x.n), im = impulsos(D, m);
      r.compras.olhou = listaDe([D.desejos.length ? quantos(D.desejos.length, "desejo", "desejos") : "", parc.length ? quantos(parc.length, "compra parcelada", "compras parceladas") : "", "as compras por impulso"].filter(Boolean));
      if (!D.desejos.length) ach("compras", "sem", 12, "ideia", "Tem alguma coisa em vista?", "Ponha na lista de desejos. Eu digo o dia em que cabe sem mexer nas contas e no limite.", [["Colocar um desejo", "novoDesejo"]]);
      if (!leve) D.desejos.slice(0, 6).map(x => ({ x, q: posso(D, x.valor, 1, dia) })).sort((a, b) => b.q.cabe - a.q.cabe || a.x.valor - b.x.valor).slice(0, 3).forEach(({ x, q }, i) => {
        if (q.cabe) ach("compras", "cabe" + x.id, 56 - i, "bom", `${x.nome} cabe hoje`, `São ${RS(x.valor)} à vista, sem mexer nas contas nem no limite. ${q.metas.length ? (q.metas.length === 1 ? "Uma meta fica" : `${q.metas.length} metas ficam`) + " para mais tarde." : "Nenhuma meta atrasa."}`, [["Ver a conta", "verDesejo", x.id]]);
        else if (q.quando) ach("compras", "quando" + x.id + q.quando, 37 - i, "ideia", `${x.nome} cabe em ${diaDe(q.quando)}`, `Hoje faltam ${RS(cent(x.valor - Math.max(0, q.folga)))}. Nesse dia, dá para comprar à vista sem mexer nas contas nem no limite.`, [["Ver a conta", "verDesejo", x.id]]);
      });
      D.desejos.filter(x => x.fipe && x.fipe.antes && Math.abs(x.valor - x.fipe.antes) >= 1).slice(0, 2).forEach(x => { const dif = cent(x.valor - x.fipe.antes); ach("compras", "fipe" + x.id + x.fipe.ref, dif < 0 ? 57 : 52, dif < 0 ? "bom" : "olho", `${x.nome} ${dif < 0 ? "baixou" : "subiu"} ${RS(Math.abs(dif))} na FIPE`, `Era ${RS(x.fipe.antes)} e agora é ${RS(x.valor)}, na tabela de ${x.fipe.ref}.`, [["Ver o desejo", "ir", "desejos"]], { t: "dupla", l: [["Antes", x.fipe.antes], ["Agora", x.valor]] }); });
      if (im.n >= 2) ach("compras", "imp" + m + im.n, 54, "olho", `${im.n} compras por impulso somam ${RS(im.v)}`, `A maior foi ${im.l[0].nome}, de ${RS(im.l[0].valor)}.`, [["Ver no resumo do mês", "verResumo", m]]);
      if (parc.length) { const v = soma(parc, x => x.n * x.c.valor), fim = parc.map(x => somaMes(x.c.desde, x.c.vezes - 1)).sort().pop(); ach("compras", "parc" + m, 32, "ideia", `Ainda faltam ${RS(v)} em parcelas`, `${parc.length === 1 ? "É 1 compra parcelada" : `São ${parc.length} compras parceladas`}. A última parcela é em ${MESES[+fim.slice(5) - 1]} de ${fim.slice(0, 4)}.`, [["Ver as parcelas", "ir", "contas"]]); }
      r.compras.calmo = "Nenhuma compra pede atenção agora.";
    }

    // Previsão
    {
      const l = previsao(D, dia, 60, livre), min = l.slice(1).reduce((a, x) => (x.v < a.v ? x : a)), fim = l[60], cai = l.find(x => x.data > min.data && x.entra), v = { t: "linha", l: l.map(x => x.v), min: l.indexOf(min), dias: [dia, min.data, fim.data] }, temPlano = D.sal.bruto || D.receb.some(x => x.real == null);
      r.previsao.olhou = `os 60 dias até ${diaDe(fim.data)}`;
      if (!temPlano) ach("previsao", "sem", 14, "ideia", "Falta saber o que vai cair", "Com o seu salário ou um recebimento, eu mostro quanto vai ter em cada dia.", [["Colocar o salário", "cfgSalario"]]);
      else if (livre < 1 && l.some(x => x.entra)) { const e = l.find(x => x.entra); ach("previsao", "nada" + e.data, D.receb.some(x => x.real != null) ? 75 : 27, "olho", `Nada livre até ${diaDe(e.data)}`, `É quando devem entrar ${RS(e.entra)}${e.nomes.length ? `, de ${listaDe(e.nomes)}` : ""}.`, [["Ver no Painel", "ir", "inicio"]], v); }
      else if (min.v < 1) ach("previsao", "zero" + min.data.slice(0, 7), 94, "urgente", `O dinheiro livre acaba em ${diaDe(min.data)}`, `Contando as contas e o limite do mês${cai ? `, só volta a subir em ${diaDe(cai.data)}` : ""}. Dá para simular gastar menos ou trabalhar mais um dia.`, [["Simular", "ir", "futuro"], ["Ver no Painel", "ir", "inicio"]], v);
      else if (min.v < 200) ach("previsao", "aperta" + min.data.slice(0, 7), 75, "olho", `O dia mais apertado é ${diaDe(min.data)}`, `Devem estar livres ${RS(min.v)}${cai ? `, antes de cair ${listaDe(cai.nomes)} em ${diaDe(cai.data)}` : ""}.`, [["Simular", "ir", "futuro"], ["Ver no Painel", "ir", "inicio"]], v);
      else ach("previsao", "folga" + min.data.slice(0, 7), 25, "bom", `Nenhum dia aperta até ${diaDe(fim.data)}`, `No mais baixo, ${diaDe(min.data)}, ainda devem estar livres ${RS(min.v)}.`, [["Ver no Painel", "ir", "inicio"]], v);
      const sobra = cent(livre - deixar(D, m, dia)), quieto = D.metas.filter(x => !x.feita && !x.onde && resta(x) >= 300).sort((a, b) => resta(b) - resta(a))[0];
      if (sobra >= 100 && !D.metas.some(x => !x.feita && x.alvo && cabeNa(D, x, dia) > 0)) ach("previsao", "parado" + m, 34, "ideia", `${RS(sobra)} estão livres, sem uso marcado`, `Em um CDB de 100% do CDI, renderiam perto de ${RS(rende(sobra, 1, tx).cdi)} em um mês, já sem o imposto. Se você tiver interesse, veja as opções.`, [["Ver as opções", "verSobra", sobra]]);
      if (quieto) ach("previsao", "onde" + quieto.id, 39, "ideia", `Onde está o dinheiro de ${nome(quieto)}?`, `São ${RS(resta(quieto))}. Se estiver parado na conta, em um CDB de 100% do CDI renderia perto de ${RS(rende(resta(quieto), 1, tx).cdi)} por mês.`, [["Dizer onde está", "guardeiEm", quieto.id], ["Comparar", "verSobra", resta(quieto)]]);
      const dt = comDinheiro(D).filter(x => x.data > dia && diasEntre(dia, x.data) <= 60).sort((a, b) => (a.data < b.data ? -1 : 1))[0];
      if (dt) ach("previsao", "data" + dt.id, 30, "bom", `${dt.nome} é ${emDias(dia, dt.data)}`, `${RS(dt.v)} já ficam reservados para ela. Na véspera, devem estar livres ${RS(l[diasEntre(dia, dt.data) - 1].v)}.`, [["Ver a data", "verData", dt.id]]);
      r.previsao.calmo = "Nenhum aperto à vista.";
    }
    AGENTES.forEach(([id]) => r[id].l.sort((a, b) => b.p - a.p));
    return r;
  }
  /** Tudo que os agentes acharam, do mais para o menos importante, sem o que a pessoa já dispensou. */
  const achados = (D, dia, r) => AGENTES.reduce((l, [id]) => l.concat(r[id].l), []).filter(x => !(D.ui.fora[x.k] > dia)).sort((a, b) => b.p - a.p);
  /** O relatório dos agentes: toda segunda, ou todo dia, só quando algum deles achou algo que pede atenção. */
  function avisosDosAgentes(D, dia) {
    const todo = D.avisos.agentes === 7, l = [];
    if (D.avisos.agentes && (D.receb.length || D.gastos.length)) for (let i = 0, d = todo ? dia : somaDias(segundaDe(dia), segundaDe(dia) < dia ? 7 : 0); i < (todo ? 4 : 2); i++, d = somaDias(d, todo ? 1 : 7)) {
      const x = achados(D, d, agentes(D, d, { hora: "09:00", esconde: true, leve: true })).filter(y => y.p >= 60);
      if (x.length) l.push({ data: d, hora: D.avisos.horaR, tela: "agentes", titulo: x.length === 1 ? "Os agentes acharam 1 coisa" : `Os agentes acharam ${x.length} coisas`, texto: x.slice(0, 2).map(y => y.t.replace(/[^?]$/, "$&.")).join(" ") });
    }
    return l;
  }
  /** Avisos que ainda vão tocar, em data e hora do celular. "dosAgentes" é o relatório já pronto: refazer ele a cada toque seria lento. */
  function avisos(D, dia, horaAgora, dosAgentes) {
    const porDia = {}, lista = [], sep = {};
    plano(D, dia).passos.forEach(p => { if (p.entra) sep[p.data] = soma(p.separa, x => x.v); });
    D.receb.filter(r => r.real == null).forEach(r => { (porDia[r.data] = porDia[r.data] || []).push(r); });
    Object.entries(porDia).forEach(([data, rs]) => {
      const nomes = rs.map(r => r.nome).join(", "), vai = sep[data] >= 1 ? "R$ " + fmt(sep[data]) : "";
      if (D.avisos.receber) {
        lista.push({ data, hora: D.avisos.horaR, tela: "receber", botao: "Já caiu", acao: "caiuTudo", titulo: "Hoje é dia de receber", texto: nomes + ": R$ " + fmt(soma(rs, r => r.prev)) + (vai ? `. No plano, ${vai} vão para as metas.` : "") });
        lista.push({ data: somaDias(data, 1), hora: D.avisos.horaR, tela: "receber", botao: "Já caiu", acao: "caiuTudo", titulo: "Já caiu?", texto: "Falta marcar: " + nomes + "." });
      }
      const hs = D.metas.filter(m => m.hab && !m.feita).map(m => [m, Math.min(cabeNa(D, m, dia), soma(rs, r => doHabito(m.hab, refDe(D, r), r.prev, r.data)))]).filter(x => x[1] > 0);
      if (D.avisos.guardar && hs.length) lista.push({ data, hora: D.avisos.horaG, tela: "habitos", titulo: "Dia do seu hábito", texto: `Guarde ${hs.map(([m, v]) => `R$ ${fmt(v)} em ${m.segredo ? "uma meta surpresa" : m.nome}`).join(" e ")}. Depois, toque em Guardei.` });
      else if (D.avisos.guardar) lista.push({ data, hora: D.avisos.horaG, tela: "separar", titulo: "Hora de separar", texto: `Marque o que caiu e separe ${vai || "o dinheiro"} ${vai ? "para as" : "das"} metas antes de gastar.` });
    });
    if (D.avisos.contas) {
      for (let m = dia.slice(0, 7), i = 0; i < 4; i++, m = somaMes(m, 1)) {
        contasDe(D, m).filter(c => !c.gasto).forEach(c => {
          if (c.auto && c.data >= c.auto) { lista.push({ data: c.data, hora: D.avisos.horaR, tela: "contas", titulo: "Sai hoje: " + c.nome, texto: `R$ ${fmt(c.valor)}, em débito automático. O app já deixa anotado.` }); return; }
          lista.push({ data: c.data, hora: D.avisos.horaR, tela: "contas", botao: "Paguei", acao: `pagar:${c.id}@${m}`, titulo: "Vence hoje: " + c.nome, texto: `R$ ${fmt(c.valor)}. Pagou? Marque no app.` });
          lista.push({ data: somaDias(c.data, 1), hora: D.avisos.horaR, tela: "contas", botao: "Paguei", acao: `pagar:${c.id}@${m}`, titulo: "Pagou a conta?", texto: `${c.nome} venceu ontem: R$ ${fmt(c.valor)}.` });
        });
      }
    }
    if (D.avisos.datas) D.datas.forEach(x => {
      lista.push({ data: x.data, hora: D.avisos.horaR, tela: "datas", titulo: "É hoje: " + x.nome, texto: x.v ? `Você separou R$ ${fmt(x.v)}. ${fimDaData(x) > x.data ? `Dá R$ ${fmt(cent(x.v / (diasEntre(x.data, fimDaData(x)) + 1)))} por dia, até ${+fimDaData(x).slice(8)} de ${MESES[+fimDaData(x).slice(5, 7) - 1]}.` : "Boa folga."}` : "Chegou o dia que você estava contando." });
      lista.push({ data: somaDias(x.data, -7), hora: D.avisos.horaR, tela: "datas", titulo: "Falta uma semana", texto: `${x.nome} é em ${+x.data.slice(8)} de ${MESES[+x.data.slice(5, 7) - 1]}.` });
    });
    if (D.avisos.deve) D.deve.filter(x => x.volta && devem(x) > 0).forEach(x => {
      lista.push({ data: x.volta, hora: D.avisos.horaR, tela: "deve", botao: "Já pagou", acao: "pagou:" + x.id, titulo: `${x.nome} ficou de pagar hoje`, texto: `São R$ ${fmt(devem(x))}. Pagou? Marque no app.` });
      lista.push({ data: somaDias(x.volta, 2), hora: D.avisos.horaR, tela: "deve", botao: "Já pagou", acao: "pagou:" + x.id, titulo: `${x.nome} já pagou?`, texto: `Faltam R$ ${fmt(devem(x))}. O app tem uma mensagem pronta para lembrar.` });
    });
    // domingo e feriado: só para quem marcou hora extra há pouco tempo
    if (D.avisos.extra && D.sal.bruto && Object.entries(D.sal.meses).some(([m, x]) => Object.keys(x.dias).some(d => m + "-" + d <= dia && diasEntre(m + "-" + d, dia) <= 45))) for (let i = 0, d = dia; i < 15; i++, d = somaDias(d, 1)) {
      const x = D.sal.meses[d.slice(0, 7)], fer = feriados(+d.slice(0, 4))[d], h = p2(Math.max(0, +D.avisos.horaG.slice(0, 2) - 1)) + D.avisos.horaG.slice(2);
      if ((dataDe(d).getDay() === 0 || fer) && !D.ui.naoExtra.includes(d) && !(x && (x.modo === "horas" || x.dias[d.slice(8)]))) lista.push({ data: d, hora: h, tela: "ponto", botao: "Trabalhei", acao: "trabalhei:" + d, titulo: "Trabalhou hoje?", texto: `${fer ? "É feriado" : "É domingo"}: ${fmtHoras(D.sal.jornada[dataDe(d).getDay()])} horas a 100%. Toque em Trabalhei, e o app marca.` });
    }
    if (D.avisos.mes && (D.receb.length || D.gastos.length)) for (let i = 0, m = dia.slice(0, 7); i < 3; i++) { const foi = m; m = somaMes(m, 1); lista.push({ data: m + "-01", hora: D.avisos.horaR, tela: "mes", titulo: `Como foi ${MESES[+foi.slice(5) - 1]}?`, texto: "Veja quanto entrou, saiu e foi guardado." }); }
    if (D.avisos.semana && (D.receb.length || D.gastos.length)) for (let i = 0; i < 3; i++) lista.push(avisoDaSemana(D, somaDias(segundaDe(dia), 7 * i), !i));
    lista.push(...(dosAgentes || avisosDosAgentes(D, dia)));
    // no fim do dia, só se nada foi anotado nele
    if (D.avisos.dia) for (let i = 0, d = dia; i < 7; i++, d = somaDias(d, 1)) if (!D.gastos.some(g => g.data === d && !g.conta)) lista.push({ data: d, hora: D.avisos.horaD, tela: "gasto", titulo: "Gastou alguma coisa hoje?", texto: "Anote agora, enquanto lembra. Se não gastou, melhor ainda." });
    const agora = dia + horaAgora;
    return lista.filter(a => a.data + a.hora > agora).sort((a, b) => (a.data + a.hora < b.data + b.hora ? -1 : 1)).slice(0, 60);
  }
  /* ---------- avisos no calendário, para o iPhone ---------- */
  /** Os avisos que fazem sentido em um calendário: sem as cobranças do dia seguinte, e o resumo da semana uma vez só. */
  function paraCalendario(lista) {
    let semana = false;
    return lista.filter(a => {
      if (/^(Já caiu\?|Pagou a conta\?|Trabalhou hoje\?)$/.test(a.titulo) || (a.tela === "deve" && a.titulo.endsWith("já pagou?"))) return false;
      if (a.tela !== "semana") return true;
      if (semana) return false;
      return (semana = true);
    }).map(a => (a.tela === "semana" ? { ...a, titulo: "Resumo da semana", texto: "Veja no app quanto você gastou e guardou.", toda: true } : a));
  }
  /** Um arquivo .ics, que o Calendário do iPhone abre. O UID não muda, para o mesmo aviso não entrar duas vezes. */
  function calendario(lista, agora) {
    const limpa = t => String(t).replace(/[\u0000-\u0008\u000b-\u001f]/g, "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1"), cod = new TextEncoder();
    /** Nenhuma linha pode passar de 75 bytes: o resto vai para a de baixo, depois de um espaço. */
    const dobra = l => { let r = "", n = 0; for (const c of l) { const k = cod.encode(c).length; if (n + k > 74) { r += "\r\n "; n = 1; } r += c; n += k; } return r; };
    const hora = a => a.data.replace(/-/g, "") + "T" + a.hora.replace(":", "") + "00", id = a => simples(a.titulo + " " + a.tela).replace(/[^a-z0-9]+/g, "-").slice(0, 40), carimbo = agora.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const l = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Meu Dinheiro//PT", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Meu Dinheiro"];
    lista.forEach(a => l.push("BEGIN:VEVENT", `UID:${a.toda ? "toda-semana" : a.data}-${id(a)}@meu-dinheiro`, "DTSTAMP:" + carimbo, "DTSTART:" + hora(a), "DURATION:PT15M", ...(a.toda ? ["RRULE:FREQ=WEEKLY"] : []), "SUMMARY:" + limpa(a.titulo), "DESCRIPTION:" + limpa(a.texto || ""), "TRANSP:TRANSPARENT", "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:PT0S", "DESCRIPTION:" + limpa(a.titulo), "END:VALARM", "END:VEVENT"));
    return [...l, "END:VCALENDAR"].map(dobra).join("\r\n") + "\r\n";
  }

  /* ---------- planilha do Excel ---------- */
  const TABCRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  /** Junta arquivos em um .zip sem compactar: um .xlsx é isso, com nomes combinados. Devolve em base64. */
  function zip(arqs) {
    const cod = new TextEncoder(), pedacos = [], indice = [];
    let pos = 0;
    const n2 = v => [v & 255, (v >>> 8) & 255], n4 = v => [...n2(v & 65535), ...n2(v >>> 16)], poe = b => { pedacos.push(b); pos += b.length; };
    arqs.forEach(([nome, texto]) => {
      const n = cod.encode(nome), d = cod.encode(texto);
      let c = 0xffffffff;
      for (let i = 0; i < d.length; i++) c = TABCRC[(c ^ d[i]) & 255] ^ (c >>> 8);
      const cab = [...n2(20), ...n2(2048), ...n2(0), ...n2(0), ...n2(33), ...n4((c ^ 0xffffffff) >>> 0), ...n4(d.length), ...n4(d.length), ...n2(n.length), ...n2(0)];
      indice.push([...n4(0x02014b50), ...n2(20), ...cab, ...n2(0), ...n2(0), ...n2(0), ...n4(0), ...n4(pos), ...n]);
      poe(Uint8Array.from([...n4(0x04034b50), ...cab, ...n])); poe(d);
    });
    const ini = pos;
    indice.forEach(x => poe(Uint8Array.from(x)));
    poe(Uint8Array.from([...n4(0x06054b50), ...n2(0), ...n2(0), ...n2(arqs.length), ...n2(arqs.length), ...n4(pos - ini), ...n4(ini), ...n2(0)]));
    let t = "";
    pedacos.forEach(b => { for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); });
    return btoa(t);
  }
  const letra = i => String.fromCharCode(65 + i), xml = t => String(t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const serie = d => Math.round((Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8)) - Date.UTC(1899, 11, 30)) / 864e5);
  /** Uma planilha .xlsx com uma aba para cada assunto. O resumo por mês é feito com fórmulas: mudou a aba, mudou o resumo. Devolve em base64. */
  function planilha(D, dia) {
    const T = 1, R$ = 2, DT = 3, MS = 4, PC = 5, TIT = 6, LEVE = 7, N = 8, FORTE = 9, TD = 10, NOME = 11; // estilos, na ordem de styles.xml
    const cel = (l, c, x, tab) => {
      if (x == null || x === "") return tab ? `<c r="${letra(c) + l}" s="${N}"/>` : "";
      const o = typeof x === "object" ? x : { v: x, e: tab ? N : 0 }, r = letra(c) + l, e = o.e ? ` s="${o.e}"` : "";
      if (o.f) return `<c r="${r}"${e}><f>${xml(o.f)}</f><v>${o.v}</v></c>`;
      return typeof o.v === "number" ? `<c r="${r}"${e}><v>${o.v}</v></c>` : `<c r="${r}"${e} t="inlineStr"><is><t xml:space="preserve">${xml(o.v)}</t></is></c>`;
    };
    const d = x => (ehData(x) ? { v: serie(x), e: DT } : ""), r = v => (v == null ? "" : { v, e: R$ }), nome = m => (m.segredo ? "Meta surpresa" : m.nome), porData = l => [...l].sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));
    const abas = [];
    // cada aba: nome, larguras, linhas, e a linha do cabeçalho (congela e filtra)
    const aba = (nome, larg, cab, linhas, antes = []) => abas.push({ nome, larg, linhas: [...antes, cab.map(v => ({ v, e: T })), ...linhas], cab: antes.length + 1, filtro: linhas.length > 0 && !antes.length });
    const fim = Math.max(2, D.receb.length + 1), fimG = Math.max(2, D.gastos.length + 1), guard = [];
    D.metas.forEach(m => m.hist.forEach(h => guard.push({ data: h.d, nome: nome(m), v: h.v })));
    const fimH = Math.max(2, guard.length + 1), t = totais(D), preso = soma(D.metas, resta);
    const todas = [...D.receb.filter(x => x.real != null), ...D.gastos].map(x => x.data).sort(), agora = dia.slice(0, 7), de = todas.length && todas[0].slice(0, 7) < agora ? todas[0].slice(0, 7) : agora, meses = [];
    for (let m = de; m <= agora && meses.length < 120; m = somaMes(m, 1)) meses.push(m);
    const ate = (tab, col, dat, l, n, v) => ({ f: `SUMIFS(${tab}!$${col}$2:$${col}$${n},${tab}!$${dat}$2:$${dat}$${n},">="&$A${l},${tab}!$${dat}$2:$${dat}$${n},"<"&EDATE($A${l},1))`, v, e: R$ });
    const l0 = 9;
    aba("Resumo", [20, 17, 17, 17, 17], ["Mês", "Entrou", "Saiu", "Guardou", "Sobrou"], meses.map((m, i) => {
      const x = resumo(D, m), l = l0 + i;
      return [{ v: serie(m + "-01"), e: MS }, ate("Recebimentos", "D", "A", l, fim, x.entrou), ate("Gastos", "D", "A", l, fimG, x.gastou), ate("Guardado", "C", "A", l, fimH, x.guardou), { f: `B${l}-C${l}`, v: cent(x.entrou - x.gastou), e: R$ }];
    }).concat([[{ v: "Total", e: NOME }, ...["B", "C", "D", "E"].map((c, k) => ({ f: `SUM(${c}${l0}:${c}${l0 + meses.length - 1})`, v: soma(meses, m => { const x = resumo(D, m); return [x.entrou, x.gastou, x.guardou, cent(x.entrou - x.gastou)][k]; }), e: FORTE }))]]),
    [[{ v: "Meu Dinheiro", e: TIT }], [{ v: `Tirado do app em ${+dia.slice(8)} de ${MESES[+dia.slice(5, 7) - 1]} de ${dia.slice(0, 4)}`, e: LEVE }], [], [{ v: "Livre para usar", e: N }, r(t.livre)], [{ v: "Guardado nas metas", e: N }, r(preso)], [{ v: "Total", e: NOME }, { f: "B4+B5", v: cent(t.livre + preso), e: FORTE }], []]);
    aba("Recebimentos", [13, 34, 16, 16, 16], ["Data", "Nome", "Previsto", "Caiu", "Situação"], porData(D.receb).map(x => [d(x.data), x.nome, r(x.prev), r(x.real), x.real == null ? "Aguardando" : "Caiu"]));
    aba("Gastos", [13, 34, 18, 16, 14, 16], ["Data", "Nome", "Categoria", "Valor", "Conta fixa", "Por impulso"], porData(D.gastos).map(x => [d(x.data), x.nome, x.cat, r(x.valor), x.conta ? "Sim" : "", x.imp ? "Sim" : ""]));
    aba("Contas fixas", [30, 18, 16, 14, 14], ["Nome", "Categoria", "Valor", "Vence no dia", "Parcelas"], D.contas.map(x => [x.nome, x.cat, r(x.valor), { v: x.dia, e: N }, x.vezes ? { v: x.vezes, e: N } : ""]));
    const onde = m => (m.onde ? ONDE[m.onde][0] : ""), hab = m => (m.hab ? `${m.hab.v ? "R$ " + fmt(m.hab.v) : m.hab.pct + "%"} ${m.hab.dia === "r" ? "do pagamento" : m.hab.dia === "a" ? "do adiantamento" : "de cada pagamento"}${m.hab.ate ? ", até " + m.hab.ate.slice(5) + "/" + m.hab.ate.slice(0, 4) : ""}` : "");
    aba("Metas", [30, 16, 16, 16, 12, 14, 18, 40, 16], ["Nome", "Valor", "Guardado", "Falta", "Pronto", "Prazo", "Onde fica", "Hábito", "Situação"], D.metas.map((m, i) => [nome(m), m.alvo ? r(m.alvo) : "Sem valor", r(m.guardado), m.alvo ? { f: `MAX(0,B${i + 2}-C${i + 2})`, v: Math.max(0, cent(m.alvo - m.guardado)), e: R$ } : "", m.alvo ? { f: `MIN(1,C${i + 2}/B${i + 2})`, v: Math.min(1, m.guardado / m.alvo), e: PC } : "", d(m.ate), onde(m), hab(m), m.feita ? "Concluída" : m.alvo && m.guardado >= m.alvo ? "Completa" : "Em andamento"]));
    const partes = D.metas.reduce((l, m) => l.concat((m.itens || []).map(i => [nome(m), i.nome, r(i.valor), r(i.pago), d(i.quando), i.pago == null ? "Falta pagar" : "Paga"])), []);
    if (partes.length) aba("Partes das metas", [26, 30, 16, 16, 13, 14], ["Meta", "Parte", "Valor", "Pago", "Data", "Situação"], partes);
    if (D.deve.length) aba("Emprestado", [28, 16, 13, 13, 16, 16], ["Quem", "Valor", "Data", "Combinou", "Já pagou", "Falta"], porData(D.deve).map((x, i) => [x.nome, r(x.valor), d(x.data), d(x.volta), r(cent(x.valor - devem(x))), { f: `B${i + 2}-E${i + 2}`, v: devem(x), e: R$ }]));
    aba("Guardado", [13, 30, 16], ["Data", "Meta", "Valor"], porData(guard).map(x => [d(x.data), x.nome, r(x.v)]));
    const folhas = abas.map((a, k) => {
      const n = a.linhas[a.cab - 1].length;
      a.linhas[a.cab - 1].forEach((x, c) => { if (a.linhas.slice(a.cab).some(l => l[c] && [R$, PC, FORTE].includes(l[c].e))) x.e = TD; }); // o nome da coluna acompanha os números
      a.linhas.slice(a.cab).forEach(l => { while (l.length < n) l.push(""); });
      return [`xl/worksheets/sheet${k + 1}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0"${k ? "" : ' tabSelected="1"'}><pane ySplit="${a.cab}" topLeftCell="A${a.cab + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols>${a.larg.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${a.linhas.map((l, i) => `<row r="${i + 1}">${l.map((x, c) => cel(i + 1, c, x, i >= a.cab)).join("")}</row>`).join("")}</sheetData>${a.filtro ? `<autoFilter ref="A${a.cab}:${letra(n - 1)}${a.linhas.length}"/>` : ""}<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToHeight="0"/></worksheet>`];
    });
    const fonte = (x, cor) => `<font>${x}<sz val="11"/><color rgb="FF${cor}"/><name val="Calibri"/></font>`, X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', NS = "http://schemas.openxmlformats.org/", xf = (nf, fo, fi, al) => `<xf numFmtId="${nf}" fontId="${fo}" fillId="${fi}" borderId="${fi === 2 ? 0 : 1}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"${al ? ` applyAlignment="1"><alignment horizontal="${al}" vertical="center"${al === "left" ? ' indent="1"' : ""}/></xf>` : "/>"}`;
    return zip([
      ["[Content_Types].xml", `${X}<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${abas.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`],
      ["_rels/.rels", `${X}<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ["xl/workbook.xml", `${X}<workbook xmlns="${NS}spreadsheetml/2006/main" xmlns:r="${NS}officeDocument/2006/relationships"><sheets>${abas.map((a, i) => `<sheet name="${xml(a.nome)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets><definedNames>${abas.map((a, i) => (a.filtro ? `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${xml(a.nome)}'!$A$${a.cab}:$${letra(a.linhas[a.cab - 1].length - 1)}$${a.linhas.length}</definedName>` : "")).join("")}</definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
      ["xl/_rels/workbook.xml.rels", `${X}<Relationships xmlns="${NS}package/2006/relationships">${abas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${NS}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${abas.length + 1}" Type="${NS}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ["xl/styles.xml", `${X}<styleSheet xmlns="${NS}spreadsheetml/2006/main"><numFmts count="3"><numFmt numFmtId="164" formatCode="&quot;R$&quot;\\ #,##0.00;[Red]\\-&quot;R$&quot;\\ #,##0.00"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy"/><numFmt numFmtId="166" formatCode="mmm/yyyy"/></numFmts><fonts count="5">${fonte("", "1B2440")}${fonte("<b/>", "FFFFFF")}<font><b/><sz val="18"/><color rgb="FF18223F"/><name val="Calibri"/></font>${fonte("", "66708A")}${fonte("<b/>", "1B2440")}</fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF18223F"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="hair"><color rgb="FFD5DAE6"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="12"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>${xf(0, 1, 2, "left")}${xf(164, 0, 0)}${xf(165, 0, 0, "left")}${xf(166, 0, 0, "left")}${xf(9, 0, 0)}<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>${xf(1, 0, 0, "left")}${xf(164, 4, 0)}${xf(0, 1, 2, "right")}${xf(0, 4, 0, "left")}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
      ...folhas
    ]);
  }

  const api = {
    ALIQUOTAS, TABELA, IR, CATEGORIAS, MESES, DIAS, JORNADA,
    cent, soma, fmt, fmtHoras, valor,
    iso, dataDe, ehData, somaDias, diasEntre, somaMes, mesesEntre, ultimoDia, noMes, nomeMes, feriados, diasDoMes,
    inss, irrf, horas, salario, horasDe, folha, mudaDepois, mudaRegra, periodo, folhaDoDia, dadosDaFolha, diasDaFolha, decimo, ferias, fgtsEm, alvoEm, partesDe, acertaAlvo, pagarParte, desfazParte, mesNovo, inicial, migrar, FORMATO, canon, tabelaDe, divisorEm, horaEm, regrasNovas, subiu, precosDe, precoFipe, CAMINHO_FIPE, MENSAIS, LEI, contaAntiga: v => { deAntes = v; }, AGENTES, agentes, achados, debitos, avisosDosAgentes, porHoje, lerGasto, lerVarias, rachar, nomesDe, paraConta, daConta, usaCats, MAXCATS, BASICAS, NOME_CAT, juntarDados, temDados, BASE, CAMBIO, irDe, rende, moeda, troca, lerFala, lerExtra, entradas, previsao, posso, porCategoria, ultimosMeses, totais, contasDe, gastosDia, deixarMes, deixar, sugestao, quintoUtil, ONDE, doHabito, habitosDevidos, proximoHabito, vezesDoMes, carne, sequencia, virouCostume, lotes, rendeu, projeta, fechamento, evolucao, parecemConta, TROCOS, trocoDe, troco, devem, emprestado, comDinheiro, noPeriodo, fimDaData, gastoNaData, reserva, folgaDe, lerHolerite, confere, fechaQueBate, simulaExtras, folhasAbertas, diasDeFolga, paraGanhar, nomeDias, querMais, pequenos, impulsos, trabalho, comparaParcelas, segura, financia, cabeNaRenda, faltaMarcar, agenda, diaADia, ehPergunta, periodoDe, dataAlvo, pergunta, resta, simples, plano, resumo, repetidos, porMes, movimentos, parece, naConta, vale, explica, anotarMovimento, chave, reconhece, receberMovimentos, categoria, limpaNome, avisos, paraCalendario, calendario, planilha, saidas, acertaDatas, refDe, segundaDe, semana
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.Contas = api;
})(typeof window !== "undefined" ? window : globalThis);
