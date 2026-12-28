"use strict";
/* Agentes: seis, um para cada assunto. As contas deles estão em C.agentes, de contas.js; aqui ficam a tela, os botões e o que fazem sozinhos.
   Carrega por último e usa as funções de app.js e telas.js. */
window.Agentes = (() => {
  const IC = { gastos: "lupa", contas: "recibo", salario: "ponto", metas: "alvo", compras: "sacola", previsao: "sobe" };
  const TOM = { urgente: ["--sai", "--coral-f"], olho: ["--ambar", "--ambar-f"], bom: ["--entra", "--verde-f"], ideia: ["--tom", "--tom-f"] };
  /** Cada agente tem a sua gravura, em linhas, como as das notas: voltas, tamanho da onda e quantas linhas se cruzam. */
  const RENDAS = Object.fromEntries(Object.entries({ gastos: [15, 12, 4, 0], contas: [10, 13, 6, 0], salario: [24, 9, 3, 6], metas: [8, 14, 7, 0], compras: [12, 10, 5, 4], previsao: [6, 13, 9, 3] }).map(([id, [n, a, k, b]]) => [id, Array.from({ length: k }, (_, j) => { const f = j / k * Math.PI * 2; return Array.from({ length: 217 }, (_, i) => { const g = i / 216 * Math.PI * 2, r = 41.5 + a * Math.cos(n * g + f) + b * Math.cos(2 * n * g - f) * 0.5; return (i ? "L" : "M") + (60 + r * Math.cos(g)).toFixed(1) + " " + (60 + r * Math.sin(g)).toFixed(1); }).join("") + "Z"; }).join("")]));
  const nomeDe = id => C.AGENTES.find(a => a[0] === id)[1];
  let sel = "", todos = false, olhando = false, memo = null, chave = "", conferiu = "", falouAg = false;

  /** O que cada um achou agora. Só refaz a conta quando os dados mudam ou a hora vira. */
  function olha() {
    const k = [nSalvou, hoje(), horaAgora().slice(0, 2)].join();
    if (memo && k === chave) return memo;
    C.usaCats(D.cats);
    const r = C.agentes(D, hoje(), { hora: horaAgora(), livre: C.totais(D).livre, tx: taxasHoje(), esconde: D.ui.oculto });
    memo = { r, l: C.achados(D, hoje(), r) };
    chave = k;
    conferiu = horaAgora();
    return memo;
  }
  const pede = x => x.p >= 60, acheiK = k => olha().l.find(x => x.k === k);
  let espera = 0, contou = "";
  /** A bolinha da barra de baixo. Espera a tela aparecer, para não atrasar o toque. */
  function conta() {
    clearTimeout(espera);
    espera = setTimeout(() => { // o que fica de fora do "leve" nunca pede atenção: a conta da bolinha é a mesma, e bem mais rápida
      const k = [nSalvou, hoje(), horaAgora().slice(0, 2)].join();
      if (k === contou) return;
      contou = k;
      const l = memo && k === chave ? memo.l : C.achados(D, hoje(), C.agentes(D, hoje(), { hora: horaAgora(), livre: C.totais(D).livre, tx: taxasHoje(), leve: true })), n = l.filter(pede).length;
      if (n !== agN) { agN = n; casca.forceUpdate(); }
    }, 180);
  }

  /* ---------- os desenhos ---------- */
  const pct = (v, m) => Math.max(0, Math.min(100, v / m * 100)).toFixed(1) + "%";
  function desenho(v, tom) {
    if (!v) return "";
    if (v.t === "limite") {
      const m = Math.max(v.foi, v.fim, v.lim) * 1.02, mais = v.foi > v.lim;
      return `<div class="vzA"><div class="vzL ${mais ? "mais" : v.fim > v.lim ? "vai" : ""}"><i style="width:${pct(v.foi, m)}"></i>${v.fim > v.foi ? `<em style="left:${pct(v.foi, m)};width:${pct(v.fim - v.foi, m)}"></em>` : ""}<u style="left:${pct(v.lim, m)}"></u></div><p><span>Foram <b>${R(v.foi)}</b></span><span>Limite <b>${R(v.lim)}</b></span></p></div>`;
    }
    if (v.t === "dupla") { const m = Math.max(...v.l.map(x => x[1]), 1); return `<div class="vzA vzD ${tom}">${v.l.map(([n, x], i) => `<p class="${i ? "agora" : ""}"><span>${n}</span><i><i style="width:${pct(x, m)}"></i></i><b>${R(x)}</b></p>`).join("")}</div>`; }
    if (v.t === "meta") return `<div class="vzA"><div class="vzL"><i style="width:${pct(v.foi, v.alvo)}"></i></div><p><span>Já tem <b>${R(v.foi)}</b></span><span>de <b>${R(v.alvo)}</b></span></p></div>`;
    const n = v.l.length - 1, alto = Math.max(...v.l, 1), X = i => (i / n * 300).toFixed(1), Y = x => (62 - Math.max(0, x) / alto * 56).toFixed(1), d = v.l.map((x, i) => (i ? `H${X(i)}V${Y(x)}` : `M0 ${Y(x)}`)).join("");
    return `<div class="vzA vzP"><div><svg viewBox="0 0 300 64" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="${d}V64H0z"/><path class="l" d="${d}"/></svg><s style="left:${pct(v.min, n)};top:${(Y(v.l[v.min]) / 64 * 100).toFixed(1)}%"></s></div><p><span>Hoje <b>${R(v.l[0])}</b></span><span>${curto(v.dias[1]).split(", ")[1]} <b>${R(v.l[v.min])}</b></span><span>${curto(v.dias[2]).split(", ")[1]} <b>${R(v.l[n])}</b></span></p></div>`;
  }

  /* ---------- a tela ---------- */
  const achado = (x, comNome) => `<article class="ach"><span class="ic" style="color:var(${TOM[x.tom][0]});background:var(${TOM[x.tom][1]})">${ico(IC[x.ag])}</span><div class="achT">${comNome ? `<small>${nomeDe(x.ag)}</small>` : ""}<h3>${esc(escondeR(x.t))}</h3><p>${esc(escondeR(x.d))}</p>${desenho(x.v, x.tom)}<div class="achB">${x.a.map((a, i) => `<button type="button" class="bot peq ${i ? "liso" : "leve"}" data-a="agFaz" data-id="${esc(x.k)}#${i}">${a[0]}</button>`).join("")}</div></div><button type="button" class="achX" data-a="agSome" data-id="${esc(x.k)}" aria-label="Agora não: ${esc(escondeR(x.t))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg></button></article>`;
  const lig = (k, t, d, on) => `<label class="liga"><span>${t}<small>${d}</small></span><input type="checkbox" role="switch" data-aj="${k}" ${on ? "checked" : ""}></label>`;
  const sempre = (t, d) => `<div class="liga sempre"><span>${t}<small>${d}</small></span>${ico("check")}</div>`;
  /** O que cada um faz sem a pessoa pedir. */
  function sozinho(id) {
    const a = D.avisos, m = mesHoje(), vivas = C.contasDe(D, m).concat(C.contasDe(D, somaMes(m, 1))).filter((c, i, l) => l.findIndex(x => x.id === c.id) === i);
    return {
      gastos: () => sempre("Comparar com o seu normal", "Cada categoria, até o mesmo dia dos outros meses") + sempre("Achar gasto repetido", "Mesmo nome, valor e dia") + lig("dia", "Lembrar de anotar", `Às ${a.horaD}, se nada foi anotado no dia`, a.dia) + lig("semana", "Resumo da semana", `Todo domingo, às ${a.horaG}`, a.semana),
      contas: () => (vivas.length ? `<p class="nota agNo">Ligue as que saem sozinhas do banco. No vencimento, o app anota o pagamento.</p>` + vivas.map(c => lig("auto:" + esc(c.id), esc(D.contas.find(x => x.id === c.id).nome), `${c.auto ? "Débito automático, no" : "No"} dia ${c.dia}: ${R(c.valor)}`, !!c.auto)).join("") : "") + lig("contas", "Avisar no vencimento", `Às ${a.horaR}, e no dia seguinte se faltar pagar`, a.contas) + lig("deve", "Lembrar de quem me deve", "No dia combinado e dois dias depois", a.deve),
      salario: () => lig("salAuto", "Lançar o salário", "Todo mês, com os descontos e as horas extras", D.sal.auto) + lig("extra", "Perguntar no domingo e no feriado", "Se trabalhou, marca as horas com um toque", a.extra) + lig("receber", "Avisar no dia de receber", `Às ${a.horaR}, com quanto deve cair`, a.receber) + sempre("Atualizar a tabela do INSS", "Com o salário mínimo e a inflação do ano"),
      metas: () => lig("guardar", "Lembrar de separar", `No dia do pagamento, às ${a.horaG}`, a.guardar) + sempre("Refazer o plano", "Quando cai dinheiro ou uma meta muda") + lig("datas", "Avisar das datas marcadas", "Uma semana antes e no dia", a.datas),
      compras: () => sempre("Ler o preço da tabela FIPE", "Todo mês, dos carros e motos nos desejos") + sempre("Procurar o dia em que cabe", "Com as contas, o limite e as metas de fora"),
      previsao: () => sempre("Ler os juros e a inflação", "Do Banco Central, uma vez por dia") + sempre("Olhar dia por dia", "Os próximos 60 dias, com tudo que cai e vence") + lig("mes", "Resumo do mês", "Todo dia 1º, quando o mês fecha", a.mes)
    }[id]();
  }
  const PERG = { gastos: ["Quanto gastei esta semana?", "Para onde foi meu dinheiro?", "Quanto dá para gastar hoje?", "Qual o meu maior gasto?"], contas: ["Quais contas vencem?", "Quem me deve?"], salario: ["Quando cai o salário?", "Quanto dá 3 dias a 100%?", "Quantos domingos dão mais mil reais?"], metas: ["Quanto tenho guardado?"], compras: ["Posso comprar um tênis de 300?", "Quanto gastei por impulso?"], previsao: ["Quanto vou ter no fim do mês?"] };
  const ABRE = { gastos: [["resumo", "Gráficos", "Toque em um, e os outros mudam", "ir", "graficos"], ["limite", "Limites", "Um para cada categoria", "ir", "limites"]], contas: [["recibo", "Contas fixas", "Marque o que já pagou", "ir", "contas"], ["pessoas", "Quem me deve", "Com a mensagem pronta para mandar", "ir", "deve"]], salario: [["calendario", "Horas", "Marque os dias que trabalhou", "ir", "salario"], ["recibo", "Holerite", "Confira com o papel", "ir", "holerite"]], metas: [["alvo", "Metas", "Guarde e veja o desenho aparecer", "ir", "metas"], ["plano", "Plano das metas", "Quanto separar em cada pagamento", "plano", ""]], compras: [["coracao", "Desejos", "O que quer comprar, e quando cabe", "ir", "desejos"], ["etiqueta", "Posso comprar?", "Se dá, quando dá e o que atrasa", "posso", ""]], previsao: [["sobe", "Simular o futuro", "Gastar menos, trabalhar mais, comprar", "ir", "futuro"], ["broto", "Onde guardar", "Quanto rende cada opção", "ir", "sobra"]] };
  const som = () => (podeFalar() ? `<button type="button" class="somA" data-a="agOuvir" aria-label="${falouAg && falando ? "Parar" : "Ouvir o relatório"}">${ico(falouAg && falando ? "parar" : "som")}${falouAg && falando ? "Parar" : "Ouvir"}</button>` : "");
  function corpo() {
    const { r, l } = olha();
    if (sel) {
      const [, nome, papel] = C.AGENTES.find(a => a[0] === sel), meus = l.filter(x => x.ag === sel), ps = [...PERG[sel]];
      if (sel === "metas") metasAbertas().slice(0, 2).forEach(m => ps.unshift(`Quando fica pronta ${nomeMeta(m)}?`));
      return `<div class="agCols"><section class="agE"><div class="topoG"><h2>${nome}</h2>${som()}</div><p class="nota">${papel}. Conferiu ${r[sel].olhou}.</p>${meus.length ? meus.map(x => achado(x)).join("") : `<div class="agOk"><span class="ic">${ico("check")}</span><p>${esc(escondeR(r[sel].calmo))}</p></div>`}</section>
        <div class="agD"><section><h2>Faz sozinho</h2>${sozinho(sel)}</section>
        <section><h2>Pergunte</h2><div class="fichas agF">${ps.map(p => `<button type="button" class="ficha" data-a="agPerg" data-id="${esc(p)}">${esc(p)}</button>`).join("")}</div></section>
        <section class="agV">${ABRE[sel].map(x => menu(...x)).join("")}</section></div></div>`;
    }
    const n = l.filter(pede).length, mostra = todos ? l : l.slice(0, Math.max(4, Math.min(6, n))), f = D.ui.feitos.slice(0, 6), q = D.avisos.agentes;
    return `<div class="agCols"><section class="agE"><div class="topoG"><h2>${n ? plural(n, "coisa pede", "coisas pedem") + " atenção" : "Está tudo em ordem"}</h2>${som()}</div><p class="nota">Do que mais pesa para o que menos pesa. Toque em um agente para ver só ele.</p>${mostra.length ? mostra.map(x => achado(x, true)).join("") : `<div class="agOk"><span class="ic">${ico("check")}</span><p>Nenhum agente achou nada para mostrar agora.</p></div>`}${l.length > mostra.length ? `<button type="button" class="bot leve larg" data-a="agMais">Ver mais ${l.length - mostra.length}</button>` : ""}</section>
      <div class="agD"><section><h2>Relatório no celular</h2><p class="nota">Um aviso às ${D.avisos.horaR}, só quando algum agente acha algo que pede atenção.</p><div class="segG" role="group" aria-label="Quando avisar">${[[0, "Nunca"], [1, "Toda segunda"], [7, "Todo dia"]].map(([v, t]) => `<button type="button" aria-pressed="${q === v}" data-a="agAvisa" data-id="${v}">${t}</button>`).join("")}</div></section>
      ${f.length ? `<section><h2>Já resolvido</h2>${f.map(x => `<div class="lin feitoA"><span class="ic">${ico(IC[x.ag])}</span><span>${esc(escondeR(x.t))}<small>${Maiusc(quando(x.d))}</small></span></div>`).join("")}</section>` : ""}
      <section><h2>O que eles conferiram</h2>${C.AGENTES.map(([id, nome]) => `<button type="button" class="lin feitoA" data-a="agVe" data-id="${id}"><span class="ic">${ico(IC[id])}</span><span>${nome}<small>${Maiusc(r[id].olhou)}</small></span></button>`).join("")}</section>
      <p class="nota agFim">Os agentes usam as contas do próprio app, neste aparelho. Eles não mandam os seus dados para ninguém e não têm custo.</p></div></div>`;
  }
  casca.v_agentes = function () {
    const { r, l } = olha();
    return {
      nosAgentes: true, semNumero: true, semRosa: true, temCorpo: true, corpo: corpo(), miniValor: sel ? nomeDe(sel) : "Agentes",
      agStatus: olhando ? "Conferindo os seus números…" : `Conferido hoje, às ${conferiu}`,
      agentesH: C.AGENTES.map(([id, nome], i) => {
        const n = l.filter(x => x.ag === id && pede(x)).length, on = sel === id;
        return { nome, on, n: String(n), tem: n > 0, fala: `${nome}: ${n ? plural(n, "coisa para ver", "coisas para ver") : "tudo certo"}`, vai: () => { toque(); sel = on ? "" : id; cala(); desenha(); }, forca: !sel || on ? 1 : 0.5, anel: on ? "#ffffff" : "var(--hl)", miolo: on ? "#ffffff" : "var(--hp)", traco: on ? "#0f1a2e" : "#ffffff", renda: RENDAS[id], ico: ico(IC[id]), gira: "agG" + (olhando ? " olhando" : ""), anima: "rola", espera: i * 0.05 + "s" };
      })
    };
  };

  /* ---------- os botões ---------- */
  const foto = () => JSON.stringify([D.gastos, D.receb, D.metas, D.deve, D.sal.meses, D.ui.naoExtra]);
  /** O que escrever em "Já resolvido", para o que se resolve em um toque. */
  const feito = (x, a, id) => ({ pagar: () => `${acha(D.contas, id.split("@")[0]).nome}: marcada como paga`, trabalhei: () => `Horas de ${diaMes(id)} marcadas a 100%`, naoTrabalhei: () => `Sem hora extra em ${diaMes(id)}`, guardei: () => x.t.replace(/^Guarde/, "Guardou"), pular: () => x.t.replace(/^Guarde/, "Pulou desta vez:"), agTira: () => `Gasto repetido tirado: ${x.t.split(" aparece ")[0]}` }[a] || (() => x.t))();
  const some = (k, dias) => { D.ui.fora = { ...Object.fromEntries(Object.entries(D.ui.fora).filter(x => x[1] > hoje())), [k]: C.somaDias(hoje(), dias) }; };
  Object.assign(A, {
    agente(id) { A.ir("agentes"); sel = id || ""; desenha(true); },
    agVe(id) { sel = id; cala(); desenha(true); },
    agFaz(s) {
      const i = s.lastIndexOf("#"), x = acheiK(s.slice(0, i));
      if (!x) return desenha();
      const [, a, id] = x.a[+s.slice(i + 1)], v = id === undefined ? "" : id, antes = foto(), t = feito(x, a, v);
      if (a === "agCerto") { some(x.k, 400); feitoPor(x.ag, "Conferido: " + x.t); salvar(); desenha(); return avisa("Certo. Não falo mais disso."); }
      A[a](v);
      if (foto() !== antes) { feitoPor(x.ag, t); salvar(); desenha(); }
    },
    agSome(k) { const antes = JSON.stringify(D.ui.fora); some(k, 7); toque(); salvar(); desenha(); avisa("Volta em 7 dias, se ainda valer", [["Desfazer", () => { D.ui.fora = JSON.parse(antes); salvar(); desenha(); }]]); },
    agTira(id) { const g = acha(D.gastos, id); if (g) { toque(); muda(() => tiraGasto(id), `Gasto repetido tirado: ${g.nome}, ${R(g.valor)}`); } },
    agCat(c) { A.ir("graficos"); A.gTira("cat"); A.gCat(c); },
    agPerg(q) { entende(q); },
    agMais() { todos = true; desenha(); },
    agAvisa(v) { D.avisos.agentes = +v; agPronto = C.avisosDosAgentes(D, hoje()); salvar(); desenha(); if (+v && nat && !podeAvisar()) nat.pedirAvisos(); avisa(+v === 1 ? "O relatório chega toda segunda" : +v ? "O relatório chega todo dia" : "Sem o aviso dos agentes"); },
    agOuvir() {
      if (falouAg && falando) { cala(); falouAg = false; return desenha(); }
      const { r, l } = olha(), meus = sel ? l.filter(x => x.ag === sel) : l.filter(pede), mostra = (meus.length ? meus : l).slice(0, 4), ini = sel ? `Agente ${nomeDe(sel)}. ` : meus.length ? `${plural(meus.length, "coisa pede", "coisas pedem")} atenção. ` : "Está tudo em ordem. ";
      falouAg = true;
      diz(escondeR(ini + (mostra.length ? mostra.map(x => `${x.t.replace(/[^?]$/, "$&.")} ${x.d}`).join(" ") : sel ? r[sel].calmo : "")));
      desenha();
    },
    /** Confere tudo de novo: lê o que vem de fora e refaz as contas. */
    agConfere() {
      if (olhando) return;
      olhando = true; toque(); casca.forceUpdate();
      const pausa = new Promise(ok => setTimeout(ok, 1500)), fora = Promise.race([Promise.resolve(lerMercado()).then(fipeDoMes).catch(() => {}), new Promise(ok => setTimeout(ok, 6000))]);
      Promise.all([pausa, fora]).then(() => { olhando = false; memo = null; if (tela === "agentes" && !F) desenha(); else casca.forceUpdate(); const n = olha().l.filter(pede).length; avisa(n ? `Conferi de novo: ${plural(n, "coisa pede", "coisas pedem")} atenção` : "Conferi de novo: está tudo em ordem"); });
    }
  });
  const ir = A.ir;
  A.ir = id => { if (id === "agentes" && tela === "agentes") sel = ""; if (id !== "agentes") { sel = ""; todos = false; } return ir.call(A, id); };
  return { conta, olha, volta() { if (!sel) return false; sel = ""; cala(); desenha(true); return true; } };
})();
Agentes.conta();
