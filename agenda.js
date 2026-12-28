"use strict";
/* Só do PC: o mês inteiro em um calendário grande. Cada dia mostra o que entrou, o que saiu e o que vem.
   Arrastar muda o dia. Dá para arrastar também os gastos de sempre e as horas extras para dentro de um dia. */
(() => {
  NOMES_T.agenda = "Calendário";
  DENTRO.push("agenda");
  const podeArrastar = { saiu: 1, entrou: 1, cai: 1, vence: 1, volta: 1, data: 1 }, NOME = { saiu: "Saiu", entrou: "Entrou", cai: "Vai entrar", vence: "Vence", guarda: "Guardar", volta: "Devolvem", data: "" };
  const abreDe = x => ({ saiu: ["editGasto", x.id], entrou: ["editReceb", x.id], cai: ["editReceb", x.id], vence: ["editConta", String(x.id).split("@")[0]], guarda: ["verMeta", x.id], volta: ["editDeve", x.id], data: ["editData", x.id] })[x.t] || ["", ""];
  const nomeX = x => (x.t === "guarda" ? nomeMeta(acha(D.metas, x.id) || { nome: x.nome }) : x.nome.replace(/ \(restante\)$/, ""));
  const livreEm = d => { const n = dn(d); if (n < 0 || n > DIASG) return null; const p = casca.painel().l[n]; return p ? p[1] : null; };
  function chip(x) {
    const [a, id] = abreDe(x), v = x.t === "data" && !x.v ? "" : num(x.v);
    return `<button type="button" class="chip ${x.t}${x.tarde ? " tarde" : ""}" ${podeArrastar[x.t] ? 'draggable="true"' : ""} data-k="${x.t}|${esc(x.id)}" data-a="${a}" data-id="${esc(id)}" title="${esc([NOME[x.t], nomeX(x), v && R(x.v)].filter(Boolean).join(": "))}"><span>${esc(nomeX(x))}</span>${v ? `<b>${v}</b>` : ""}</button>`;
  }
  const num = v => (D.ui.oculto ? "••" : Math.round(v).toLocaleString("pt-BR"));
  function tela1() {
    const m = mesC, x = C.diaADia(D, m, hoje()), fer = C.feriados(+m.slice(0, 4)), ini = C.somaDias(m + "-01", -dataDe(m + "-01").getDay()), semanas = Math.ceil((dataDe(m + "-01").getDay() + C.ultimoDia(m)) / 7), horas = (D.sal.meses[m] || {}).dias || {}, folga = d => D.datas.find(z => z.ate && C.noPeriodo(z, d));
    const cel = i => {
      const d = C.somaDias(ini, i);
      if (!d.startsWith(m)) return `<div class="fora" aria-hidden="true"></div>`;
      const l = (x[d] || { l: [] }).l, n = +d.slice(8), h = horas[d.slice(8)], cabe = l.length > 3 ? 2 : 3, liv = livreEm(d);
      return `<div class="diaA ${d === hoje() ? "hoje" : ""} ${d === diaC ? "on" : ""} ${d < hoje() ? "foi" : ""} ${folga(d) ? "folga" : ""}" data-dia="${d}"><button type="button" class="ndia" data-a="diaC" data-id="${d}" aria-label="${diaMes(d)}" aria-pressed="${d === diaC}"><b class="${dataDe(d).getDay() === 0 || fer[d] ? "verm" : ""}">${n}</b><small>${fer[d] ? esc(fer[d]) : folga(d) ? esc(folga(d).nome) : ""}</small>${h ? `<i title="Horas extras">${h.t}%</i>` : ""}</button>${l.slice(0, cabe).map(chip).join("")}${l.length > cabe ? `<button type="button" class="maisA" data-a="diaC" data-id="${d}">mais ${l.length - cabe}</button>` : ""}${liv != null ? `<span class="livreA ${liv < 0 ? "menos-v" : ""}" title="Quanto deve ter livre no fim deste dia">${num(liv)}</span>` : ""}</div>`;
    };
    const y = x[diaC] || { l: [] }, rep = C.repetidos(D, hoje()).slice(0, 5), tot = (f, t) => soma(Object.keys(x).filter(d => d.startsWith(m)), d => f.reduce((s, k) => s + x[d][k], 0)), entra = tot(["entrou", "cai", "volta"]), sai = tot(["saiu", "vence"]);
    return `<div class="agendaT"><div class="mesA"><div class="semA" aria-hidden="true">${DIAS.map(d => `<span>${d.slice(0, 3)}</span>`).join("")}</div><div class="gradeA">${Array.from({ length: semanas * 7 }, (_, i) => cel(i)).join("")}</div>
      <p class="nota">Arraste para outro dia para mudar a data. O número no canto é quanto você deve ter livre no fim do dia.</p></div>
      <aside class="ladoA"><section><h2>${diaC === hoje() ? "Hoje" : diaMes(diaC)}</h2><p class="nota">${Maiusc(DIAS[dataDe(diaC).getDay()])}${fer[diaC] ? ", " + esc(fer[diaC]) : ""}${livreEm(diaC) != null ? `. Livre no fim do dia: ${R(livreEm(diaC))}` : ""}</p>
        ${y.l.length ? y.l.map(z => { const [a, id] = abreDe(z); return `<button type="button" class="linA" data-k="${z.t}|${esc(z.id)}" data-a="${a}" data-id="${esc(id)}"><span><b>${esc(nomeX(z))}</b><small>${NOME[z.t] || "Data marcada"}</small></span>${z.v ? `<b class="${/^(entrou|cai|volta)$/.test(z.t) ? "mais-v" : ""}">${R(z.v)}</b>` : ""}</button>`; }).join("") : '<p class="nada">Nada neste dia.</p>'}
        <div class="botA"><button type="button" class="bot leve peq" data-a="diaGasto">${ico("mais")}Gasto</button><button type="button" class="bot leve peq" data-a="diaEntrada">${ico("mais")}Entrada</button></div></section>
        <section><h2>Arraste para um dia</h2><div class="molde">${rep.map((r, i) => `<button type="button" class="chip saiu" draggable="true" data-k="molde|${i}" data-a="moldeHoje" data-id="${i}" title="Arraste para um dia. Se clicar, entra no dia escolhido"><span>${esc(r.nome)}</span><b>${num(r.valor)}</b></button>`).join("")}${D.sal.bruto ? [100, 70].map(t => `<button type="button" class="chip hora" draggable="true" data-k="hora|${t}" data-a="horaHoje" data-id="${t}"><span>Trabalhei</span><b>${t}%</b></button>`).join("") : ""}</div></section>
        <section class="somaA"><p><span>Entra em ${mesDe(m)}</span><b>${R(cent(entra))}</b></p><p><span>Sai em ${mesDe(m)}</span><b>${R(cent(sai))}</b></p></section></aside></div>`;
  }
  casca.v_agenda = () => {
    const x = casca.calendario();
    return { v: x.v, rotulo: x.rotulo, resumo: x.resumo, mesCurto: x.mesCurto, mesAntes: x.mesAntes, mesDepois: x.mesDepois, temCorpo: true, corpo: tela1() };
  };
  const molde = (i, d) => { const r = C.repetidos(D, hoje())[+i]; if (r) anotar({ nome: r.nome, valor: r.valor, data: d, cat: r.cat }, `${r.nome}, ${R(r.valor)}, em ${diaMes(d)}`); };
  const hora = (t, d) => marcaExtra({ data: d, t: +t });
  const ir0 = A.ir;
  Object.assign(A, {
    /* no PC, todo caminho para o calendário leva ao grande */
    agenda() { mesC = mesHoje(); diaC = hoje(); ir0("agenda"); }, ir(id) { if (id === "calendario") A.agenda(); else ir0(id); },
    diaGasto() { fNovo({ tipo: "gasto", data: diaC }); }, diaEntrada() { fNovo({ tipo: "receb", data: diaC, caiu: diaC <= hoje() }); },
    moldeHoje(i) { molde(i, diaC); }, horaHoje(t) { hora(t, diaC); }
  });
  /** Solta alguma coisa em um dia. */
  function solta(k, d) {
    const i = k.indexOf("|"), t = k.slice(0, i), id = k.slice(i + 1), em = diaMes(d), futuro = d > hoje();
    diaC = d;
    if (t === "molde") return molde(id, d);
    if (t === "hora") return hora(id, d);
    if (t === "saiu") { const g = acha(D.gastos, id); if (!g || g.data === d) return; if (futuro) return avisa("Esse dia ainda não chegou. Um gasto já feito fica em um dia que passou."); return muda(() => { g.data = d; }, `${g.nome} em ${em}`); }
    if (t === "entrou" || t === "cai") { const r = acha(D.receb, id); if (!r || r.data === d) return; if (r.real != null && futuro) return avisa("Esse dinheiro já caiu, então não dá para pôr em um dia que não chegou"); return muda(() => { r.data = d; }, `${r.nome} em ${em}`); }
    if (t === "volta") { const x = acha(D.deve, id); if (x) muda(() => { x.volta = d; }, `${x.nome} devolve em ${em}`); return; }
    if (t === "data") { const x = acha(D.datas, id); if (!x || x.data === d) return; const n = diasEntre(x.data, d); return muda(() => { if (x.ate) x.ate = C.somaDias(x.ate, n); x.data = d; }, `${x.nome} em ${em}`); }
    if (t === "vence") {
      const c = acha(D.contas, id.split("@")[0]), n = +d.slice(8);
      if (!c || c.dia === n) return;
      return folha({ titulo: `${c.nome} vence dia ${n}?`, ok: `Mudar para o dia ${n}`, corpo: `<p class="nota" style="font-size:15px">Hoje vence no dia ${c.dia}. A mudança vale para todos os meses.</p>`, acao: () => { muda(() => { c.dia = n; }, `${c.nome} vence no dia ${n}, todo mês`); } });
    }
  }
  let leva = "";
  document.addEventListener("dragstart", e => { const b = e.target.closest && e.target.closest(".agendaT [data-k][draggable]"); if (!b) return; leva = b.dataset.k; e.dataTransfer.setData("text/plain", b.textContent); e.dataTransfer.effectAllowed = "copyMove"; b.classList.add("indo"); document.body.classList.add("arrasta"); });
  const alvo = e => (leva ? e.target.closest && e.target.closest(".diaA") : null), limpa = () => $$(".diaA.cai").forEach(x => x.classList.remove("cai"));
  document.addEventListener("dragover", e => { const d = alvo(e); if (!leva) return; limpa(); if (d) { e.preventDefault(); d.classList.add("cai"); } });
  document.addEventListener("drop", e => { const d = alvo(e), k = leva; if (!d) return; e.preventDefault(); leva = ""; limpa(); document.body.classList.remove("arrasta"); solta(k, d.dataset.dia); if (!F) desenha(); });
  document.addEventListener("dragend", () => { leva = ""; limpa(); document.body.classList.remove("arrasta"); $$(".indo").forEach(x => x.classList.remove("indo")); });
  document.addEventListener("dblclick", e => { const d = e.target.closest(".diaA"); if (d && !e.target.closest(".chip")) { diaC = d.dataset.dia; desenha(); fNovo({ tipo: diaC > hoje() ? "receb" : "gasto", data: diaC }); } });
  document.addEventListener("click", e => { const d = e.target.classList && e.target.classList.contains("diaA") ? e.target : null; if (d && d.dataset.dia !== diaC) { diaC = d.dataset.dia; desenha(); } });
})();
