"use strict";
/* Só do PC: o que aproveita a tela grande e o teclado.
   Tabela (procurar, ordenar, mudar vários de uma vez), O ano (mês a mês, por categoria), Últimos gastos no Painel,
   resumo em PDF e as teclas de atalho. Carrega depois de app.js e usa as funções dele. */
(() => {
  const semacento = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const num0 = v => (D.ui.oculto ? "••••" : (v < 0 ? "−" : "") + Math.abs(Math.round(v)).toLocaleString("pt-BR"));
  const doMes = (l, m) => l.filter(x => x.data.startsWith(m));
  Object.assign(NOMES_T, { ano: "O ano", tabela: "Tabela" });
  DENTRO.push("ano", "tabela");

  /* ---------- o ano ---------- */
  let anoV = +hoje().slice(0, 4);
  function contaAno() {
    const agora = mesHoje(), M = Array.from({ length: 12 }, (_, i) => `${anoV}-${String(i + 1).padStart(2, "0")}`), tinha = new Map(C.evolucao(D, hoje(), 60).map(x => [x.m, x.v]));
    const meses = M.map(m => {
      const g = doMes(D.gastos, m), r = doMes(D.receb, m), cat = {};
      g.forEach(x => { cat[x.cat] = cent((cat[x.cat] || 0) + x.valor); });
      return { m, cat, saiu: soma(g, x => x.valor), entrou: soma(r.filter(x => x.real != null), x => x.real), falta: soma(r.filter(x => x.real == null), x => x.prev), tinha: tinha.get(m), depois: m > agora };
    });
    const i0 = Math.min(6, Math.max(0, meses.findIndex(x => x.entrou || x.saiu || x.falta || x.tinha))); // o ano em que tudo começou não mostra os meses vazios de antes
    meses.splice(0, i0);
    const cats = CATEGORIAS.map(c => ({ c, t: soma(meses, x => x.cat[c] || 0) })).filter(x => x.t).sort((a, b) => b.t - a.t), entrou = soma(meses, x => x.entrou), saiu = soma(meses, x => x.saiu);
    return { meses, cats, entrou, saiu, falta: soma(meses, x => x.falta), n: meses.filter(x => !x.depois && (x.saiu || x.entrou)).length };
  }
  function telaAno({ meses, cats, entrou, saiu, falta, n }) {
    if (!entrou && !saiu && !meses.some(x => x.falta)) return `<div class="vazio"><b>Nada anotado em ${anoV}</b><p>Mude o ano nas setas, lá em cima.</p></div>`;
    const teto = Math.max(1, ...meses.map(x => Math.max(x.entrou + x.falta, x.saiu))), forte = Math.max(1, ...cats.flatMap(x => meses.map(y => y.cat[x.c] || 0))), agora = mesHoje();
    const cel = (x, v, id, extra = "") => `<td class="${x.m === agora ? "agora" : ""}" ${extra}>${v ? `<button type="button" data-a="anoVai" data-id="${x.m}@${id}">${num0(v)}</button>` : '<i aria-hidden="true">–</i>'}</td>`;
    const linhaA = (nome, f, tot, id, cls = "") => `<tr class="${cls}"><th scope="row">${nome}</th>${meses.map(x => cel(x, f(x), id)).join("")}<td class="tot">${num0(tot)}</td><td class="tot med">${n ? num0(tot / n) : "–"}</td></tr>`;
    return `<div class="topoano"><p class="legenda"><span><i class="q1"></i>Entrou</span><span><i class="q2"></i>Saiu</span>${meses.some(x => x.falta) ? '<span><i class="q3"></i>Previsto</span>' : ""}</p><p class="nota">Clique em um valor para ver o que tem dentro.</p></div>
      <div class="rolax"><table class="anual" style="min-width:${148 + 66 * (meses.length + 2)}px"><thead><tr class="barrasA"><td></td>${meses.map(x => `<td><div aria-hidden="true"><span>${x.falta ? `<i class="q3" style="height:${x.falta / teto * 100}px"></i>` : ""}<i class="q1" style="height:${x.entrou / teto * 100}px"></i></span><i class="q2" style="height:${x.saiu / teto * 100}px"></i></div></td>`).join("")}<td></td><td></td></tr>
      <tr><th></th>${meses.map(x => `<th scope="col" class="${x.m === agora ? "agora" : ""}">${mesDe(x.m).slice(0, 3)}</th>`).join("")}<th scope="col">Total</th><th scope="col">Por mês</th></tr></thead><tbody>
      ${linhaA("Entrou", x => x.entrou, entrou, "entrou", "forte")}
      ${falta ? `<tr class="tinha vai"><th scope="row">Ainda vai entrar</th>${meses.map(x => cel(x, x.falta, "entrou")).join("")}<td>${num0(falta)}</td><td></td></tr>` : ""}
      ${cats.map(({ c, t }) => `<tr><th scope="row">${icCat(c)}${c}</th>${meses.map(x => cel(x, x.cat[c], c, x.cat[c] ? `style="--q:${Math.round(6 + 26 * x.cat[c] / forte)}%"` : "")).join("")}<td class="tot">${num0(t)}</td><td class="tot med">${n ? num0(t / n) : "–"}</td></tr>`).join("")}
      ${linhaA("Saiu", x => x.saiu, saiu, "saiu", "forte")}
      <tr class="forte saldo"><th scope="row">Sobrou</th>${meses.map(x => { const v = cent(x.entrou - x.saiu); return `<td class="${x.m === agora ? "agora" : ""} ${v < 0 ? "menos-v" : ""}">${x.entrou || x.saiu ? num0(v) : '<i aria-hidden="true">–</i>'}</td>`; }).join("")}<td class="tot">${num0(entrou - saiu)}</td><td class="tot med">${n ? num0((entrou - saiu) / n) : "–"}</td></tr>
      ${meses.some(x => x.tinha) ? `<tr class="tinha"><th scope="row">Tinha no fim</th>${meses.map(x => `<td class="${x.m === agora ? "agora" : ""}">${x.tinha != null && !x.depois ? num0(x.tinha) : '<i aria-hidden="true">–</i>'}</td>`).join("")}<td></td><td></td></tr>` : ""}</tbody></table></div>
      <p class="nota">Valores em reais, sem os centavos. "Tinha no fim" soma o livre e o guardado.</p>`;
  }
  casca.v_ano = () => {
    const x = contaAno(), v = cent(x.entrou - x.saiu);
    return { v, rotulo: `${v < 0 ? "Saiu a mais" : "Sobrou"} em ${anoV}`, resumo: x.entrou || x.saiu ? `Entraram ${R(x.entrou)} e saíram ${R(x.saiu)}` : x.falta ? `Previsto: vão entrar ${R(x.falta)}` : "Nada anotado neste ano", mesCurto: String(anoV), mesAntes: () => { anoV--; desenha(); }, mesDepois: () => { anoV++; desenha(); }, temCorpo: true, corpo: telaAno(x) };
  };
  A.arrumaVer = () => abreTabela({ tipo: "arrumar", per: "tudo" });
  A.anoVai = k => { const [m, q] = k.split("@"); abreTabela({ per: m, tipo: q === "entrou" ? "entradas" : "gastos", cat: CATEGORIAS.includes(q) ? q : "" }); };

  /* ---------- a tabela ---------- */
  const PADRAO = () => ({ q: "", per: mesHoje(), tipo: "tudo", cat: "", ord: "data", desc: true, n: 200 });
  let T = PADRAO(), sel = new Set(), ultimo = null, escrevendo = false;
  const linhas = () => [...D.gastos.map(g => ({ id: g.id, g, data: g.data, nome: g.nome, cat: g.cat, v: -g.valor, foi: true })), ...D.receb.map(r => ({ id: r.id, r, data: r.data, nome: r.nome, cat: "Entrada", v: r.real != null ? r.real : r.prev, foi: r.real != null }))];
  /** O que vale uma olhada: gasto em Outros, lançamento que parece repetido e recebimento atrasado. */
  let olhar = new Map(), olharDe = "";
  function paraArrumar() {
    const k = JSON.stringify([D.gastos, D.receb, hoje()]);
    if (k === olharDe) return olhar;
    olharDe = k; olhar = new Map();
    const visto = new Set(), de = C.somaDias(hoje(), -60); // o que é mais velho que isso já ficou como está
    D.gastos.filter(g => g.data >= de).forEach(g => { const c = `${semacento(g.nome)}|${g.valor}|${g.data}`; if (g.valor > 0 && visto.has(c)) olhar.set(g.id, "parece repetido"); else if (g.cat === "Outros" && !g.conta) olhar.set(g.id, "está em Outros"); visto.add(c); });
    D.receb.forEach(r => { if (r.real == null && r.data < hoje()) olhar.set(r.id, "atrasado"); });
    return olhar;
  }
  function filtradas() {
    const q = semacento(T.q.trim()), n = /\d/.test(q) ? q.replace(/^r\$ ?/, "") : null;
    return linhas().filter(x => (T.per === "tudo" || x.data.startsWith(T.per)) && (T.tipo === "tudo" || (T.tipo === "arrumar" ? paraArrumar().has(x.id) : T.tipo === "entradas" ? !!x.r : !!x.g && (T.tipo === "gastos" || (T.tipo === "impulso" ? x.g.imp : x.g.conta)))) && (!T.cat || x.cat === T.cat)
      && (!q || semacento(x.nome).includes(q) || semacento(x.cat).includes(q) || (n && fmt(Math.abs(x.v)).startsWith(n))))
      .map((x, i) => [x, i]).sort(([a, i], [b, j]) => { const p = T.ord === "valor" ? Math.abs(a.v) - Math.abs(b.v) : T.ord === "data" ? (a.data < b.data ? -1 : a.data > b.data ? 1 : 0) : semacento(a[T.ord]).localeCompare(semacento(b[T.ord])); return (T.desc ? -p : p) || (T.desc ? j - i : i - j); }).map(x => x[0]);
  }
  const nomePer = p => (p === "tudo" ? "em todos os meses" : /^\d{4}$/.test(p) ? "em " + p : `em ${nomeMes(p)}`);
  casca.v_tabela = () => {
    const l = filtradas(), g = l.filter(x => x.g), r = l.filter(x => x.r && x.foi), sg = soma(g, x => -x.v), sr = soma(r, x => x.v), so = T.tipo === "entradas" ? "r" : T.tipo === "tudo" && !T.cat && !T.q ? "" : r.length && !g.length ? "r" : r.length ? "" : "g";
    return { v: so === "r" ? sr : so === "g" ? sg : cent(sr - sg), rotulo: `${so === "r" ? "Entrou" : so === "g" ? (T.cat || "Saiu") : "Entrou menos o que saiu,"} ${nomePer(T.per)}`, resumo: [g.length ? `${plural(g.length, "gasto", "gastos")}, ${R(sg)}` : "", r.length ? `${plural(r.length, "entrada", "entradas")}, ${R(sr)}` : ""].filter(Boolean).join(" e ") || "Nada com esse filtro", temCorpo: true, corpo: '<div id="mesaT"></div>' };
  };
  const opcoes = (l, atual) => l.map(([v, t]) => `<option value="${v}" ${v === atual ? "selected" : ""}>${t}</option>`).join("");
  function periodos() {
    const m = [...new Set([mesHoje(), T.per.length === 7 ? T.per : mesHoje(), ...linhas().map(x => x.data.slice(0, 7))])].sort().reverse(), a = [...new Set(m.map(x => x.slice(0, 4)))];
    return [["tudo", "Todos os meses"], ...a.map(x => [x, x + " inteiro"]), ...m.map(x => [x, Maiusc(nomeMes(x))])];
  }
  const TIPOS_T = [["tudo", "Gastos e entradas"], ["gastos", "Só gastos"], ["entradas", "Só entradas"], ["impulso", "Por impulso"], ["contas", "Contas fixas"], ["arrumar", "Para arrumar"]];
  const data2 = d => `${d.slice(8)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;
  function linhaT(x) {
    const on = sel.has(x.id), et = T.tipo === "arrumar" ? paraArrumar().get(x.id) || "" : x.g ? [x.g.conta ? "conta fixa" : "", x.g.mov ? "do banco" : "", x.g.imp ? "por impulso" : ""].filter(Boolean).join(", ") : x.foi ? "" : x.data < hoje() ? "atrasado" : "previsto";
    return `<tr data-id="${esc(x.id)}" class="${on ? "sel" : ""} ${x.foi ? "" : "previsto"}"><td class="ck"><input type="checkbox" ${on ? "checked" : ""} aria-label="Escolher ${esc(x.nome)}"></td>
      <td data-c="data" tabindex="0">${data2(x.data)}</td><td data-c="nome" tabindex="0"><b>${esc(x.nome)}</b>${et ? `<small>${et}</small>` : ""}</td>
      <td class="cat">${x.g ? `<label>${icCat(x.cat)}<select aria-label="Categoria de ${esc(x.nome)}">${opcoes(CATEGORIAS.map(c => [c, c]), x.cat)}</select></label>` : "Entrada"}</td>
      <td class="val ${x.g ? "" : "mais-v"}" data-c="valor" tabindex="0">${x.g ? "− " : "+ "}${R(Math.abs(x.v))}</td>
      <td class="ed"><button type="button" data-a="${x.g ? "editGasto" : "editReceb"}" data-id="${esc(x.id)}" aria-label="Abrir ${esc(x.nome)}" title="Abrir">${ico("dir")}</button></td></tr>`;
  }
  /** Desenha a tabela dentro da tela. A parte de cima fica como está, para não tirar o cursor de quem procura. */
  function monta(tudo) {
    const casa = $("#mesaT");
    if (!casa) { escrevendo = false; return; }
    if (escrevendo && !tudo) return; // chegou novidade do celular no meio da escrita: a linha fica, e a tabela se refaz depois
    if (tudo || !casa.firstChild) {
      casa.innerHTML = `<div class="ferr"><label class="busca">${ico("lupa")}<input type="search" id="tq" value="${esc(T.q)}" placeholder="Procurar nome, categoria ou valor" aria-label="Procurar"></label>
        <select data-t="per" aria-label="Período">${opcoes(periodos(), T.per)}</select><select data-t="tipo" aria-label="Tipo">${opcoes(TIPOS_T, T.tipo)}</select><select data-t="cat" aria-label="Categoria">${opcoes([["", "Todas as categorias"], ...CATEGORIAS.map(c => [c, c])], T.cat)}</select>
        <button type="button" class="bot leve peq" data-a="arrumaT" id="arrT" hidden></button><button type="button" class="bot leve peq" data-a="copiaTabela">${ico("copia")}Copiar para o Excel</button><button type="button" class="bot leve peq" data-a="trazer">${ico("abrir")}Trazer do banco</button><button type="button" class="bot leve peq" data-a="planilha">${ico("tabela")}Planilha completa</button></div><div class="acoes"></div><table class="lista"><thead></thead><tbody></tbody></table><div class="mais"></div>`;
    }
    const l = filtradas(), ids = new Set(l.map(x => x.id));
    [...sel].forEach(i => { if (!ids.has(i)) sel.delete(i); });
    const na = paraArrumar().size, ba = $("#arrT"); ba.hidden = !na && T.tipo !== "arrumar"; ba.setAttribute("aria-pressed", T.tipo === "arrumar"); ba.innerHTML = T.tipo === "arrumar" ? `${ico("x")}Sair do arrumar` : `${ico("info")}${na} para arrumar`;
    const s = l.filter(x => sel.has(x.id)), gs = s.filter(x => x.g), cab = (c, t, cls = "") => `<th scope="col" class="${cls}" aria-sort="${T.ord === c ? (T.desc ? "descending" : "ascending") : "none"}"><button type="button" data-o="${c}">${t}<i aria-hidden="true">${T.ord === c ? (T.desc ? "↓" : "↑") : ""}</i></button></th>`;
    $("thead", casa).innerHTML = `<tr><th class="ck"><input type="checkbox" id="ttodos" aria-label="Escolher todos" ${l.length && s.length === l.length ? "checked" : ""}></th>${cab("data", "Data")}${cab("nome", "O que foi")}${cab("cat", "Categoria")}${cab("valor", "Valor", "val")}<th></th></tr>`;
    $("#ttodos").indeterminate = s.length > 0 && s.length < l.length;
    $("tbody", casa).innerHTML = l.slice(0, T.n).map(linhaT).join("");
    $(".mais", casa).innerHTML = !l.length ? `<div class="vazio"><b>${T.tipo === "arrumar" ? "Tudo arrumado" : "Nada com esse filtro"}</b><p>${T.tipo === "arrumar" ? "Nenhum gasto em Outros, repetido ou atrasado nos últimos 60 dias." : "Mude o período ou a busca."}</p><button type="button" class="bot leve peq" data-a="limpaTabela">Limpar os filtros</button></div>` : l.length > T.n ? `<button type="button" class="bot leve larg" data-a="maisTabela">Mostrar mais ${Math.min(200, l.length - T.n)}</button>` : "";
    const a = $(".acoes", casa);
    a.classList.toggle("on", s.length > 0);
    a.innerHTML = s.length ? `<b>${plural(s.length, "escolhido", "escolhidos")}, ${R(cent(soma(s, x => x.v)))}</b>${gs.length ? `<select id="tcat" aria-label="Mudar a categoria"><option value="">Mudar categoria</option>${opcoes(CATEGORIAS.map(c => [c, c]))}</select><button type="button" class="bot leve peq" data-a="impTabela">${gs.every(x => x.g.imp || x.g.conta) && gs.some(x => x.g.imp) ? "Tirar o por impulso" : "Por impulso"}</button>` : ""}<button type="button" class="bot perigo peq" data-a="tiraTabela">${ico("lixo")}Excluir</button><button type="button" class="link" data-a="soltaTabela">Cancelar</button>` : "";
  }
  const refaz = () => { casca.agora(); };
  function abreTabela(x) { T = { ...PADRAO(), ...x }; sel.clear(); A.ir("tabela"); monta(true); }
  Object.assign(A, {
    verTabela() { abreTabela({ per: tela === "dinheiro" ? mesG : mesHoje(), tipo: tela === "dinheiro" ? "gastos" : "tudo" }); },
    arrumaT() { T = { ...PADRAO(), ...(T.tipo === "arrumar" ? {} : { tipo: "arrumar", per: "tudo" }) }; refaz(); monta(true); },
    maisTabela() { T.n += 200; monta(); }, limpaTabela() { T = { ...PADRAO(), per: "tudo" }; refaz(); monta(true); }, soltaTabela() { sel.clear(); monta(); },
    impTabela() { const l = D.gastos.filter(g => sel.has(g.id) && !g.conta), tira = l.every(g => g.imp), n = l.length; if (!n) return avisa("Conta fixa já é planejada"); muda(() => l.forEach(g => { if (tira) delete g.imp; else g.imp = true; }), tira ? `${plural(n, "gasto", "gastos")} sem a marca` : `${plural(n, "gasto marcado", "gastos marcados")} por impulso`); },
    tiraTabela() {
      const n = sel.size, ids = new Set(sel);
      folha({ titulo: n === 1 ? "Excluir este lançamento?" : `Excluir ${n} lançamentos?`, ok: "Excluir", perigo: true, corpo: '<p class="nota" style="font-size:15px">Eles saem do computador e do celular. Dá para desfazer logo depois.</p>',
        acao: () => { sel.clear(); muda(() => { D.gastos = D.gastos.filter(g => !ids.has(g.id)); D.receb = D.receb.filter(r => !ids.has(r.id)); }, plural(n, "lançamento excluído", "lançamentos excluídos")); } });
    },
    copiaTabela() {
      const l = filtradas(), t = [["Data", "O que foi", "Categoria", "Valor", "Situação"], ...l.map(x => [data2(x.data), x.nome.replace(/[\t\n]/g, " "), x.cat, (x.v < 0 ? "-" : "") + Math.abs(x.v).toFixed(2).replace(".", ","), x.g ? (x.g.imp ? "por impulso" : x.g.conta ? "conta fixa" : "") : x.foi ? "caiu" : "previsto"])].map(x => x.join("\t")).join("\n");
      navigator.clipboard.writeText(t).then(() => avisa(`${plural(l.length, "linha copiada", "linhas copiadas")}. Cole no Excel com Ctrl + V.`), () => avisa("O Chrome não deixou copiar"));
    }
  });
  window.Mesa = { abreTabela, num0, data2, semacento };
  const ehT = e => e.target.closest && e.target.closest("#mesaT");
  document.addEventListener("input", e => { if (e.target.id === "tq") { T.q = e.target.value; T.n = 200; refaz(); } });
  document.addEventListener("change", e => {
    if (!ehT(e)) return;
    const el = e.target, tr = el.closest("tbody tr");
    if (el.dataset.t) { T[el.dataset.t] = el.value; T.n = 200; refaz(); }
    else if (el.id === "ttodos") { const l = filtradas(); sel = new Set(el.checked ? l.map(x => x.id) : []); monta(); }
    else if (el.id === "tcat") { const c = el.value, l = D.gastos.filter(g => sel.has(g.id)); if (c) muda(() => l.forEach(g => { g.cat = c; }), `${plural(l.length, "gasto", "gastos")} em ${c}`); }
    else if (tr && el.matches("select")) { const g = acha(D.gastos, tr.dataset.id); const c = el.value, k = g && semacento(g.nome), outros = g ? D.gastos.filter(y => y !== g && y.cat !== c && semacento(y.nome) === k).map(y => y.id) : [];
      if (g) muda(() => { g.cat = c; }, `${g.nome} em ${c}`, outros.length ? [[`Mudar os outros ${outros.length}`, () => muda(() => D.gastos.forEach(y => { if (outros.includes(y.id)) y.cat = c; }), `${plural(outros.length + 1, "gasto", "gastos")} de ${g.nome} em ${c}`)]] : []); }
  });
  document.addEventListener("click", e => {
    if (!ehT(e)) return;
    const o = e.target.closest("[data-o]"), ck = e.target.closest("tbody .ck"), td = e.target.closest("tbody td[data-c]");
    if (o) { const c = o.dataset.o; T.desc = T.ord === c ? !T.desc : c === "data" || c === "valor"; T.ord = c; monta(); const b = $(`#mesaT [data-o="${c}"]`); if (b) b.focus(); }
    else if (ck) {
      const id = ck.parentNode.dataset.id, l = filtradas().map(x => x.id), liga1 = !sel.has(id), i = l.indexOf(id), j = e.shiftKey && ultimo ? l.indexOf(ultimo) : -1;
      (j < 0 ? [id] : l.slice(Math.min(i, j), Math.max(i, j) + 1)).forEach(x => (liga1 ? sel.add(x) : sel.delete(x)));
      ultimo = id;
      monta();
    } else if (td && !td.querySelector("input")) escreve(td);
  });
  /** Escreve na própria linha, como em uma planilha: Enter guarda, Esc desiste, Tab guarda e vai para o próximo. */
  function escreve(td) {
    if (D.ui.oculto && td.dataset.c === "valor") return avisa("Os valores estão escondidos. Clique no olho para mostrar.");
    const id = td.parentNode.dataset.id, g = acha(D.gastos, id), x = g || acha(D.receb, id), c = td.dataset.c, k = c !== "valor" ? c : g ? "valor" : x.real != null ? "real" : "prev", i = document.createElement("input");
    let fim = false;
    escrevendo = true;
    if (c === "data") i.type = "date"; else if (c === "valor") { i.dataset.din = ""; i.inputMode = "numeric"; } else i.maxLength = 60;
    i.value = c === "valor" ? fmt(x[k]) : x[k];
    i.setAttribute("aria-label", { data: "Data", nome: "O que foi", valor: "Valor" }[c]);
    td.replaceChildren(i);
    i.focus();
    if (c !== "data") i.select();
    const volta = () => { const y = $$("#mesaT tbody td[data-c]").find(z => z.parentNode.dataset.id === id && z.dataset.c === c); if (y) y.focus({ preventScroll: true }); };
    const guarda = passo => {
      if (fim) return;
      fim = true; escrevendo = false;
      const v = c === "valor" ? valor(i.value) : i.value.trim(), ruim = c === "valor" ? !v : c === "data" ? !C.ehData(v) : !v, vivo = acha(g ? D.gastos : D.receb, id);
      if (vivo && !ruim && vivo[k] !== v) muda(() => { vivo[k] = v; }, `${vivo.nome}: ${{ data: "data mudada", nome: "nome mudado", valor: "valor mudado" }[c]}`); else monta();
      if (ruim) avisa(c === "valor" ? "Digite um valor maior que zero" : c === "data" ? "Essa data não existe" : "O nome não pode ficar vazio");
      if (passo) { const l = $$("#mesaT tbody td[data-c]"), n = l.findIndex(y => y.parentNode.dataset.id === id && y.dataset.c === c) + passo; if (l[n]) escreve(l[n]); }
      else volta();
    };
    i.addEventListener("keydown", e => {
      if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); guarda(0); } else if (e.key === "Tab") { e.preventDefault(); guarda(e.shiftKey ? -1 : 1); } else if (e.key === "Escape") { e.stopPropagation(); fim = true; escrevendo = false; monta(); volta(); }
    });
    i.addEventListener("blur", e => { if (fim) return; const f = e.relatedTarget; setTimeout(() => { if (!fim) { guarda(0); if (f && f.isConnected) f.focus({ preventScroll: true }); else if (document.activeElement) document.activeElement.blur(); } }, 0); }); // clicou fora: guarda, sem atrapalhar o clique
  }
  document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches && e.target.matches("#mesaT td[data-c]")) { e.preventDefault(); escreve(e.target); } });

  /* ---------- o Painel e os botões que só o PC tem ---------- */
  const vals = casca.renderVals.bind(casca);
  casca.renderVals = () => {
    const x = vals(), l = tela !== "inicio" ? [] : D.gastos.map((g, i) => [g, i]).filter(([g]) => g.data <= hoje()).sort(([a, i], [b, j]) => (a.data < b.data ? 1 : a.data > b.data ? -1 : j - i)).slice(0, 6).map(y => y[0]);
    return { ...x, temUlt: l.length > 2, ultG: l.map(g => ({ id: g.id, icone: icCat(g.cat), nome: g.nome, quando: g.data === hoje() ? "hoje" : g.data === C.somaDias(hoje(), -1) ? "ontem" : curto(g.data), valor: R(g.valor) })), temTabela: tela === "dinheiro", temPapel: tela === "mes" };
  };
  const agora0 = casca.agora.bind(casca);
  casca.agora = () => { agora0(); monta(); };
  A.novo = () => { if (F) fecha(); fNovo({ tipo: tela === "dinheiro" && aba === "receb" ? "receb" : "gasto" }); }; // no PC, a janela com tudo junto é mais rápida que o teclado de números

  /* ---------- o resumo no papel ou em PDF ---------- */
  A.imprimir = () => {
    if (D.ui.oculto) return avisa("Os valores estão escondidos. Clique no olho para mostrar antes.");
    const m = mesDoResumo(), g = doMes(D.gastos, m).sort((a, b) => (a.data < b.data ? -1 : 1)), r = doMes(D.receb, m).filter(x => x.real != null).sort((a, b) => (a.data < b.data ? -1 : 1)), sg = soma(g, x => x.valor), sr = soma(r, x => x.real), imp = soma(g.filter(x => x.imp), x => x.valor);
    if (!g.length && !r.length) return avisa(`Nada anotado em ${mesDe(m)}`);
    const cs = CATEGORIAS.map(c => ({ c, v: soma(g.filter(x => x.cat === c), x => x.valor) })).filter(x => x.v).sort((a, b) => b.v - a.v), lin = (d, n, v, s = "") => `<tr><td>${d.slice(8)}/${d.slice(5, 7)}</td><td>${esc(n)}${s ? ` <i>${s}</i>` : ""}</td><td>${fmt(v)}</td></tr>`;
    let p = $("#papel");
    if (!p) { p = document.createElement("div"); p.id = "papel"; document.body.append(p); }
    p.innerHTML = `<header><h1>${Maiusc(nomeMes(m))}</h1><p>Meu Dinheiro, resumo do mês</p></header>
      <div class="nums">${[["Entrou", sr], ["Saiu", sg], ["Sobrou", cent(sr - sg)], ...(imp ? [["Por impulso", imp]] : [])].map(([t, v]) => `<div><span>${t}</span><b>${Rv(v)}</b></div>`).join("")}</div>
      ${cs.length ? `<h2>Para onde foi</h2><table class="pc1">${cs.map(x => `<tr><td>${x.c}</td><td><i style="width:${x.v / cs[0].v * 100}%"></i></td><td>${Math.round(x.v / sg * 100)}%</td><td>${fmt(x.v)}</td></tr>`).join("")}</table>` : ""}
      ${r.length ? `<h2>O que entrou</h2><table>${r.map(x => lin(x.data, x.nome, x.real)).join("")}</table>` : ""}
      ${g.length ? `<h2>O que saiu</h2><div class="dois"><table>${g.map(x => lin(x.data, x.nome, x.valor, x.nome === x.cat ? "" : x.cat)).join("")}</table></div>` : ""}<footer>Valores em reais. Feito em ${data2(hoje())}.</footer>`;
    const antes = document.title;
    document.title = `Resumo ${m}`; // vira o nome do PDF
    addEventListener("afterprint", () => { document.title = antes; p.remove(); }, { once: true });
    print();
  };

  /* ---------- as teclas ---------- */
  const TELAS_N = ["inicio", "dinheiro", "metas", "salario", "agentes", "agenda", "graficos", "limites", "tabela", "contas"];
  const TECLAS = [["N", "Anotar um gasto"], ["R", "Anotar um recebimento"], ["/", "Procurar, perguntar ou anotar"], ["1 a 9 e 0", "Abrir as telas do menu, na ordem"], ["T", "Abrir a tabela"], ["Ctrl + Z", "Desfazer. Ctrl + Y refaz"], ["← →", "Mês ou ano anterior e próximo"], ["E", "Esconder ou mostrar os valores"], ["Esc", "Fechar a janela ou voltar"], ["?", "Ver esta lista"]];
  A.teclas = () => folha({ titulo: "Teclas de atalho", ok: "Entendi", corpo: `<div class="teclado">${TECLAS.map(([k, t]) => `<div class="lin"><span>${t}</span><kbd>${k}</kbd></div>`).join("")}</div><p class="nota">Na Tabela, clique em um valor, nome ou data para mudar ali mesmo. Enter guarda, Esc desiste e Tab vai para o próximo. Com Shift, você escolhe várias linhas de uma vez.</p>`, acao: () => {} });
  document.addEventListener("keydown", e => {
    if (e.defaultPrevented || e.altKey || e.metaKey || F || casca.state.folha || $("#tranca, #entrada, #paleta, #menuD") || e.target.matches("input, textarea, select")) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (e.ctrlKey) return; // Ctrl + K, Z e Y ficam em rapido.js
    let f = null;
    if (k === "/") f = A.paleta;
    else if (k === "t") f = A.verTabela;
    else if (k === "n") f = A.novo;
    else if (k === "r") f = A.novoReceb;
    else if (k === "e") f = A.olho;
    else if (k === "?") f = A.teclas;
    else if (/^\d$/.test(k)) f = () => { const t = TELAS_N[(+k || 10) - 1]; if (t === "agenda") A.agenda(); else if (t === "tabela") A.verTabela(); else A.ir(t); };
    else if ((k === "ArrowLeft" || k === "ArrowRight") && !e.target.closest(".graf, [role=group], [role=slider]")) { const b = $$("#app header ~ * button, #app button").find(x => (k === "ArrowLeft" ? /^(Mês|Ano) anterior$/ : /^Próximo (mês|ano)$/).test(x.getAttribute("aria-label") || "") && x.offsetParent); f = b && (() => b.click()); }
    if (f) { e.preventDefault(); f(); }
  });
  const guia = GUIA.find(x => x[0] === "Neste computador");
  if (guia) guia[1].push(["calendario", "Calendário grande", "O mês inteiro, com o que entra e o que sai em cada dia. Arraste para mudar a data, ou arraste um gasto de sempre para dentro de um dia.", "agenda", ""],
    ["abrir", "Extrato por arquivo", "Baixe o extrato em OFX ou CSV no site do banco e solte aqui em cima da página. Você confere antes de anotar.", "trazer", ""],
    ["lupa", "Tabela", "Todos os gastos e entradas em uma lista só. Clique em um valor, nome ou data para mudar ali mesmo. Escolha várias linhas para trocar a categoria, marcar por impulso ou excluir de uma vez.", "verTabela", ""],
    ["calendario", "O ano", "O que entrou, o que saiu em cada categoria e o que sobrou, mês a mês. Clique em um valor para ver o que tem dentro.", "ir", "ano"],
    ["info", "Para arrumar", "Na Tabela, o app junta os gastos dos últimos 60 dias que ficaram em Outros, os que parecem repetidos e o que está atrasado, para você acertar de uma vez.", "arrumaVer", ""],
    ["recibo", "Resumo em PDF", "No Resumo do mês, clique em Imprimir ou salvar em PDF.", "ir", "mes"], ["conversa", "Teclas de atalho", "N anota um gasto, a barra abre a busca e os números trocam de tela. A lista toda está no teclado pequeno, embaixo do menu.", "teclas", ""]);
  casca.forceUpdate();
})();
