"use strict";
/* Só do PC: o que deixa tudo a um clique. Busca geral (Ctrl + K), desfazer e refazer (Ctrl + Z e Ctrl + Y), botão direito,
   botões rápidos do Painel, arrumar o Painel, menu recolhido, ordem das metas com o mouse e extrato do banco por arquivo. */
(() => {
  const { semacento, abreTabela, data2 } = Mesa, raiz = document.documentElement;
  const lembra = { ler: k => { try { return JSON.parse(localStorage.getItem("mdpc." + k)); } catch (e) { return null; } }, por: (k, v) => { try { localStorage.setItem("mdpc." + k, JSON.stringify(v)); } catch (e) { /* vale só agora */ } } };

  /* ---------- desfazer e refazer ---------- */
  const semUi = d => { const { ui, mercado, ...x } = d; return JSON.stringify(x); };
  let foto = semUi(D), feitos = [], voltados = [], andando = false;
  const salvar0 = salvar, muda0 = muda, desenha0 = desenha;
  salvar = () => { // toda mudança passa por aqui, até as que não mostram aviso
    salvar0();
    if (andando) return;
    const agora = semUi(D);
    const u = feitos[feitos.length - 1];
    if (u && agora === u.a && agora !== foto) { voltados.push(feitos.pop()); foto = agora; botoesT(); return; } // o Desfazer do aviso
    if (agora !== foto) { feitos.push({ a: foto, b: agora, t: "" }); if (feitos.length > 40) feitos.shift(); voltados = []; foto = agora; botoesT(); }
  };
  muda = (fn, texto, extras) => { const n = feitos[feitos.length - 1]; muda0(fn, texto, extras); const u = feitos[feitos.length - 1]; if (u && u !== n && texto) u.t = texto; };
  desenha = entrou => { desenha0(entrou); if (!andando) foto = semUi(D); }; // o que veio do celular não entra na lista daqui
  /** Tira só aquela mudança. O que mudou depois, aqui ou no celular, continua. */
  function anda(de, para, antes, depois, palavra) {
    for (let m; (m = de.pop());) {
      const base = JSON.parse(m[antes]), alvo = JSON.parse(m[depois]), novo = C.juntarDados(base, alvo, JSON.parse(semUi(D)));
      if (C.canon(novo) === C.canon(JSON.parse(semUi(D)))) continue; // já tinha sido desfeita pelo aviso
      para.push(m);
      andando = true;
      D = { ...D, ...novo };
      salvar(); desenha();
      andando = false;
      foto = semUi(D);
      botoesT();
      return avisa(m.t ? `${palavra}: ${m.t}` : palavra);
    }
    botoesT();
    avisa(palavra === "Desfeito" ? "Nada para desfazer" : "Nada para refazer");
  }
  A.desfaz = () => anda(feitos, voltados, "b", "a", "Desfeito");
  A.refaz = () => anda(voltados, feitos, "a", "b", "Refeito");

  /* ---------- a barrinha do menu ---------- */
  Object.assign(TRACOS, {
    voltaS: '<path d="M8.5 5 4.5 9l4 4M5 9h8.5a5.5 5.5 0 0 1 0 11H9"/>', vaiS: '<path d="m15.5 5 4 4-4 4M19 9h-8.500a5.500 5.500 0 0 0 0 11H15"/>', lua: '<path d="M19.500 14.200A8 8 0 0 1 9.800 4.500a8 8 0 1 0 9.700 9.700z"/>', sol: '<circle cx="12" cy="12" r="3.800"/><path d="M12 3.500v2M12 18.500v2M3.500 12h2M18.500 12h2M6 6l1.400 1.400M16.600 16.600 18 18M18 6l-1.400 1.400M7.400 16.600 6 18"/>',
    teclas: '<rect x="3.500" y="6.500" width="17" height="11.500" rx="2.500"/><path d="M7 10.200v.01M10.300 10.200v.01M13.700 10.200v.01M17 10.200v.01M8.500 14.500h7"/>', recolhe: '<rect x="4" y="5" width="16" height="14" rx="2.500"/><path d="M9.500 5v14M15.500 9.800 13.300 12l2.200 2.200"/>', arruma: '<path d="M4.500 5h6.500v8H4.500zM13.500 5h6v5h-6zM13.500 12.500h6V19h-6zM4.500 15.500H11V19H4.500z"/>'
  });
  const barraT = document.createElement("div");
  barraT.id = "barraT";
  const botoesT = () => {
    const l = [["desfaz", "voltaS", "Desfazer (Ctrl + Z)", !feitos.length], ["refaz", "vaiS", "Refazer (Ctrl + Y)", !voltados.length], ["viraTema", raiz.dataset.tema === "escuro" ? "sol" : "lua", raiz.dataset.tema === "escuro" ? "Modo claro" : "Modo escuro"], ["teclas", "teclas", "Teclas de atalho (?)"], ["recolhe", "recolhe", raiz.classList.contains("fino") ? "Abrir o menu" : "Recolher o menu"]];
    const h = l.map(([a, i, t, off]) => `<button type="button" data-a="${a}" title="${t}" aria-label="${t}" ${off ? "disabled" : ""}>${ico(i)}</button>`).join("");
    if (barraT.innerHTML !== h) barraT.innerHTML = h;
  };
  A.viraTema = () => { A.tema(raiz.dataset.tema === "escuro" ? "claro" : "escuro"); botoesT(); };
  const fino = on => { raiz.classList.toggle("fino", on); lembra.por("fino", on); botoesT(); };
  A.recolhe = () => { fino(!raiz.classList.contains("fino")); desenha(); };
  if (lembra.ler("fino")) raiz.classList.add("fino");

  /* ---------- botões rápidos do Painel ---------- */
  const RAPIDOS = [["novo", "", "mais", "Gasto"], ["novoReceb", "", "nota", "Entrada"], ["posso", "", "etiqueta", "Posso comprar?"], ["separar", "", "cofre", "Separar"], ["emprestei", "", "pessoas", "Emprestei"], ["rachar", "", "balanca", "Rachar a conta"], ["simular", "", "sobe", "Simular extras"], ["arruma", "", "arruma", "Arrumar"]];
  const rap = document.createElement("div");
  rap.id = "rapidos";
  rap.setAttribute("role", "group");
  rap.setAttribute("aria-label", "Botões rápidos");
  rap.innerHTML = RAPIDOS.map(([a, id, i, t]) => `<button type="button" data-a="${a}" ${id ? `data-id="${id}"` : ""}>${ico(i)}<span>${t}</span></button>`).join("");
  document.body.append(rap);

  /* ---------- arrumar o Painel ---------- */
  const PECAS = { col1: [["periodo", "Entra, sai e menor saldo", '[aria-label="Resumo do período"]'], ["hoje", "Quanto dá para gastar hoje", '[aria-label="Quanto dá para gastar hoje"]'], ["pergunta", "Pergunte ou anote", 'div:has(> [data-a="perguntar"])'], ["metas", "Metas", '[aria-label="Metas"]']], col2: [["simular", "E se eu…", '[aria-label="Simular"]'], ["onde", "Onde está", '[aria-label="Onde está o dinheiro"]'], ["ult", "Últimos gastos", '[aria-label="Últimos gastos"]'], ["dica", "Dica para você", '[aria-label="Dicas"]']] };
  const estilo = document.createElement("style");
  document.head.append(estilo);
  const arrumado = () => { const x = lembra.ler("painel") || {}; return Object.fromEntries(Object.entries(PECAS).map(([c, l]) => { const o = ((x[c] || {}).ordem || []).filter(k => l.some(p => p[0] === k)); return [c, { ordem: [...o, ...l.map(p => p[0]).filter(k => !o.includes(k))], fora: (x[c] || {}).fora || [] }]; })); };
  const veste = () => { const x = arrumado(); estilo.textContent = `@media (min-width:900px){${Object.entries(PECAS).map(([c, l]) => l.map(([k, , s]) => `.pc .${c} > ${s}{order:${x[c].ordem.indexOf(k) + 1}${x[c].fora.includes(k) ? ";display:none!important" : ""}}`).join("")).join("")}}`; };
  veste();
  A.arruma = () => {
    if (tela !== "inicio") A.ir("inicio");
    const lista = () => { const x = arrumado(); return Object.entries(PECAS).map(([c, l]) => `<h3 class="tit">${c === "col1" ? "Lado esquerdo" : "Lado direito"}</h3>${x[c].ordem.map((k, i) => `<div class="pecaA"><label class="liga"><span>${l.find(p => p[0] === k)[1]}</span><input type="checkbox" role="switch" data-peca="${c}|${k}" ${x[c].fora.includes(k) ? "" : "checked"}></label><button type="button" data-f="sobe" data-v="${c}|${k}" aria-label="Subir" ${i ? "" : "disabled"}>${ico("cima")}</button><button type="button" data-f="desce" data-v="${c}|${k}" aria-label="Descer" ${i < l.length - 1 ? "" : "disabled"}>${ico("baixo")}</button></div>`).join("")}`).join(""); };
    const mexe = f => { const x = arrumado(); f(x); lembra.por("painel", x); veste(); $("#pecas").innerHTML = lista(); };
    const passo = (v, n) => mexe(x => { const [c, k] = v.split("|"), o = x[c].ordem, i = o.indexOf(k); o.splice(i, 1); o.splice(i + n, 0, k); });
    folha({ titulo: "Arrumar o Painel", ok: "Pronto", corpo: `<div id="pecas">${lista()}</div><button type="button" class="link" data-f="padrao">Voltar ao de antes</button><p class="nota">Vale só neste computador.</p>`,
      cliques: { sobe: v => passo(v, -1), desce: v => passo(v, 1), padrao: () => { lembra.por("painel", {}); veste(); $("#pecas").innerHTML = lista(); } }, acao: () => {} });
    $("#pecas").onchange = e => { const p = e.target.dataset.peca; if (p) mexe(x => { const [c, k] = p.split("|"); x[c].fora = e.target.checked ? x[c].fora.filter(y => y !== k) : [...x[c].fora, k]; }); };
  };

  /* ---------- a busca geral ---------- */
  const TELAS_P = [["inicio", "Painel"], ["dinheiro", "Extrato"], ["metas", "Metas"], ["salario", "Horas"], ["agentes", "Agentes"], ["agenda", "Calendário"], ["graficos", "Gráficos"], ["precos", "Preços e juros"], ["limites", "Limites"], ["futuro", "Simular o futuro"], ["desejos", "Desejos"], ["mes", "Resumo do mês"], ["ano", "O ano"], ["tabela", "Tabela"], ["contas", "Contas fixas"], ["datas", "Datas e folga"], ["deve", "Quem me deve"], ["holerite", "Holerite"], ["direitos", "13º, férias e FGTS"], ["sobra", "Onde guardar"], ["habitos", "Guardar todo mês"], ["vista", "À vista ou parcelado"], ["casa", "Simular a casa"], ["guia", "Como usar"], ["ajustes", "Ajustes"]];
  const ACOES = [["mais", "Anotar gasto", "novo"], ["nota", "Anotar recebimento", "novoReceb"], ["recibo", "Nova conta fixa", "novaConta"], ["alvo", "Criar meta", "novaMeta"], ["contagem", "Marcar uma data", "novaData"], ["pessoas", "Emprestei para alguém", "emprestei"], ["resumo", "Anotar vários de uma vez", "varios"], ["balanca", "Rachar a conta", "rachar"], ["coracao", "Pôr um desejo", "novoDesejo"], ["etiqueta", "Nova categoria", "novaCat"], ["info", "Ver o que falta arrumar", "arrumaVer"], ["cofre", "Separar para as metas", "separar"], ["etiqueta", "Posso comprar?", "posso"], ["sobe", "Simular extras", "simular"], ["degraus", "Quantos dias trabalhar", "ganhar"], ["limite", "Limite do mês", "limite"], ["semana", "Resumo da semana", "semana"], ["tabela", "Baixar a planilha do Excel", "planilha"], ["abrir", "Trazer o extrato do banco por arquivo", "trazer"], ["recibo", "Imprimir o resumo do mês", "imprimir"], ["copia", "Salvar cópia de segurança", "exportar"], ["olho", "Esconder ou mostrar os valores", "olho"], ["lua", "Trocar entre claro e escuro", "viraTema"], ["arruma", "Arrumar o Painel", "arruma"], ["voltaS", "Desfazer a última mudança", "desfaz"], ["conversa", "Pedir uma dica ao Claude", "claude"], ["teclas", "Teclas de atalho", "teclas"]];
  let pal = null;
  function achados(q) {
    const s = semacento(q.trim()), ps = s.split(/\s+/).filter(Boolean), bate = t => { const x = semacento(t); return ps.every(p => x.includes(p)); }, l = [];
    const vaiPara = id => () => (id === "tabela" ? A.verTabela() : id === "agenda" ? A.agenda() : A.ir(id));
    if (s) {
      const f = C.lerGasto(q, hoje()), pergunta = C.ehPergunta(q);
      if (pergunta) l.push({ g: "Resposta", i: "conversa", t: `Perguntar: ${q}`, f: () => entende(q) });
      else if (f.valor && /[a-z]/.test(s)) l.push({ g: "Anotar", i: "mais", t: `Anotar: ${f.nome || q}`, d: R(f.valor), f: () => entende(q) });
    }
    ACOES.filter(x => !s || bate(x[1])).slice(0, s ? 6 : 5).forEach(([i, t, a]) => l.push({ g: "Fazer", i, t, f: () => A[a]() }));
    TELAS_P.filter(x => !s || bate(x[1])).slice(0, s ? 5 : 6).forEach(([id, t]) => l.push({ g: "Abrir", i: "dir", t, f: vaiPara(id) }));
    if (s) {
      D.metas.filter(m => !m.feita && bate(nomeMeta(m))).slice(0, 3).forEach(m => l.push({ g: "Metas", i: "alvo", t: nomeMeta(m), d: R(m.guardado), f: () => A.verMeta(m.id) }));
      const lan = [...D.gastos.map(g => ({ g, d: g.data, t: g.nome, v: g.valor })), ...D.receb.map(r => ({ r, d: r.data, t: r.nome, v: r.real != null ? r.real : r.prev }))].filter(x => bate(x.t) || (/^\d/.test(s) && fmt(x.v).startsWith(s))).sort((a, b) => (a.d < b.d ? 1 : -1));
      lan.slice(0, 5).forEach(x => l.push({ g: "Lançamentos", i: x.g ? COR[x.g.cat][0] : "nota", t: x.t, d: `${data2(x.d)}, ${R(x.v)}`, f: () => (x.g ? A.editGasto(x.g.id) : A.editReceb(x.r.id)) }));
      if (lan.length > 5) l.push({ g: "Lançamentos", i: "lupa", t: `Ver os ${lan.length} na tabela`, f: () => abreTabela({ per: "tudo", q: q.trim() }) });
      if (!l.length) l.push({ g: "Resposta", i: "conversa", t: `Perguntar: ${q}`, f: () => entende(q) });
    }
    return l;
  }
  function abrePal(ini = "") {
    if (pal) return;
    const de = document.activeElement, x = document.createElement("div");
    x.id = "paleta";
    x.innerHTML = `<div class="cx" role="dialog" aria-modal="true" aria-label="Busca geral"><label>${ico("lupa")}<input type="text" role="combobox" aria-expanded="true" aria-controls="palL" placeholder="Procure, pergunte ou anote: uber 22" aria-label="Procure, pergunte ou anote" autocomplete="off" spellcheck="false"></label><div id="palL" role="listbox"></div><p>↑ ↓ para escolher, Enter para abrir, Esc para fechar</p></div>`;
    document.body.append(x);
    const i = $("input", x), L = $("#palL", x);
    let l = [], n = 0;
    const mostra = () => { let g = ""; L.innerHTML = l.map((y, k) => `${y.g !== g ? `<h3>${g = y.g}</h3>` : ""}<button type="button" role="option" id="pl${k}" data-k="${k}" aria-selected="${k === n}">${ico(y.i)}<span>${esc(y.t)}</span>${y.d ? `<b>${y.d}</b>` : ""}</button>`).join(""); i.setAttribute("aria-activedescendant", "pl" + n); const on = $(`#pl${n}`, x); if (on) on.scrollIntoView({ block: "nearest" }); };
    const refaz = () => { l = achados(i.value); n = 0; mostra(); };
    const fechaP = () => { x.remove(); pal = null; $("#app").inert = false; if (de && de.isConnected) de.focus({ preventScroll: true }); };
    const vai = k => { const y = l[k]; fechaP(); if (y) y.f(); };
    pal = { fecha: fechaP };
    i.value = ini;
    i.oninput = refaz;
    x.onkeydown = e => {
      e.stopPropagation();
      if (e.key === "Escape") { e.preventDefault(); fechaP(); } else if (e.key === "Enter") { e.preventDefault(); vai(n); }
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); n = (n + (e.key === "ArrowDown" ? 1 : -1) + l.length) % Math.max(1, l.length); mostra(); }
      else if (e.key === "Tab") { e.preventDefault(); i.focus(); }
    };
    x.onclick = e => { e.stopPropagation(); const b = e.target.closest("[data-k]"); if (b) vai(+b.dataset.k); else if (e.target === x) fechaP(); };
    x.onmousemove = e => { const b = e.target.closest("[data-k]"); if (b && +b.dataset.k !== n) { n = +b.dataset.k; $$("[role=option]", x).forEach((y, k) => y.setAttribute("aria-selected", k === n)); } };
    $("#app").inert = true;
    refaz();
    i.focus();
  }
  A.paleta = () => abrePal();

  /* ---------- o botão direito ---------- */
  let mn = null;
  const fechaM = () => { if (mn) { mn.remove(); mn = null; } };
  function abreM(e, titulo, itens) {
    fechaM();
    mn = document.createElement("div");
    mn.id = "menuD";
    mn.setAttribute("role", "menu");
    mn.innerHTML = `<p>${esc(titulo)}</p>` + itens.map((x, i) => (x ? `<button type="button" role="menuitem" data-m="${i}" class="${x[3] || ""}">${ico(x[0])}<span>${x[1]}</span></button>` : "<hr>")).join("");
    document.body.append(mn);
    mn.style.left = Math.max(8, Math.min(e.clientX, innerWidth - mn.offsetWidth - 8)) + "px";
    mn.style.top = Math.max(8, Math.min(e.clientY, innerHeight - mn.offsetHeight - 8)) + "px";
    mn.onclick = ev => { ev.stopPropagation(); const b = ev.target.closest("[data-m]"); if (b) { const f = itens[+b.dataset.m][2]; fechaM(); f(); } };
    mn.onkeydown = ev => { const l = $$("button", mn), i = l.indexOf(document.activeElement); if (ev.key === "ArrowDown" || ev.key === "ArrowUp") { ev.preventDefault(); l[(i + (ev.key === "ArrowDown" ? 1 : -1) + l.length) % l.length].focus(); } if (ev.key === "Escape") { ev.preventDefault(); fechaM(); } ev.stopPropagation(); };
    $("button", mn).focus();
  }
  const tiraG = g => ["lixo", "Excluir", () => muda(() => D.gastos.splice(D.gastos.indexOf(acha(D.gastos, g.id)), 1), "Gasto excluído"), "perigo"];
  function menuDe(e, t, id) {
    if (t === "saiu") {
      const g = acha(D.gastos, id);
      if (!g) return false;
      const k = semacento(g.nome), iguais = D.gastos.filter(y => semacento(y.nome) === k).length;
      return abreM(e, `${g.nome}, ${R(g.valor)}`, [["ajustes", "Editar", () => A.editGasto(id)], ["repete", "Anotar de novo hoje", () => anotar({ nome: g.nome, valor: g.valor, data: hoje(), cat: g.cat }, `${g.nome}, ${R(g.valor)}, hoje`)], ...(g.conta ? [] : [["info", g.imp ? "Não foi por impulso" : "Foi por impulso", () => muda(() => { if (g.imp) delete g.imp; else g.imp = true; }, g.imp ? `${g.nome} sem a marca` : `${g.nome} por impulso`)], ["pessoas", "Rachar com alguém", () => fRachar(id)], ["recibo", "Virar conta fixa", () => fConta(null, { nome: g.nome, valor: g.valor, dia: +g.data.slice(8), cat: g.cat })]]), ...(iguais > 1 ? [["lupa", `Ver os ${iguais} de ${esc(g.nome)}`, () => abreTabela({ per: "tudo", tipo: "gastos", q: g.nome })]] : []), ["calendario", "Ver no calendário", () => { mesC = g.data.slice(0, 7); diaC = g.data; A.ir("agenda"); }], null, tiraG(g)]), true;
    }
    const r = (t === "entrou" || t === "cai") && acha(D.receb, id);
    if (r) return abreM(e, `${r.nome}, ${R(r.real != null ? r.real : r.prev)}`, [["ajustes", "Editar", () => A.editReceb(id)], ["check", r.real != null ? "Ainda não caiu" : "Já caiu", () => A.marcar(id)], ["calendario", "Ver no calendário", () => { mesC = r.data.slice(0, 7); diaC = r.data; A.ir("agenda"); }], null, ["lixo", "Excluir", () => muda(() => D.receb.splice(D.receb.indexOf(acha(D.receb, id)), 1), "Recebimento excluído"), "perigo"]]), true;
    const c = t === "vence" && acha(D.contas, String(id).split("@")[0]);
    if (c) return abreM(e, `${c.nome}, ${R(c.valor)}`, [["check", "Paguei", () => A.pagar(id)], ["ajustes", "Editar a conta", () => A.editConta(c.id)], ["recibo", "Ver todas as contas", () => A.ir("contas")]]), true;
    return false;
  }
  document.addEventListener("contextmenu", e => {
    if (F || pal || !e.target.closest) return;
    const tr = e.target.closest("#mesaT tbody tr"), k = e.target.closest(".agendaT [data-k], .gradG [data-k]"), ed = e.target.closest('#app [data-a="editGasto"], #app [data-a="editReceb"]'), dia = e.target.closest(".diaA"), m = e.target.closest('#app [data-a="verMeta"]');
    let ok = false;
    if (tr) ok = menuDe(e, acha(D.gastos, tr.dataset.id) ? "saiu" : "cai", tr.dataset.id);
    else if (k && !/^(molde|hora)/.test(k.dataset.k)) { const i = k.dataset.k.indexOf("|"); ok = menuDe(e, k.dataset.k.slice(0, i), k.dataset.k.slice(i + 1)); }
    else if (ed) ok = menuDe(e, ed.dataset.a === "editGasto" ? "saiu" : "cai", ed.dataset.id);
    else if (dia) { const d = dia.dataset.dia; diaC = d; desenha(); abreM(e, Maiusc(diaMes(d)), [["mais", "Gasto neste dia", () => A.diaGasto()], ["nota", "Entrada neste dia", () => A.diaEntrada()], ...(D.sal.bruto ? [["habito", "Trabalhei a 100%", () => A.horaHoje(100)], ["habito", "Trabalhei a 70%", () => A.horaHoje(70)]] : []), ["contagem", "Marcar uma data", () => { fData(); const i = $('#folha [name="data"]'); if (i) i.value = d; }]]); ok = true; }
    else if (m) { const y = acha(D.metas, m.dataset.id); if (y) { abreM(e, nomeMeta(y), [["alvo", "Abrir", () => A.verMeta(y.id)], ["cofre", "Guardar", () => A.guardar(y.id)], ["ajustes", "Mudar a meta", () => A.editMeta(y.id)]]); ok = true; } }
    if (ok) e.preventDefault();
  });
  document.addEventListener("pointerdown", e => { if (mn && !mn.contains(e.target)) fechaM(); }, true);
  addEventListener("scroll", fechaM, { passive: true });
  addEventListener("blur", fechaM);

  /* ---------- a ordem das metas, arrastando ---------- */
  let metaL = "";
  const cartaoM = e => e.target.closest && e.target.closest('.me2 [data-a="verMeta"], [aria-label="Metas"] [data-a="verMeta"]'), tiraM = () => $$(".metaAqui").forEach(x => x.classList.remove("metaAqui"));
  document.addEventListener("pointerover", e => { const b = cartaoM(e); if (b && !b.draggable) { b.draggable = true; b.title = "Arraste para mudar a ordem"; } });
  document.addEventListener("dragstart", e => { const b = cartaoM(e); if (!b) return; metaL = b.dataset.id; e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", ""); });
  document.addEventListener("dragover", e => { if (!metaL) return; const b = cartaoM(e); tiraM(); if (b) { e.preventDefault(); if (b.dataset.id !== metaL) b.classList.add("metaAqui"); } });
  document.addEventListener("drop", e => {
    const b = metaL && cartaoM(e), de = metaL;
    metaL = ""; tiraM();
    if (!b) return;
    e.preventDefault();
    if (b.dataset.id === de) return;
    muda(() => { const l = D.metas, x = acha(l, de), i = l.indexOf(x), j = l.findIndex(y => y.id === b.dataset.id); l.splice(i, 1); l.splice(j, 0, x); }, `${nomeMeta(acha(D.metas, de))} mudou de lugar`);
  });
  document.addEventListener("dragend", () => { metaL = ""; tiraM(); });

  /* ---------- extrato do banco por arquivo, ou colado do Excel ---------- */
  const valorDe = t => { const s = String(t).replace(/R\$|\s|"/g, "").replace("−", "-"); if (!/^[-+(]?\d[\d.,]*\)?-?$/.test(s)) return null; const neg = /^[-(]|-$/.test(s), n = s.replace(/[-+()]/g, ""), x = /,\d{1,2}$/.test(n) ? n.replace(/\./g, "").replace(",", ".") : /\.\d{1,2}$/.test(n) ? n.replace(/,/g, "") : n.replace(/[.,]/g, ""); return (neg ? -1 : 1) * cent(+x); };
  const dataTxt = t => { const s = String(t).trim().replace(/"/g, ""), a = /^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?(?: .*)?$/.exec(s), b = /^(\d{4})-(\d\d)-(\d\d)/.exec(s), ano = a && (a[3] ? (a[3].length === 2 ? "20" + a[3] : a[3]) : hoje().slice(0, 4)); let d = b ? b.slice(1).join("-") : a ? `${ano}-${a[2].padStart(2, "0")}-${a[1].padStart(2, "0")}` : ""; if (a && !a[3] && d > hoje()) d = `${+ano - 1}${d.slice(4)}`; return C.ehData(d) ? d : ""; };
  function separaLinha(l, sep) { const r = []; let v = "", q = false; for (const c of l) { if (c === '"') q = !q; else if (c === sep && !q) { r.push(v); v = ""; } else v += c; } r.push(v); return r.map(x => x.trim()); }
  /** Lê OFX, CSV ou linhas copiadas do Excel. Devolve data, nome, valor (negativo é gasto) e, se vier, a categoria. */
  function leExtrato(t) {
    const cr = [];
    if (/<STMTTRN>/i.test(t)) {
      t.split(/<STMTTRN>/i).slice(1).forEach(b => { const p = n => { const m = new RegExp(`<${n}>([^<\\r\\n]*)`, "i").exec(b); return m ? m[1].trim() : ""; }, d = p("DTPOSTED"), v = valorDe(p("TRNAMT").replace(/^([-+]?\d+)\.(\d)$/, "$1.$20")); const data = `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`; if (C.ehData(data) && v) cr.push({ data, nome: C.limpaNome(p("MEMO") || p("NAME")), v, desc: p("MEMO") || p("NAME") }); });
      return cr;
    }
    const ls = t.split(/\r?\n/).filter(x => x.trim()), sep = ["\t", ";", ","].map(s => [s, ls.slice(0, 20).filter(l => separaLinha(l, s).length > 2).length]).sort((a, b) => b[1] - a[1])[0][0];
    ls.forEach(l => {
      const cs = separaLinha(l, sep), i = cs.findIndex(dataTxt), vs = cs.map((c, k) => [k === i ? null : valorDe(c), k]).filter(x => x[0]); // o primeiro valor é o do lançamento; o saldo costuma vir depois
      if (i < 0 || !vs.length) return;
      const comC = vs.filter(x => /[.,]\d{1,2}\b/.test(cs[x[1]])), [v, kv] = (comC.length ? comC : vs)[0], cat = cs.find(c => CATEGORIAS.includes(c)), nome = cs.filter((c, k) => k !== i && k !== kv && !dataTxt(c) && valorDe(c) == null && c && c !== cat && !/^(caiu|previsto|conta fixa|por impulso)$/i.test(c)).sort((a, b) => b.length - a.length)[0] || cat || "Movimento";
      cr.push({ data: dataTxt(cs[i]), nome: C.limpaNome(nome), desc: nome, v, cat });
    });
    if (cr.length && !cr.some(x => x.v < 0)) cr.forEach(x => { x.v = -x.v; x.semSinal = true; });
    return cr;
  }
  function confereExtrato(t) {
    const l = leExtrato(t).filter(x => x.data <= hoje());
    if (!l.length) return "Não achei lançamentos aí. Cada linha precisa ter a data, o nome e o valor.";
    const usados = new Set(), igual = x => { const z = (x.v < 0 ? D.gastos.filter(g => cent(g.valor) === -x.v) : D.receb.filter(r => cent(r.real != null ? r.real : r.prev) === x.v)).find(y => !usados.has(y.id) && Math.abs(diasEntre(y.data, x.data)) <= 2); if (z) usados.add(z.id); return !!z; };
    // o que a pessoa já corrigiu antes vale mais que a pista do nome
    const sabe = {}; D.gastos.forEach(g => { sabe[semacento(g.nome)] = g.cat; });
    l.forEach(x => { x.tem = igual(x); x.on = !x.tem; x.cat = x.cat || sabe[semacento(x.nome)] || C.categoria(x.desc + " " + x.nome); });
    const nTem = l.filter(x => x.tem).length, conta1 = () => { const y = l.filter(x => x.on), g = y.filter(x => x.v < 0), r = y.filter(x => x.v > 0); return y.length ? `Vão entrar ${[g.length ? `${plural(g.length, "gasto", "gastos")}, ${R(soma(g, x => -x.v))}` : "", r.length ? `${plural(r.length, "entrada", "entradas")}, ${R(soma(r, x => x.v))}` : ""].filter(Boolean).join(", e ")}.` : "Nada escolhido."; };
    folha({ titulo: `Achei ${plural(l.length, "lançamento", "lançamentos")}`, ok: "Anotar os escolhidos",
      corpo: `<p class="nota" style="font-size:15px" id="exN">${conta1()}</p>${nTem ? `<p class="nota">${nTem === 1 ? "1 parece já estar anotado e ficou" : `${nTem} parecem já estar anotados e ficaram`} de fora.</p>` : ""}${l.some(x => x.semSinal) ? '<p class="nota">Os valores vieram sem sinal, então contei todos como gasto.</p>' : ""}<div class="extr">${l.slice(0, 400).map((x, i) => `<div><label><input type="checkbox" data-ex="${i}" ${x.on ? "checked" : ""}><span>${data2(x.data).slice(0, 5)}</span><b>${esc(x.nome)}</b></label>${x.v < 0 ? `<select data-exc="${i}" aria-label="Categoria de ${esc(x.nome)}">${CATEGORIAS.map(c => `<option ${c === x.cat ? "selected" : ""}>${c}</option>`).join("")}</select>` : '<span class="mais-v">Entrada</span>'}<em class="${x.v > 0 ? "mais-v" : ""}">${x.v < 0 ? "− " : "+ "}${R(Math.abs(x.v))}</em></div>`).join("")}</div>`,
      acao: () => { const y = l.filter(x => x.on); if (!y.length) return "Escolha pelo menos um."; muda(() => y.forEach(x => { if (x.v < 0) D.gastos.push({ id: nid(), nome: x.nome, valor: -x.v, data: x.data, cat: x.cat }); else D.receb.push({ id: nid(), nome: x.nome, data: x.data, prev: x.v, real: x.v }); }), `${plural(y.length, "lançamento anotado", "lançamentos anotados")}`); } });
    $(".extr").onchange = e => { const k = e.target.dataset; if (k.ex) l[k.ex].on = e.target.checked; if (k.exc) l[k.exc].cat = e.target.value; $("#exN").textContent = conta1(); };
    return "";
  }
  const leArq = f => { if (!f) return; if (f.size > 4e6) return avisa("Esse arquivo é grande demais para ser um extrato"); f.arrayBuffer().then(b => { let t = new TextDecoder("utf-8").decode(b); if (t.includes("\ufffd")) t = new TextDecoder("windows-1252").decode(b); if (F) fecha(); const e = confereExtrato(t); if (e) avisa(e); }).catch(() => avisa("Não deu para ler o arquivo")); };
  A.trazer = () => {
    folha({ titulo: "Trazer o extrato do banco", ok: "Ver os lançamentos", foco: "textarea",
      corpo: `<p class="nota" style="font-size:15px">No site do banco, baixe o extrato em <b>OFX</b> ou <b>CSV</b>. Você confere tudo antes de anotar.</p><button type="button" class="bot leve larg" data-f="arquivo">${ico("abrir")}Escolher o arquivo</button><label class="campo"><span>Ou cole aqui as linhas do Excel: data, nome e valor</span><textarea name="t" rows="7" placeholder="12/12/2026&#9;Mercado&#9;-85,30"></textarea></label>`,
      cliques: { arquivo: () => { const i = document.createElement("input"); i.type = "file"; i.accept = ".ofx,.csv,.txt"; i.onchange = () => leArq(i.files[0]); i.click(); } },
      acao: f => { const t = f.t || ""; if (!t.trim()) return "Cole as linhas ou escolha o arquivo."; const n = leExtrato(t).length; if (!n) return "Não achei lançamentos aí. Cada linha precisa ter a data, o nome e o valor."; setTimeout(() => { const e = confereExtrato(t); if (e) avisa(e); }, 300); } });
  };
  document.addEventListener("dragover", e => { if (e.dataTransfer && [...e.dataTransfer.types].includes("Files")) { e.preventDefault(); document.body.classList.add("soltaArq"); } });
  document.addEventListener("dragleave", e => { if (!e.relatedTarget) document.body.classList.remove("soltaArq"); });
  document.addEventListener("drop", e => { document.body.classList.remove("soltaArq"); const f = e.dataTransfer && e.dataTransfer.files[0]; if (!f) return; e.preventDefault(); if ($("#tranca, #entrada")) return; if (/\.json$/i.test(f.name)) return avisa("Para abrir uma cópia de segurança, use Ajustes, Abrir cópia de segurança"); leArq(f); });
  document.addEventListener("paste", e => { if (e.target.matches && e.target.matches("input, textarea, select") || F || pal || $("#tranca, #entrada")) return; const t = e.clipboardData.getData("text/plain"); if (leExtrato(t).length) { e.preventDefault(); confereExtrato(t); } });

  document.addEventListener("keydown", e => {
    if (pal || $("#tranca, #entrada") || (e.target.matches && e.target.matches("input:not([type=range], [type=checkbox]), textarea") && e.key.toLowerCase() !== "k")) return;
    const k = e.key.toLowerCase();
    if (!(e.ctrlKey || e.metaKey) || F || casca.state.folha) return;
    if (k === "k") { e.preventDefault(); abrePal(); } else if (k === "z" && !e.shiftKey) { e.preventDefault(); A.desfaz(); } else if (k === "y" || (k === "z" && e.shiftKey)) { e.preventDefault(); A.refaz(); }
  }, true);
  Mesa.barraT = barraT;
  botoesT();
  new MutationObserver(botoesT).observe(raiz, { attributes: true, attributeFilter: ["data-tema", "class"] });
  casca.forceUpdate();
})();
